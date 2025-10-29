import jwt, { SignOptions } from 'jsonwebtoken';

// JWT 配置接口
export interface JwtConfig {
  secret: string;
  expiresIn: string;
}

// JWT 负载接口
export interface JwtPayload {
  userId: number;
  username: string;
  iat?: number;
  exp?: number;
}

// JWT 工具类
export class JwtUtil {
  private static readonly config: JwtConfig = {
    secret: process.env.JWT_SECRET || 'your-secret-key-change-this-in-production',
    expiresIn: '24h' as const, // token 有效期 24 小时
  };

  /**
   * 生成 JWT token
   * @param payload 负载数据
   * @param expiresIn 过期时间，默认15分钟
   * @returns string token
   */
  public static generateToken<T extends JwtPayload>(
    payload: T,
    expiresIn: number | string = '15m',
  ): string {
    const options: SignOptions = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expiresIn: expiresIn as any, // 兼容jsonwebtoken的类型定义
      issuer: 'ra_backend', // 签发者
      audience: 'ra_frontend', // 接收者
    };
    return jwt.sign(payload, this.config.secret, options);
  }

  /**
   * 验证 JWT token
   * @param token token 字符串
   * @returns JwtPayload 解码后的负载
   */
  public static verifyToken<T extends JwtPayload>(token: string): T {
    try {
      const decoded = jwt.verify(token, this.config.secret, {
        issuer: 'ra_backend',
        audience: 'ra_frontend',
      }) as T;
      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('Token 已过期');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('Token 无效');
      } else {
        throw new Error('Token 验证失败');
      }
    }
  }

  /**
   * 从请求头中提取 token
   * @param authorization Authorization 头
   * @returns string token 或 null
   */
  public static extractTokenFromHeader(authorization: string | undefined): string | null {
    if (!authorization) {
      return null;
    }

    // 检查是否是 Bearer token
    const parts = authorization.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }

    return parts[1];
  }

  /**
   * 生成刷新 token
   * @param userId 用户 ID
   * @returns string 刷新 token
   */
  public static generateRefreshToken(userId: number): string {
    return jwt.sign(
      { userId, type: 'refresh' },
      this.config.secret,
      { expiresIn: '7d' }, // 刷新 token 有效期 7 天
    );
  }

  /**
   * 验证刷新 token
   * @param refreshToken 刷新 token
   * @returns number 用户 ID
   */
  public static verifyRefreshToken(refreshToken: string): number {
    try {
      const decoded = jwt.verify(refreshToken, this.config.secret) as {
        userId: number;
        type: string;
      };

      if (decoded.type !== 'refresh') {
        throw new Error('无效的刷新 token');
      }

      return decoded.userId;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('刷新 token 已过期');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('刷新 token 无效');
      } else {
        throw new Error('刷新 token 验证失败');
      }
    }
  }
}
