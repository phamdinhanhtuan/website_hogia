import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { QrWarehouseService } from './qr-warehouse.service';
@Controller('warehouse/packages')
export class QrWarehouseController {
  constructor(private readonly service: QrWarehouseService) {}
  @Post() create(@Body() body: any) { return this.service.create(body); }
  @Get() list() { return this.service.list(); }
  @Get(':qrCode') byQr(@Param('qrCode') qrCode: string) { return this.service.byQr(qrCode); }
}
