import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '@src/user/service/user.service';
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

    if (user && user.password !== dto.password) {
      throw new BadRequestException({
        key: 'password',
        Message: 'Invalid password.',
      });
    }
    const payload = { userId: user.id, username: user.username };

    const { password, ...result } = user;
    // TODO: Generate a JWT and return it here
    // instead of the user object
    return {
      accessToken: await this.jwtService.signAsync(payload),
    };
  }
}
