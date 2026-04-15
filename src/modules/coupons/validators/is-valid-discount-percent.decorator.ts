import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

export function IsValidDiscountPercent(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isValidDiscountPercent',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          return (
            typeof value === 'number' &&
            Number.isInteger(value) &&
            value >= 1 &&
            value <= 90
          );
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must be an integer between 1 and 90`;
        },
      },
    });
  };
}
