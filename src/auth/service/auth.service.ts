import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OrganizationService } from '@src/organization/service/organization.service';
import { UserService } from '@src/user/service/user.service';
import * as bcrypt from 'bcrypt';
import { ILoginDto, ILoginResponse } from 'invoice-system-common';
import { EntityManager } from 'typeorm';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly organizationService: OrganizationService,
  ) {}

  async signIn(
    dto: ILoginDto,
    entityManager?: EntityManager,
  ): Promise<ILoginResponse> {
    const response = {} as ILoginResponse;
    // console.log('loginDto', dto);
    const [user] = await this.userService.getUsersByFilter(
      {
        username: [dto.username],
      },
      undefined,
      entityManager,
    );
    // console.log('user', user);
    if (user) {
      const hashedPassword = await bcrypt.compare(dto.password, user.password);

      if (!hashedPassword) {
        throw new BadRequestException({
          key: 'password',
          message: 'Invalid password.',
        });
      }
      const payload = { userId: user.id, username: user.username };
      const accessToken = await this.jwtService.signAsync(payload);

      return {
        currentUser: user,
        accessToken,
      };
    }
    const organziationEntity = await this.organizationService.search(
      {
        email: [dto.username],
      },
      entityManager,
    );

    if (organziationEntity && organziationEntity.length === 0) {
      throw new BadRequestException({
        key: 'organziationEntity',
        message: `No organization found for email: ${dto.username}`,
      });
    }
    response.organizationDetails = organziationEntity[0];

    const organization = organziationEntity[0];

    if (organization.tempPassword) {
      const isOrgPasswordValid = await bcrypt.compare(
        dto.password,
        organization.tempPassword,
      );

      if (!isOrgPasswordValid) {
        throw new BadRequestException({
          key: 'password',
          message: 'Invalid organization password.',
        });
      }
    }

    return {
      organizationDetails: organization,
      accessToken: '', // or omit this property
    };
  }
}
