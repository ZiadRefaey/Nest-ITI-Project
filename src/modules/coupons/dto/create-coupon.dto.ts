import { Type } from 'class-transformer';
import { IsBoolean, IsDate, IsString, MinLength } from 'class-validator';
import { IsValidDiscountPercent } from '../validators/is-valid-discount-percent.decorator';

export class CreateCouponDto {
  @IsString()
  @MinLength(1)
  code: string;

  @Type(() => Number)
  @IsValidDiscountPercent()
  discountPercent: number;

  @Type(() => Date)
  @IsDate()
  expiresAt: Date;

  @Type(() => Boolean)
  @IsBoolean()
  isActive: boolean;
}
