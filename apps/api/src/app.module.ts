import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { ReadonlyApiModule } from './modules/readonly-api/readonly-api.module';
import { PortReceivingModule } from './modules/port-receiving/port-receiving.module';
import { QrWarehouseModule } from './modules/qr-warehouse/qr-warehouse.module';
import { ProductionModule } from './modules/production/production.module';
import { DatabaseModule } from './database/database.module';
import { DashboardUatModule } from './modules/dashboard-uat/dashboard-uat.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), DatabaseModule,
    AuthModule, ReadonlyApiModule, PortReceivingModule,
    QrWarehouseModule, ProductionModule, DashboardUatModule,
  ],
})
export class AppModule {}
