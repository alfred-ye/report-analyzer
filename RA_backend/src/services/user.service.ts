import { UserRepository } from '../repositories/user.repository';
import { RegisterUserDto, LoginUserDto, RegisterUserResponseDto, LoginUserResponseDto, UserInfoResponseDto, LoginResponseWithTokenDto } from '../models/dtos/user.dto';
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
      }
    );

    return {
      id: user.id,
      username: user.username,
    };
  }

  /**
   * 用户登录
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
      username: user.username
    });

    // 返回用户信息和 token
    return {
      token,
      user: {
        id: user.id,
        username: user.username,
      }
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
}