import { Body, Controller, Get, Post } from '@nestjs/common';
import { ProductionService } from './production.service';
@Controller('production/work-orders')
export class ProductionController {
  constructor(private readonly service: ProductionService) {}
  @Post() create(@Body() body: { orderNo: string; productCode: string }) { return this.service.create(body); }
  @Get() list() { return this.service.list(); }
}
