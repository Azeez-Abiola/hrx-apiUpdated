import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import mongoose from 'mongoose';

@Injectable()
export class ObjectIdPipe implements PipeTransform {
  transform(value: string) {
    const isValid = mongoose.Types.ObjectId.isValid(value);

    if (!isValid) {
      throw new BadRequestException('Invalid Object Id');
    }

    return new mongoose.Types.ObjectId(value);
  }
}
