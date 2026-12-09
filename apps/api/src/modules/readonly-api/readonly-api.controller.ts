import { Controller, Get, Headers, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ReadonlyApiService } from './readonly-api.service';

@Controller('readonly')
export class ReadonlyApiController {
  constructor(private readonly service: ReadonlyApiService, private readonly config: ConfigService) {}
  private verify(key?: string) {
    if (!key || key !== this.config.get<string>('API_KEY_READONLY')) throw new UnauthorizedException('Invalid API key');
  }
  @Get('inventory') inventory(@Headers('x-api-key') key?: string) { this.verify(key); return this.service.inventory(); }
  @Get('lots') lots(@Headers('x-api-key') key?: string) { this.verify(key); return this.service.lots(); }
  @Get('receipts') receipts(@Headers('x-api-key') key?: string) { this.verify(key); return this.service.receipts(); }
  @Get('alerts') alerts(@Headers('x-api-key') key?: string) { this.verify(key); return this.service.alerts(); }
}
