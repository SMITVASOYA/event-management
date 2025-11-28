import { IsDateString, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateEventDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsDateString()
  date: string;

  @IsNotEmpty()
  @IsString()
  category: string;

  @IsNumber()
  location_lat: number;

  @IsNumber()
  location_lng: number;
}