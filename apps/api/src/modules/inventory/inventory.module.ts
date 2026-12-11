import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Material } from '../master-data/entities/material.entity';
import { StockBag } from './entities/stock-bag.entity';
import { StockLot } from './entities/stock-lot.entity';

/**
 * Nhóm 3 — Kho QR, kiểm chéo, biệt trữ QC, FEFO.
 * TODO (WBS 3.1–3.6): LotSplitService, LabelingService, ApprovalService, IssueService (dùng rules/), OverrideService.
 */
@Module({
  imports: [TypeOrmModule.forFeature([Material, StockLot, StockBag])],
  exports: [TypeOrmModule],
})
export class InventoryModule {}
