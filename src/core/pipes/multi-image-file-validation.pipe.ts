import { HttpStatus, Injectable, ParseFilePipeBuilder, PipeTransform, UnprocessableEntityException } from '@nestjs/common';
import { MAX_FILE_SIZE } from '../utils/constants';

@Injectable()
export class MultiImageFileValidationPipe implements PipeTransform {
  private readonly pipe = new ParseFilePipeBuilder()
    .addFileTypeValidator({ fileType: /(jpg|jpeg|png)$/ })
    .addMaxSizeValidator({ maxSize: MAX_FILE_SIZE })
    .build({ fileIsRequired: false, errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY });

  async transform(files: Record<string, Express.Multer.File[]>) {
    if (!files || Object.keys(files).length === 0) {
      throw new UnprocessableEntityException(`Image files are required`);
    }

    for (const [fieldName, filesArray] of Object.entries(files)) {
      if (!filesArray || filesArray.length === 0) {
        throw new UnprocessableEntityException(`${fieldName} file is required`);
      }

      await this.pipe.transform(filesArray[0]);
    }

    return files;
  }
}
