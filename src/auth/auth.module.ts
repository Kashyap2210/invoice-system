import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { SupabaseService } from '@src/document/services/supabase.service';
import { OrganizationModule } from '@src/organization/organization.module';
import { OrganizationService } from '@src/organization/service/organization.service';
import { SharedModule } from '@src/shared/shared.module';
import { UserRepository } from '@src/user/repository/user.repository';
import { UserService } from '@src/user/service/user.service';
import { UserUpdateTransaction } from '@src/user/transactions/user-update.transaction';
import { UserCreateTransaction } from '@src/user/transactions/user.create.transaction';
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
    SharedModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    UserService,
    UserRepository,
    SupabaseService,
    UserCreateTransaction,
    UserUpdateTransaction,
    OrganizationService,
  ],
})
export class AuthModule {}
