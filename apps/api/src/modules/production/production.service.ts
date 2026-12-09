import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
@Injectable()
export class ProductionService {
  constructor(private readonly prisma: PrismaService) {}
  create(data: { orderNo: string; productCode: string }) {
    if (!data.orderNo?.trim() || !data.productCode?.trim()) throw new Error('orderNo and productCode are required');
    return this.prisma.workOrder.create({ data: { orderNo: data.orderNo.trim(), productCode: data.productCode.trim() } });
  }
  list() { return this.prisma.workOrder.findMany({ orderBy: { createdAt: 'desc' } }); }
  /** Consume stock and write genealogy in one Prisma $transaction (ACID). */
  async consumeMaterials(_workOrderId: string, _lines: Array<{ packageId: string; quantityGrams: number }>) {
    throw new Error('Material consumption transaction and validation are not configured');
  }
}
