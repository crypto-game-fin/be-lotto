import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsDefined,
  IsEnum,
  IsNotEmpty,
  IsNumberString,
  ValidateNested,
} from 'class-validator';
import {
  EMiddleVnBetOption,
  EMiddleVnBroadcaster,
  ENorthVnBetOption,
  ENorthVnBroadcaster,
  ESouthVnBetOption,
  ESouthVnBroadcaster,
  supportFiatCurrencies,
  TSupportFiatCurrencies,
} from 'src/common/types';

import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { Validate } from 'class-validator';
import { Type } from 'class-transformer';

@ValidatorConstraint({ name: 'IsValidNumberOrStringArray', async: false })
class IsValidNumberOrStringArray implements ValidatorConstraintInterface {
  validate(numbers: any[]): boolean {
    return (
      Array.isArray(numbers) &&
      numbers.every((item) => {
        // Kiểm tra nếu là số
        if (typeof item === 'number') {
          return item >= 0 && item <= 999;
        }
        // Kiểm tra nếu là chuỗi
        if (typeof item === 'string') {
          const num = Number(item);
          return !isNaN(num) && num >= 0 && num <= 999;
        }
        return false; // Không phải số hoặc chuỗi
      })
    );
  }
  defaultMessage(): string {
    return 'Each element in numbers must be a valid number or a string representing a number (0-999)';
  }
}

class ChosenBetDTO {
  @IsArray()
  @ArrayNotEmpty()
  @Validate(IsValidNumberOrStringArray, {
    message:
      'Each element in numbers must be a valid number or a string representing a number (0-999)',
  })
  numbers: number[] | string[];

  @IsNumberString()
  @IsNotEmpty()
  @IsDefined()
  betPoint: string;
}

export class ChosenNorthVnBetDTO extends ChosenBetDTO {
  @IsNotEmpty()
  @IsDefined()
  @IsEnum(ENorthVnBetOption)
  betOption: ENorthVnBetOption;
}

export class ChosenMiddleVnBetDTO extends ChosenBetDTO {
  @IsNotEmpty()
  @IsDefined()
  @IsEnum(EMiddleVnBetOption)
  public readonly betOption: EMiddleVnBetOption;
}

export class ChosenSouthVnBetDTO extends ChosenBetDTO {
  @IsNotEmpty()
  @IsDefined()
  @IsEnum(ESouthVnBetOption)
  public readonly betOption: ESouthVnBetOption;
}

class NewBetDTO {
  @ApiProperty({})
  @IsNotEmpty()
  @IsDefined()
  @IsBoolean()
  public readonly isMainnet: boolean;

  @ApiProperty({})
  @IsNotEmpty()
  @IsDefined()
  @IsBoolean()
  public readonly isBonus: boolean;

  @ApiProperty({ type: 'enum', enum: supportFiatCurrencies })
  @IsNotEmpty()
  @IsDefined()
  @IsEnum(supportFiatCurrencies)
  public readonly fiatType: TSupportFiatCurrencies;
}

export class NewNorthVnBetsDTO extends NewBetDTO {
  @ApiProperty({ type: 'enum', enum: ENorthVnBroadcaster })
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(ENorthVnBroadcaster, { each: true })
  public readonly broadcasters: ENorthVnBroadcaster[];

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ChosenNorthVnBetDTO)
  public readonly chosenBets: ChosenNorthVnBetDTO[];
}

export class NewMiddleVnBetsDTO extends NewBetDTO {
  @ApiProperty({ type: 'enum', enum: EMiddleVnBroadcaster })
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(EMiddleVnBroadcaster, { each: true })
  public readonly broadcasters: EMiddleVnBroadcaster[];

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ChosenMiddleVnBetDTO)
  public readonly chosenBets: ChosenMiddleVnBetDTO[];
}

export class NewSouthVnBetsDTO extends NewBetDTO {
  @ApiProperty({ type: 'enum', enum: ESouthVnBroadcaster })
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(ESouthVnBroadcaster, { each: true })
  public readonly broadcasters: ESouthVnBroadcaster[];

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ChosenSouthVnBetDTO)
  public readonly chosenBets: ChosenSouthVnBetDTO[];
}
