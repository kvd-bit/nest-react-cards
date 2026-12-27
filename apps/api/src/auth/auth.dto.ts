import { Transform } from 'class-transformer';
import { IsString, Length, Matches, MaxLength } from 'class-validator';

const NormalizeLogin = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value));

export class LoginDto {
  @NormalizeLogin()
  @IsString()
  @MaxLength(20)
  login: string;

  @IsString()
  @MaxLength(128)
  password: string;
}

export class RegisterDto {
  @NormalizeLogin()
  @Matches(/^[a-z0-9_-]{3,20}$/, {
    message: 'Login must be 3-20 characters: letters, digits, "-" or "_"',
  })
  login: string;

  @IsString()
  @Length(8, 128, { message: 'Password must be at least 8 characters' })
  password: string;
}
