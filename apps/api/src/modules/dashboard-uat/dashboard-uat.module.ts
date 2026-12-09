import { Module } from '@nestjs/common';
import { DashboardUatController } from './dashboard-uat.controller';
import { DashboardUatService } from './dashboard-uat.service';
@Module({ controllers: [DashboardUatController], providers: [DashboardUatService] })
export class DashboardUatModule {}
