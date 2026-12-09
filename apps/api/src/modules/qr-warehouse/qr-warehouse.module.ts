import { Module } from '@nestjs/common';
import { QrWarehouseController } from './qr-warehouse.controller';
import { QrWarehouseService } from './qr-warehouse.service';
@Module({ controllers: [QrWarehouseController], providers: [QrWarehouseService] })
export class QrWarehouseModule {}
