import { UserRepository } from '../repositories/user.repository';
import {
  RegisterUserDto,
  LoginUserDto,
  RegisterUserResponseDto,
  LoginUserResponseDto,
  UserInfoResponseDto,
  LoginResponseWithTokenDto,
} from '../models/dtos/user.dto';
import * as bcrypt from 'bcrypt';
import { JwtUtil } from '../utils/jwt.utils';

// 自定义错误类
export class UserNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserNotFoundError';
  }
}

export class InvalidCredentialsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidCredentialsError';
  }
}

export class UserAlreadyExistsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserAlreadyExistsError';
  }
}

export class UserService {
  private userRepository: UserRepository;
  private readonly SALT_ROUNDS = 10;

  constructor(userRepository: UserRepository) {
    this.userRepository = userRepository;
  }

  /**
   * 用户注册
   * @param registerData 注册数据
   * @returns Promise<UserResponseDto>
   */
  public async register(registerData: RegisterUserDto): Promise<RegisterUserResponseDto> {
    // 检查用户名是否已存在
    const existingUser = await this.userRepository.findByUsername(registerData.username);
    if (existingUser) {
      throw new UserAlreadyExistsError('用户名已存在');
    }

    // 对密码进行哈希处理
    const hashedPassword = await bcrypt.hash(registerData.password, this.SALT_ROUNDS);

    // 创建用户和关联的患者
    const { user } = await this.userRepository.createUserWithPatient(
      {
        username: registerData.username,
        passwordHash: hashedPassword,
      },
      {
        name: registerData.patientName,
        medicalRecordNumber: registerData.medicalRecordNumber,
        primaryIssue: registerData.primaryIssue,
      },
    );

    return {
      id: user.id,
      username: user.username,
    };
  }

  /**
   * 用户登录（带Token）
   * @param loginData 登录数据
   * @returns Promise<LoginResponseWithTokenDto>
   */
  public async login(loginData: LoginUserDto): Promise<LoginResponseWithTokenDto> {
    // 查找用户
    const user = await this.userRepository.findByUsername(loginData.username);
    if (!user) {
      throw new UserNotFoundError('用户不存在');
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(loginData.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new InvalidCredentialsError('密码错误');
    }

    // 生成 JWT token
    const token = JwtUtil.generateToken({
      userId: user.id,
      username: user.username,
    });

    // 返回用户信息和 token
    return {
      token,
      user: {
        id: user.id,
        username: user.username,
      },
    };
  }

  /**
   * 用户登录（带Refresh Token）
   * @param loginData 登录数据
   * @returns Promise<{accessToken: string, refreshToken: string, user: LoginUserResponseDto}>
   */
  public async loginWithTokens(loginData: LoginUserDto): Promise<{
    accessToken: string;
    refreshToken: string;
    user: LoginUserResponseDto;
  }> {
    // 查找用户
    const user = await this.userRepository.findByUsername(loginData.username);
    if (!user) {
      throw new UserNotFoundError('用户不存在');
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(loginData.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new InvalidCredentialsError('密码错误');
    }

    // 生成访问 token（15分钟）
    const accessToken = JwtUtil.generateToken({
      userId: user.id,
      username: user.username,
    });

    // 生成刷新 token（7天）
    const refreshToken = JwtUtil.generateRefreshToken(user.id);

    // 返回用户信息和 tokens
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
      },
    };
  }

  /**
   * 根据ID获取用户
   * @param id 用户ID
   * @returns Promise<UserResponseDto>
   */
  public async getUserById(id: number): Promise<UserInfoResponseDto> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new UserNotFoundError('用户不存在');
    }

    return {
      id: user.id,
      username: user.username,
      createdAt: user.createdAt, // UTC时间，需要时在前端转换
    };
  }

  /**
   * 刷新访问 token
   * @param refreshToken 刷新 token
   * @returns Promise<{accessToken: string}>
   */
  public async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      // 验证刷新 token
      const userId = JwtUtil.verifyRefreshToken(refreshToken);

      // 获取用户信息
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new Error('用户不存在');
      }

      // 生成新的访问 token（15分钟）
      const accessToken = JwtUtil.generateToken({
        userId: user.id,
        username: user.username,
      });

      return { accessToken };
    } catch (error) {
      if (error instanceof Error && error.message.includes('过期')) {
        throw new Error('刷新 token 已过期，请重新登录');
      }
      throw new Error('无效的刷新 token');
    }
  }

  /**
   * 用户登出
   * @returns Promise<void>
   */
  public async logout(): Promise<void> {
    // 登出逻辑主要在控制器中处理，这里可以添加额外的清理逻辑
    // 例如：记录登出日志、清除缓存等
    // 目前我们只需要清除客户端的 token 即可
    return Promise.resolve();
  }
}
