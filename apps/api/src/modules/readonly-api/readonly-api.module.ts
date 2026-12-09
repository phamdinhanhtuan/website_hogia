import { Module } from '@nestjs/common';
import { ReadonlyApiController } from './readonly-api.controller';
import { ReadonlyApiService } from './readonly-api.service';
@Module({ controllers: [ReadonlyApiController], providers: [ReadonlyApiService] })
export class ReadonlyApiModule {}
