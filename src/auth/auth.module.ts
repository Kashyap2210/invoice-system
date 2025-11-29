import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { OrganizationModule } from '@src/organization/organization.module';
import { UserModule } from '@src/user/user.module';
import { jwtConstants } from './contants/constants';
import { AuthController } from './controller/auth.controller';
import { AuthService } from './service/auth.service';

@Module({
  imports: [
    UserModule,
    JwtModule.register({
      global: true,
      secret: jwtConstants.secret,
      signOptions: { expiresIn: '24h' },
    }),
    OrganizationModule,
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
