import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import type { JwtPayload } from '../../common/types/jwt-payload.type';
import { ProductsService } from '../products/products.service';
import { UsersService } from '../users/users.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { Review } from './entities/review.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewsRepository: Repository<Review>,
    private readonly productsService: ProductsService,
    private readonly usersService: UsersService,
  ) {}

  async create(dto: CreateReviewDto, user: JwtPayload): Promise<Review> {
    await this.productsService.findOne(dto.productId);
    await this.usersService.findById(user.sub);

    const review = this.reviewsRepository.create({
      rating: dto.rating,
      comment: dto.comment,
      userId: user.sub,
      productId: dto.productId,
    });

    return this.reviewsRepository.save(review);
  }

  findByProduct(productId: number): Promise<Review[]> {
    return this.reviewsRepository.find({
      where: { productId },
      order: { id: 'DESC' },
    });
  }

  async remove(id: number, user: JwtPayload): Promise<{ message: string }> {
    const review = await this.reviewsRepository.findOne({ where: { id } });
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    const isAdmin = user.role === UserRole.ADMIN;
    const isOwner = review.userId === user.sub;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenException('You cannot delete this review');
    }

    await this.reviewsRepository.remove(review);
    return { message: 'Review removed' };
  }
}
