import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    type: String,
    name: 'username',
    example: 'jhonDoe',
    description: 'username of user',
  })
  username: string;

  @ApiProperty({
    type: String,
    name: 'password',
    example: 'jhonDoe',
    description: 'password of user',
  })
  password: string;
}
