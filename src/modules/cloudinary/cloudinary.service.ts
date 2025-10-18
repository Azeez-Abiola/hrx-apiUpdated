import { Injectable, Inject } from '@nestjs/common';
import { UploadApiResponse, UploadApiErrorResponse, v2 as Cloudinary, UploadApiOptions } from 'cloudinary';
import { ConfigService } from '@nestjs/config';
import { CLOUDINARY_PROVIDER_NAME } from './cloudinary.provider';

@Injectable()
export class CloudinaryService {
  constructor(
    @Inject(CLOUDINARY_PROVIDER_NAME) private readonly cloudinary: typeof Cloudinary,
    private readonly configService: ConfigService,
  ) {}

  async uploadFile(file: Express.Multer.File): Promise<UploadApiResponse | UploadApiErrorResponse | undefined> {
    const options: UploadApiOptions = {
      upload_preset: this.configService.get<string>('CLOUDINARY_UPLOAD_PRESET'),
      folder: 'hrx-uploads',
    };

    return new Promise((resolve, reject) => {
      this.cloudinary.uploader
        .upload_stream(options, (error, result) => {
          if (error) reject(error as Error);
          else resolve(result);
        })
        .end(file.buffer);
    });
  }
}
