import { IsIn } from 'class-validator';

export class UpdateRsvpDto {
  @IsIn(['going', 'interested', 'not-going'])
  status: 'going' | 'interested' | 'not-going';
}