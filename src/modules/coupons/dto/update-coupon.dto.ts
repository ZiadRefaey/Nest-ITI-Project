import { Type } from 'class-transformer';
import { IsBoolean, IsDate, IsOptional, IsString, MinLength } from 'class-validator';
import { IsValidDiscountPercent } from '../validators/is-valid-discount-percent.decorator';

export class UpdateCouponDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  code?: string;

  @IsOptional()
  @Type(() => Number)
  @IsValidDiscountPercent()
  discountPercent?: number;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  expiresAt?: Date;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;
}
