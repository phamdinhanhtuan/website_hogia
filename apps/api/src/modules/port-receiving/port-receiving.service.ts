import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
@Injectable()
export class PortReceivingService {
  constructor(private readonly prisma: PrismaService) {}
  create(data: { supplier: string; referenceNo?: string }) {
    if (!data.supplier?.trim()) throw new Error('supplier is required');
    return this.prisma.portReceipt.create({ data: { supplier: data.supplier.trim(), referenceNo: data.referenceNo } });
  }
  list() { return this.prisma.portReceipt.findMany({ orderBy: { createdAt: 'desc' } }); }
  async get(id: string) {
    const row = await this.prisma.portReceipt.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Receipt not found');
    return row;
  }
  // Integrate object storage presigned upload, image compression and OCR provider here.
  async submitOcr(_id: string) { throw new Error('OCR provider integration is not configured'); }
  async reconcile(_id: string, _payload: unknown) { throw new Error('Two-person approval workflow is not configured'); }
}
