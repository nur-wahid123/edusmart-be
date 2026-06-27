import { Expose } from 'class-transformer';
import {
  IsOptional,
  IsString,
} from 'class-validator';
import { FilterDto } from 'src/commons/dto/filter.dto';

export class QueryTeacherDto extends FilterDto {
@IsOptional()
@IsString()
@Expose({name:"specific_mastery"})
public specificMastery: string
}
