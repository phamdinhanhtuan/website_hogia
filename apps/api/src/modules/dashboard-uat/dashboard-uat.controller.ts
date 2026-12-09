import { Controller, Get, Query } from '@nestjs/common';
import { DashboardUatService } from './dashboard-uat.service';
@Controller('dashboard')
export class DashboardUatController {
  constructor(private readonly service: DashboardUatService) {}
  @Get('alerts') alerts() { return this.service.alerts(); }
  @Get('traceability') trace(@Query('lotNo') lotNo?: string, @Query('qrCode') qrCode?: string) {
    return this.service.traceability({ lotNo, qrCode });
  }
}
