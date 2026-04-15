import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { HttpExceptionFilter } from '../../common/filters/http-exception.filter';
import { LoggingInterceptor } from '../../common/interceptors/logging.interceptor';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';

describe('ReviewsController', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  const reviewsService = {
    create: jest.fn(),
    findByProduct: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ReviewsController],
      providers: [
        JwtService,
        {
          provide: ReviewsService,
          useValue: reviewsService,
        },
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: (key: string) => {
              if (key === 'JWT_ACCESS_SECRET') {
                return 'test-access-secret';
              }
              throw new Error(`Unexpected config key: ${key}`);
            },
          },
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new LoggingInterceptor());
    await app.init();

    jwtService = moduleFixture.get(JwtService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  it('customer creates review', async () => {
    reviewsService.create.mockResolvedValue({
      id: 1,
      rating: 5,
      comment: 'Great product',
      userId: 10,
      productId: 2,
    });

    const accessToken = await jwtService.signAsync(
      {
        sub: 10,
        email: 'customer@example.com',
        role: 'customer',
        tokenType: 'access',
      },
      {
        secret: 'test-access-secret',
      },
    );

    await request(app.getHttpServer())
      .post('/reviews')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        rating: 5,
        comment: 'Great product',
        productId: 2,
      })
      .expect(201);

    expect(reviewsService.create).toHaveBeenCalledWith(
      {
        rating: 5,
        comment: 'Great product',
        productId: 2,
      },
      expect.objectContaining({
        sub: 10,
        role: 'customer',
        tokenType: 'access',
      }),
    );
  });

  it('public can list product reviews', async () => {
    reviewsService.findByProduct.mockResolvedValue([
      {
        id: 1,
        rating: 4,
        comment: 'Nice',
        userId: 10,
        productId: 2,
      },
    ]);

    const response = await request(app.getHttpServer())
      .get('/reviews/product/2')
      .expect(200);

    expect(response.body).toEqual([
      {
        id: 1,
        rating: 4,
        comment: 'Nice',
        userId: 10,
        productId: 2,
      },
    ]);
    expect(reviewsService.findByProduct).toHaveBeenCalledWith(2);
  });

  it('unauthorized create blocked', async () => {
    await request(app.getHttpServer())
      .post('/reviews')
      .send({
        rating: 5,
        comment: 'Great product',
        productId: 2,
      })
      .expect(401);

    expect(reviewsService.create).not.toHaveBeenCalled();
  });
});
