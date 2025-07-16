import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '@src/user/service/user.service';
import * as bcrypt from 'bcrypt';
import { ILoginDto, ILoginResponse } from 'invoice-system-common';
import { EntityManager } from 'typeorm';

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
      undefined,
      entityManager,
    );
    if (!user) {
      throw new BadRequestException({
        key: 'username',
        message: `User with name: ${dto.username} not found. Please try a valid username.`,
      });
    }

    const hashedPassword = await bcrypt.compare(dto.password, user.password);

    if (!hashedPassword) {
      throw new BadRequestException({
        key: 'password',
        message: 'Invalid password.',
      });
    }

    const payload = { userId: user.id, username: user.username };

    console.log(payload);
    return {
      accessToken: await this.jwtService.signAsync(payload),
      currentUser: user,
    };
  }
}
