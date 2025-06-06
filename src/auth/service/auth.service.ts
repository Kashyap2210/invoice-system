import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '@src/user/service/user.service';
import * as bcrypt from 'bcrypt';
import { EntityManager } from 'typeorm';
import { ILoginDto } from '../interfaces/login.dto.interface';
import { ILoginResponse } from '../interfaces/login.response.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async signIn(
    dto: ILoginDto,
    entityManager?: EntityManager,
  ): Promise<ILoginResponse> {
    const [user] = await this.userService.getUsersByFilter(
      {
        username: [dto.username],
      },
      entityManager,
    );

    console.log('user.password', user.password);

    const hashedPassword = await bcrypt.compare(dto.password, user.password);
    console.log('hashedPassword', hashedPassword);

    if (!hashedPassword) {
      throw new BadRequestException({
        key: 'password',
        message: 'Invalid password.',
      });
    }

    const payload = { userId: user.id, username: user.username };

    const { password, ...result } = user;
    return {
      accessToken: await this.jwtService.signAsync(payload),
    };
  }
}
