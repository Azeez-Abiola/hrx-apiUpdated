import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';
import moment from 'moment';

export function ValidateEndDate(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'ValidateEndDate',
      target: object.constructor as typeof Function,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(endDate: Date, args: ValidationArguments) {
          const startDate = (<{ startDate: Date }>args.object).startDate;

          if (!moment(startDate).isValid() || !moment(endDate).isValid()) {
            return false;
          }

          return moment(endDate).isAfter(moment(startDate));
        },
        defaultMessage() {
          return 'End date must not be earlier than start date';
        },
      },
    });
  };
}
