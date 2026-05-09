import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class MediaService implements OnModuleInit {
  private client: Minio.Client;
  private bucket: string;
  private readonly logger = new Logger(MediaService.name);

  constructor(private config: ConfigService) {}

  async onModuleInit() {
    this.bucket = this.config.get<string>('MINIO_BUCKET');
    this.client = new Minio.Client({
      endPoint: this.config.get<string>('MINIO_ENDPOINT'),
      port: parseInt(this.config.get<string>('MINIO_PORT'), 10),
      useSSL: this.config.get<string>('NODE_ENV') === 'production',
      accessKey: this.config.get<string>('MINIO_ACCESS_KEY'),
      secretKey: this.config.get<string>('MINIO_SECRET_KEY'),
    });

    await this.ensureBucket();
  }

  async upload(
    file: Express.Multer.File,
  ): Promise<{ url: string; key: string; mimeType: string; size: number }> {
    const ext = file.originalname.split('.').pop();
    const key = `${uuidv4()}.${ext}`;

    await this.client.putObject(this.bucket, key, file.buffer, file.size, {
      'Content-Type': file.mimetype,
    });

    const url = await this.client.presignedGetObject(this.bucket, key, 7 * 24 * 3600);

    return { url, key, mimeType: file.mimetype, size: file.size };
  }

  async getSignedUrl(key: string, expiry = 3600): Promise<string> {
    return this.client.presignedGetObject(this.bucket, key, expiry);
  }

  async delete(key: string): Promise<void> {
    await this.client.removeObject(this.bucket, key);
  }

  private async ensureBucket() {
    try {
      const exists = await this.client.bucketExists(this.bucket);
      if (!exists) {
        await this.client.makeBucket(this.bucket);
        this.logger.log(`Created MinIO bucket: ${this.bucket}`);
      }
    } catch (err) {
      this.logger.warn(`MinIO bucket check failed: ${err.message}`);
    }
  }
}
