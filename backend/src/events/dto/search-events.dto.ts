import { IsNumber, IsOptional } from 'class-validator';

export class SearchEventsDto {
  @IsNumber()
  location_lat: number;

  @IsNumber()
  location_lng: number;

  @IsOptional()
  @IsNumber()
  radius_km?: number;
}