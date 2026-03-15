import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { Teacher } from '../entities/teacher.entity';
import { TeacherLoginDto, ChangePinDto } from '../dto/auth.dto';

const VALID_TEACHER_IDS = [
  "GA1024", "GA5829", "GA9102", "GA3381", "GA7721",
  "GA4921", "GA1105", "GA6632", "GA8819", "GA2031",
  "GA5512", "GA9403", "GA3129", "GA0042", "GA7856",
  "GA2910", "GA6234", "GA8111", "GA4590", "GA1337",
  "GA9001", "GA3742", "GA7283", "GA0921", "GA5467",
  "GA1823", "GA6540", "GA8923", "GA2451", "GA7012",
  "GA3219", "GA1192", "GA4433", "GA9821", "GA5601",
  "GA0723", "GA6891", "GA2219", "GA8005", "GA3546",
  "GA7321", "GA1452", "GA5098", "GA9234", "GA4118",
  "GA2673", "GA6112", "GA0889", "GA8345", "GA5921",
  "GA3667", "GA7492", "GA1902", "GA9754", "GA4231",
  "GA0556", "GA2841", "GA6339", "GA8520", "GA1293",
  "GA5117", "GA9602", "GA3021", "GA7114", "GA4882",
  "GA0239", "GA2558", "GA6942", "GA8221", "GA1776",
  "GA5309", "GA9315", "GA3999", "GA7662", "GA4654",
  "GA0411", "GA2118", "GA6444", "GA8672", "GA5771",
  "GA1503", "GA9981", "GA3420", "GA7993", "GA2789",
  "GA4002", "GA0667", "GA5225", "GA8431", "GA1648",
  "GA6010", "GA9555", "GA3888", "GA7519", "GA2345",
  "GA4723", "GA0129", "GA5881", "GA8704", "GA1890",
  "GA6772", "GA9222", "GA3553", "GA7001", "GA2992",
  "GA4311", "GA0334", "GA5446", "GA8119", "GA2665",
  "GA1112", "GA9889", "GA3221", "GA7554", "GA0990"
];

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Teacher)
    private teacherRepository: Repository<Teacher>,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: TeacherLoginDto) {
    const cleanId = loginDto.teacherId.trim().toUpperCase();
    
    if (!VALID_TEACHER_IDS.includes(cleanId)) {
      throw new UnauthorizedException('ID Guru tidak terdaftar');
    }

    let teacher = await this.teacherRepository.findOne({ where: { id: cleanId } });
    
    if (!teacher) {
      if (loginDto.pin === '123456') {
        teacher = this.teacherRepository.create({ id: cleanId, pin: '123456' });
        await this.teacherRepository.save(teacher);
      } else {
        throw new UnauthorizedException('PIN Salah. Default PIN: 123456');
      }
    } else {
      if (teacher.pin !== loginDto.pin) {
        throw new UnauthorizedException('PIN Salah');
      }
    }

    const payload = { teacherId: cleanId };
    return {
      access_token: this.jwtService.sign(payload),
      teacherId: cleanId,
    };
  }

  async changePin(teacherId: string, changePinDto: ChangePinDto) {
    const teacher = await this.teacherRepository.findOne({ where: { id: teacherId } });
    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }
    teacher.pin = changePinDto.newPin;
    await this.teacherRepository.save(teacher);
    return { message: 'PIN berhasil diubah' };
  }

  async getAllTeacherPins() {
    const teachers = await this.teacherRepository.find();
    const pinMap = {};
    teachers.forEach(t => {
      pinMap[t.id] = t.pin;
    });
    return pinMap;
  }

  getValidTeacherIds() {
    return VALID_TEACHER_IDS;
  }
}
