import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from "@nestjs/common";
import { UsersService } from "../users/users.service";
import { RegisterDto } from "./dto/register.dto";
import * as bcrypt from "bcrypt";
import { JwtService } from "@nestjs/jwt";
import { LoginDto } from "./dto/login.dto";
import { MailService } from "../mail/mail.service";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
    private config: ConfigService
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException({
        success: false,
        message: "Email already in use",
        errors: [{ field: "email", message: "Email already in use" }],
      });
    }

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      email: dto.email,
      password: hashed,
      first_name: dto.first_name,
      last_name: dto.last_name,
      location_lat: dto.location_lat ?? null,
      location_lng: dto.location_lng ?? null,
    });

    const token = await this.signToken(user.id, user.email);

    // Send welcome email (fire and forget)
    this.mailService
      .sendWelcomeEmail(user.email, user.first_name)
      .catch(() => {});

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        location_lat: user.location_lat,
        location_lng: user.location_lng,
      },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException({
        success: false,
        message: "Invalid credentials",
        errors: [{ field: "email", message: "Invalid credentials" }],
      });
    }

    const passwordValid = await bcrypt.compare(dto.password, user.password);
    if (!passwordValid) {
      throw new UnauthorizedException({
        success: false,
        message: "Invalid credentials",
        errors: [{ field: "password", message: "Invalid credentials" }],
      });
    }

    const token = await this.signToken(user.id, user.email);
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        location_lat: user.location_lat,
        location_lng: user.location_lng,
      },
    };
  }

  async signToken(userId: string, email: string): Promise<string> {
    return this.jwtService.sign(
      { sub: userId, email },
      { secret: this.config.get<string>("JWT_SECRET") },
    );
  }
}
