import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { LoginDto } from '../dto/login.dto';
import { ILoginResponse } from '../interfaces/login.response.interface';
import { AuthService } from '../service/auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post()
  @ApiBody({
    type: LoginDto,
    description: 'Login a user with dto ILoginDto',
  })
  @ApiOkResponse({
    description: 'Get signed JWT token.',
  })
  login(@Body() dto: LoginDto): Promise<ILoginResponse> {
    return this.authService.signIn(dto);
  }
}
