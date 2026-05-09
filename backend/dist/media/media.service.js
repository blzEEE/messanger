"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var MediaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MediaService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const Minio = require("minio");
const uuid_1 = require("uuid");
let MediaService = MediaService_1 = class MediaService {
    constructor(config) {
        this.config = config;
        this.logger = new common_1.Logger(MediaService_1.name);
    }
    async onModuleInit() {
        this.bucket = this.config.get('MINIO_BUCKET');
        this.client = new Minio.Client({
            endPoint: this.config.get('MINIO_ENDPOINT'),
            port: parseInt(this.config.get('MINIO_PORT'), 10),
            useSSL: this.config.get('NODE_ENV') === 'production',
            accessKey: this.config.get('MINIO_ACCESS_KEY'),
            secretKey: this.config.get('MINIO_SECRET_KEY'),
        });
        await this.ensureBucket();
    }
    async upload(file) {
        const ext = file.originalname.split('.').pop();
        const key = `${(0, uuid_1.v4)()}.${ext}`;
        await this.client.putObject(this.bucket, key, file.buffer, file.size, {
            'Content-Type': file.mimetype,
        });
        const url = await this.client.presignedGetObject(this.bucket, key, 7 * 24 * 3600);
        return { url, key, mimeType: file.mimetype, size: file.size };
    }
    async getSignedUrl(key, expiry = 3600) {
        return this.client.presignedGetObject(this.bucket, key, expiry);
    }
    async delete(key) {
        await this.client.removeObject(this.bucket, key);
    }
    async ensureBucket() {
        try {
            const exists = await this.client.bucketExists(this.bucket);
            if (!exists) {
                await this.client.makeBucket(this.bucket);
                this.logger.log(`Created MinIO bucket: ${this.bucket}`);
            }
        }
        catch (err) {
            this.logger.warn(`MinIO bucket check failed: ${err.message}`);
        }
    }
};
exports.MediaService = MediaService;
exports.MediaService = MediaService = MediaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], MediaService);
//# sourceMappingURL=media.service.js.map