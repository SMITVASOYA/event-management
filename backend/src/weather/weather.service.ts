import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../redis/redis.service';
import axios from 'axios';

@Injectable()
export class WeatherService {
  private apiKey: string;

  constructor(
    private config: ConfigService,
    private redisService: RedisService,
  ) {
    this.apiKey = this.config.get<string>('OPENWEATHER_API_KEY') || "";
  }

  async getWeather(lat: number, lng: number) {
    const key = `weather:${lat.toFixed(2)}:${lng.toFixed(2)}`;
    const cached = await this.redisService.get(key);
    if (cached) {
      return JSON.parse(cached);
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${this.apiKey}&units=metric`;
    const res = await axios.get(url);
    const data = res.data;

    await this.redisService.set(key, JSON.stringify(data), 60 * 60 * 12); // 12h
    return data;
  }
}