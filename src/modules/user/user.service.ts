import { ForbiddenException, Injectable, InternalServerErrorException } from '@nestjs/common';
import HashPassword from 'src/commons/utils/hash-password.util';
import { UserEntity } from 'src/entities/user.entity';
import { UserRepository } from 'src/repositories/user.repository';
import { DataSource } from 'typeorm';
import { JwtPayload } from '../auth/jwt-payload.interface';
import { CreateSchoolAdminDto } from './dto/create-school-admin.dto';
import { UpdateSchoolAdminDto } from './dto/update-school-admin.dto';

@Injectable()
export class UserService {

  async findOne(id:string){
    const user = await this.userRepository.findOne({
      where: { id: +id },
      select: { id: true, username: true },
    });
    return user;
  }
  
    deleteSchoolAdmin(id: string, payload: JwtPayload) {
      throw new Error('Method not implemented.');
    }
    updateSchoolAdmin(updateSchoolAdminDto: UpdateSchoolAdminDto, payload: JwtPayload) {
      throw new Error('Method not implemented.');
    }
    getSchoolAdminByIdDetail(id: string, payload: JwtPayload) {
      throw new Error('Method not implemented.');
    }
    getSchoolAdminById(payload: JwtPayload) {
      throw new Error('Method not implemented.');
    }
    createSchoolAdmin(createSchoolAdminDto: CreateSchoolAdminDto, payload: JwtPayload) {
      throw new Error('Method not implemented.');
    }
    constructor(private readonly userRepository: UserRepository, private readonly dataSource: DataSource, private readonly hashPassword: HashPassword) { }

    async saveUser(newUser: UserEntity): Promise<UserEntity> {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        try {
          await queryRunner.startTransaction();
          await queryRunner.manager.save(newUser);
          await queryRunner.commitTransaction();
          return newUser;
        } catch (error) {
          await queryRunner.rollbackTransaction();
          console.log(error);
          throw new InternalServerErrorException('internal server error');
        } finally {
          await queryRunner.release();
        }
      }

    generatePassword(password: string): string | PromiseLike<string> {
        const passwordHash = this.hashPassword.generate(password);
        return passwordHash;
    }

    getUser(payload: JwtPayload) {
      if (payload.sub) {
        return this.userRepository.findOne({
          where: { id: payload.sub },
          select: {
            password: false,
            email: true,
            id: true,
            userType: true,
            username: true,
            name: true,
          },
        });
      }
      throw new InternalServerErrorException('Internal server error.');
    }

    isPasswordMatch(password: string, hashedPassword: string) {
      return this.hashPassword.compare(password, hashedPassword);
    }

    async checkUsernameAndEmailExistanceOnDB(username: string, email: string) {
        const user = await this.userRepository.createQueryBuilder('user')
            .where('user.username = :username', { username })
            .orWhere('user.email = :email', { email })
            .andWhere('user.deletedAt IS NULL')
            .getOne();
        if (user) {
            throw new ForbiddenException('User already exist');
        }
    }

    async findUserByUsername(username: string): Promise<UserEntity> {
        return this.userRepository.findOne({ where: { username }, select: { id: true, username: true, name: true, userType: true, password: true, schoolId:true } });
    }

}
