import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
@Injectable()
export class DashboardUatService {
  constructor(private readonly prisma: PrismaService) {}
  alerts() { return this.prisma.systemAlert.findMany({ where: { resolvedAt: null }, orderBy: [{ severity: 'asc' }, { createdAt: 'desc' }] }); }
  async traceability(input: { lotNo?: string; qrCode?: string }) {
    if (!input.lotNo && !input.qrCode) return { message: 'Provide lotNo or qrCode' };
    const packages = await this.prisma.inventoryPackage.findMany({
      where: input.lotNo ? { lotNo: input.lotNo } : { qrCode: input.qrCode },
      orderBy: { createdAt: 'asc' },
    });
    // Extend with production consumption and parent/child package genealogy for true two-way trace.
    return { packages, upstream: [], downstream: [], complete: false };
  }
}
