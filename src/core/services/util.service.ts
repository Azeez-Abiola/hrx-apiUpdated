import _ from 'lodash';
import { PaginatedDto } from '../dtos/paginated-response.dto';
import { Parser, FieldInfo } from '@json2csv/plainjs';

const SAMPLE_SIZES = {
  ALPHA: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  ALPHANUMERIC: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  NUMERIC: '0123456789',
};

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
      return [];
    }
  };
}
