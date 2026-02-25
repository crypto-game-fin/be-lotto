import { Type } from 'class-transformer';
import {
  IsAlphanumeric,
  IsBoolean,
  IsDate,
  IsDefined,
  IsEnum,
  IsNotEmpty,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { EUserRole } from '../constants';

export class RoleDTO {
  @IsDefined()
  @IsNotEmpty()
  @IsAlphanumeric()
  @IsUUID()
  public readonly id: string;

  @IsDefined()
  @IsNotEmpty()
  @IsEnum(EUserRole)
  public readonly role_name: EUserRole;

  @IsDefined()
  @IsDate()
  @Type(() => Date)
  public readonly createdAt: Date;

  @IsDefined()
  @IsDate()
  @Type(() => Date)
  public readonly updatedAt: Date;
}

export class UserRoleDTO {
  @IsDefined()
  @IsNotEmpty()
  @IsAlphanumeric()
  @IsUUID()
  public readonly id: string;

  @IsDefined()
  @IsNotEmpty()
  public readonly user: null;

  @IsDefined()
  @IsNotEmpty()
  @Type(() => RoleDTO)
  public readonly role: RoleDTO;

  @IsDefined()
  @IsDate()
  @Type(() => Date)
  public readonly createdAt: Date;

  @IsDefined()
  @IsDate()
  @Type(() => Date)
  public readonly updatedAt: Date;
}

export class UserProfileDTO {
  @IsDefined()
  @IsNotEmpty()
  @IsAlphanumeric()
  @IsUUID()
  public readonly id: string;

  @IsDefined()
  @IsNotEmpty()
  @Type(() => UserEntityDTO)
  public readonly user: null;

  @IsString()
  public readonly email: string;

  @IsString()
  public readonly full_name: string;

  @IsString()
  public readonly picture: string;

  @IsString()
  public readonly google_id: string;

  @IsString()
  public readonly google_access_token: string;

  @IsDefined()
  @IsDate()
  @Type(() => Date)
  public readonly createdAt: Date;

  @IsDefined()
  @IsDate()
  @Type(() => Date)
  public readonly updatedAt: Date;
}

export class UserEntityDTO {
  @IsDefined()
  @IsNotEmpty()
  @IsAlphanumeric()
  @IsUUID()
  readonly id: string;

  @IsDefined()
  @IsNotEmpty()
  @IsAlphanumeric()
  @IsUUID()
  readonly payment_id: string;

  @IsDefined()
  @IsNotEmpty()
  @IsAlphanumeric()
  @IsUUID()
  readonly credit_id: string;

  @IsDefined()
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => UserProfileDTO)
  public readonly user_profile: UserProfileDTO;

  @IsDefined()
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => UserRoleDTO)
  public readonly user_role: UserRoleDTO[];

  @IsDefined()
  @IsBoolean()
  public readonly is_active: boolean;

  @IsDefined()
  @IsNotEmpty()
  @IsString()
  public readonly refresh_token: string;

  @IsDefined()
  @IsDate()
  @Type(() => Date)
  public readonly createdAt: Date;

  @IsDefined()
  @IsDate()
  @Type(() => Date)
  public readonly updatedAt: Date;
}
