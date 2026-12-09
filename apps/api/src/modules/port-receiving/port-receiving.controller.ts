import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { PortReceivingService } from './port-receiving.service';
@Controller('port-receiving')
export class PortReceivingController {
  constructor(private readonly service: PortReceivingService) {}
  @Post() create(@Body() body: { supplier: string; referenceNo?: string }) { return this.service.create(body); }
  @Get() list() { return this.service.list(); }
  @Get(':id') get(@Param('id') id: string) { return this.service.get(id); }
}
