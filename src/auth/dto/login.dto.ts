import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    type: String,
    name: 'username',
    example: 'tonyStark',
    description: 'username of user',
  })
  username: string;

  @ApiProperty({
    type: String,
    name: 'password',
    example: 'tonyStark',
    description: 'password of user',
  })
  password: string;
}
