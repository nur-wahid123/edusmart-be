import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { UserEntity } from 'src/entities/user.entity';
import { UserService } from '../user/user.service';
import HashPassword from 'src/commons/utils/hash-password.util';
import { Token } from 'src/commons/types/token.type';
import { RegisterDto } from './dto/register.dto';
import { UserTypeEnum } from 'src/commons/enums/user-type.enum';


@Injectable()
export class AuthService {
  async init() {
    const user = await this.userService.findUserByUsername('admin');
    if (user) {
      console.log('Superadmin created');
      return;
    }
    const registerDto = new RegisterDto();
    registerDto.name = 'Admin';
    registerDto.password = 'password123';
    registerDto.confirmPassword = 'password123';
    registerDto.email = 'admin@email.com';
    registerDto.userType = UserTypeEnum.SUPERADMIN;
    registerDto.username = 'admin';
    this.register(registerDto);
  }

  async register(registerDto: RegisterDto): Promise<UserEntity> {
    const { username, confirmPassword, email, name, password, userType } =
      registerDto;
    if (password !== confirmPassword) {
      throw new BadRequestException(
        'Password and Confirm Password are not same',
      );
    }

    const newUser = new UserEntity();
    try {
      await this.userService.checkUsernameAndEmailExistanceOnDB(
        username,
        email,
      );
    } catch (error) {
      console.log(error);
      console.log('user exists');
      return;
    }
    newUser.username = username;
    newUser.email = email;
    newUser.name = name;
    newUser.userType = userType;
    newUser.password = await this.userService.generatePassword(password);
    const user = await this.userService.saveUser(newUser);
    return user;
  }

  constructor(
    private jwtService: JwtService,
    private readonly hashPassword: HashPassword,
    private readonly userService: UserService,
  ) { }

  async validateUser(user: UserEntity, loginDto: LoginDto): Promise<UserEntity> {
    if (
      loginDto !== undefined &&
      user &&
      (await this.hashPassword.compare(loginDto.password, user.password))
    ) {
      const result = user;
      delete result.password;
      return result;
    }
    throw new ForbiddenException('Username Or Password are incorrect');
  }

  async login(loginDto: LoginDto) {

    const { username } = loginDto

    const user: UserEntity = await this.userService.findUserByUsername(username).catch(e => {
      console.log(e);

      throw new NotFoundException("error")
    })

    if (!user) {
      throw new NotFoundException("User Tidak Ditemukan")
    }

    const validated = await this.validateUser(user, loginDto);

    const token = await this.getToken(validated)
    return token

  }

  async getToken(user: UserEntity): Promise<Token> {
    const payload = {
      username: user.username,
      name: user.name,
      sub: user.id,
      email: user.email,
      user_type: user.userType,
      school_id: user.schoolId ?? 0,
    };
    const token = await this.jwtService.signAsync(payload, {
      secret: process.env.USER_KEY_SECRET,
      expiresIn: process.env.EXPIRY_TOKEN_TIME || '2h',
    });
    return { access_token: token, user_type:user.userType };
  }
}
