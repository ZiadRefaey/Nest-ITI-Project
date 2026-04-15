import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { HttpExceptionFilter } from '../../../common/filters/http-exception.filter';

@Catch(QueryFailedError)
export class CouponExceptionFilter implements ExceptionFilter {
  catch(exception: QueryFailedError, host: ArgumentsHost): void {
    const error = exception.driverError as { code?: string } | undefined;

    if (error?.code === '23505') {
      new HttpExceptionFilter().catch(
        new ConflictException('Coupon code already exists'),
        host,
      );
      return;
    }

    new HttpExceptionFilter().catch(exception, host);
  }
}
