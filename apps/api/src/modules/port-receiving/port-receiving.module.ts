import { Module } from '@nestjs/common';
import { PortReceivingController } from './port-receiving.controller';
import { PortReceivingService } from './port-receiving.service';
@Module({ controllers: [PortReceivingController], providers: [PortReceivingService] })
export class PortReceivingModule {}
