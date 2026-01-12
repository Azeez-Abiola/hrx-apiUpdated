import { HttpStatus, Injectable, PipeTransform } from '@nestjs/common';
import { ParseFilePipeBuilder } from '@nestjs/common';
import { MAX_FILE_SIZE } from '../utils/constants';

@Injectable()
export class ImageFileValidationPipe implements PipeTransform {
  transform(file: Express.Multer.File) {
    return new ParseFilePipeBuilder()
      .addFileTypeValidator({ fileType: /(jpg|jpeg|png)$/ })
      .addMaxSizeValidator({ maxSize: MAX_FILE_SIZE })
      .build({ fileIsRequired: true, errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY })
      .transform(file);
  }
}
