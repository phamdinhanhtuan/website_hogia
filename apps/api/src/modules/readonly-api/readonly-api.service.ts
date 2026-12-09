import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
@Injectable()
export class ReadonlyApiService {
  constructor(private readonly prisma: PrismaService) {}
  inventory() { return this.prisma.inventoryPackage.findMany({ take: 500, orderBy: { createdAt: 'desc' } }); }
  lots() { return this.prisma.inventoryPackage.groupBy({ by: ['lotNo'], _count: { _all: true }, orderBy: { lotNo: 'asc' } }); }
  receipts() { return this.prisma.portReceipt.findMany({ take: 500, orderBy: { createdAt: 'desc' } }); }
  alerts() { return this.prisma.systemAlert.findMany({ where: { resolvedAt: null }, orderBy: { createdAt: 'desc' } }); }
}
