import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { Coupon } from './entities/coupon.entity';

@Injectable()
export class CouponsService {
  constructor(
    @InjectRepository(Coupon)
    private readonly couponsRepository: Repository<Coupon>,
  ) {}

  async create(dto: CreateCouponDto): Promise<Coupon> {
    this.ensureExpiredCouponIsNotActivated(dto.expiresAt, dto.isActive);

    const coupon = this.couponsRepository.create(dto);
    return this.couponsRepository.save(coupon);
  }

  findAll(): Promise<Coupon[]> {
    return this.couponsRepository.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Coupon> {
    const coupon = await this.couponsRepository.findOne({ where: { id } });
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }
    return coupon;
  }

  async update(id: number, dto: UpdateCouponDto): Promise<Coupon> {
    const coupon = await this.findOne(id);

    const nextExpiresAt = dto.expiresAt ?? coupon.expiresAt;
    const nextIsActive = dto.isActive ?? coupon.isActive;
    this.ensureExpiredCouponIsNotActivated(nextExpiresAt, nextIsActive);

    this.couponsRepository.merge(coupon, dto);
    return this.couponsRepository.save(coupon);
  }

  async remove(id: number): Promise<{ message: string }> {
    const coupon = await this.findOne(id);
    await this.couponsRepository.remove(coupon);
    return { message: 'Coupon removed' };
  }

  private ensureExpiredCouponIsNotActivated(
    expiresAt: Date,
    isActive: boolean,
  ): void {
    if (isActive && expiresAt.getTime() <= Date.now()) {
      throw new BadRequestException('Expired coupon cannot be activated');
    }
  }
}
