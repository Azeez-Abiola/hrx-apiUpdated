import _ from 'lodash';

import { Parser, FieldInfo } from '@json2csv/plainjs';
import { ClassConstructor, plainToInstance, Transform } from 'class-transformer';

import { PaginatedDto } from '../dtos/paginated-response.dto';
import { SAMPLE_SIZES } from '../utils/constants';

export class UtilService {
  static generateRandomCode = (digitLength: number, sampleSize: string = SAMPLE_SIZES.ALPHANUMERIC) => {
    return _.sampleSize(sampleSize.split(''), digitLength).join('');
  };

  static paginate = <T>(items: T[], page: number, pageSize: number): PaginatedDto<T> => {
    const startIndex = (page - 1) * pageSize;
    const paginated = _.slice(items, startIndex, startIndex + pageSize);

    return {
      total: items.length,
      limit: pageSize,
      offset: startIndex,
      pageCount: Math.ceil(items.length / pageSize),
      results: paginated,
    };
  };

  static exportJSONToCSV = <T>(fields: FieldInfo<object, unknown>[], data: T[]) => {
    try {
      const parser = new Parser({ fields, eol: '\r\n' });
      const csv = parser.parse(data);

      return csv;
    } catch (error) {
      console.log(error);

      return [];
    }
  };

  static transformJsonValue = (cls?: ClassConstructor<unknown>) => {
    return Transform(({ value }: { value: unknown }) => {
      if (typeof value === 'string') {
        try {
          const parsed: unknown = JSON.parse(value);
          return cls ? plainToInstance(cls, parsed) : parsed;
        } catch (error) {
          console.log(error);

          return value;
        }
      }

      return cls ? plainToInstance(cls, value) : value;
    });
  };
}
