import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { UserEntity } from 'src/entities/user.entity';
import { UserService } from '../user/user.service';
import HashPassword from 'src/commons/utils/hash-password.util';
import { Token } from 'src/commons/types/token.type';
import { RegisterDto } from './dto/register.dto';
import { UserTypeEnum } from 'src/commons/enums/user-type.enum';
import { EditProfileDto } from './dto/edit-profile.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { DataSource } from 'typeorm';
import { JwtPayload } from './jwt-payload.interface';

@Injectable()
export class AuthService {
  getUser(payload: JwtPayload) {
    try {
      return this.userService.getUser(payload);
    } catch(e){
      console.log(e);
      throw e      
    }
  }

  async editPassword(body: ResetPasswordDto, userId: number, schoolId: number) {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
      const manager = qr.manager;
      const user = await manager.findOne(UserEntity, {
        where: { id: userId, school: { id: schoolId } },
        select: { id: true, password: true },
      });
      if (user) {
        const isMatch = await this.userService.isPasswordMatch(
          body.oldPassword,
          user.password,
        );
        if (!isMatch) {
          throw new BadRequestException('Old password is incorrect');
        }
        user.password = await this.userService.generatePassword(
          body.newPassword,
        );
        await manager.save(user);
      }
      await qr.commitTransaction();
      return user;
    } catch (e) {
      console.log(e);
      await qr.rollbackTransaction();
      throw e;
    } finally {
      await qr.release();
    }
  }

  async editProfile(body: EditProfileDto, userId: number) {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
      const manager = qr.manager;
      // Check if username or email already exists (excluding current user)
      if (body.username) {
        const existingUser = await manager.findOne(UserEntity, {
          where: { username: body.username },
          select: { id: true },
        });
        if (existingUser && existingUser.id !== userId) {
          throw new BadRequestException('Username already exists.');
        }
      }
      if (body.email) {
        const existingUser = await manager.findOne(UserEntity, {
          where: { email: body.email },
          select: { id: true },
        });
        if (existingUser && existingUser.id !== userId) {
          throw new BadRequestException('Email already exists.');
        }
      }

      // Update user profile
      const user = await manager.findOne(UserEntity, {
        where: { id: userId },
        select: { id: true, name: true, username: true, email: true },
      });
      if (!user) {
        throw new BadRequestException('User not found.');
      }

      if (body.username) user.username = body.username;
      if (body.email) user.email = body.email;
      if (body.name) user.name = body.name;
      await manager.save(user);

      await qr.commitTransaction();
      return user;
    } catch (e) {
      console.log(e);
      await qr.rollbackTransaction();
      throw e;
    } finally {
      await qr.release();
    }
  }

  async impersonateUser(id: string) {
    try {
      const userNotFull = await this.userService.findOne(id);
      const user: UserEntity = await this.userService
        .findUserByUsername(userNotFull.username)
        .catch((e) => {
          console.log(e);

          throw new NotFoundException('error');
        });
      const payload = await this.validateUser(
        user,
        { username: user.username, password: '' },
        true,
      );

      const token = await this.getToken(payload);
      return token;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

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
    private readonly dataSource: DataSource,
  ) {}

  async validateUser(
    user: UserEntity,
    loginDto: LoginDto,
    isImpersonate?: boolean,
  ): Promise<UserEntity> {
    if (
      loginDto !== undefined &&
      user &&
      (isImpersonate === true ||
        (await this.hashPassword.compare(loginDto.password, user.password)))
    ) {
      const result = user;
      delete result.password;
      return result;
    }
    throw new ForbiddenException('Username Or Password are incorrect');
  }

  async login(loginDto: LoginDto) {
    const { username } = loginDto;

    const user: UserEntity = await this.userService
      .findUserByUsername(username)
      .catch((e) => {
        console.log(e);

        throw new NotFoundException('error');
      });

    if (!user) {
      throw new NotFoundException('User Tidak Ditemukan');
    }

    const validated = await this.validateUser(user, loginDto);

    const token = await this.getToken(validated);
    return token;
  }

  async getToken(user: UserEntity): Promise<Token> {
    const payload = {
      username: user.username,
      name: user.name,
      sub: user.id,
      email: user.email,
      user_type: user.userType,
      school_id: user.schoolId,
    };
    const token = await this.jwtService.signAsync(payload, {
      secret: process.env.USER_KEY_SECRET,
      expiresIn: process.env.EXPIRY_TOKEN_TIME || '2h',
    });
    return { access_token: token, user_type: user.userType };
  }
}
