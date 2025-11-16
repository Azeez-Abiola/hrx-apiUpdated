import { HttpStatus, Injectable, PipeTransform } from '@nestjs/common';
import { ParseFilePipeBuilder } from '@nestjs/common';

@Injectable()
export class ImageFileValidationPipe implements PipeTransform {
  transform(file: Express.Multer.File) {
    return new ParseFilePipeBuilder()
      .addFileTypeValidator({ fileType: /(jpg|jpeg|png)$/ }) // regex fix
      .addMaxSizeValidator({ maxSize: 2 * 1024 * 1024 }) // 2MB
      .build({ fileIsRequired: true, errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY })
      .transform(file);
  }
}
