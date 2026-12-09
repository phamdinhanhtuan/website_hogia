import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
@Injectable()
export class QrWarehouseService {
  constructor(private readonly prisma: PrismaService) {}
  create(data: { qrCode: string; itemCode: string; lotNo: string; quantityGrams: number; manufacturedAt: string; expiresAt: string }) {
    const mfg = new Date(data.manufacturedAt), exp = new Date(data.expiresAt);
    if (!data.qrCode || !data.itemCode || !data.lotNo || !Number.isInteger(data.quantityGrams) || data.quantityGrams <= 0)
      throw new BadRequestException('Invalid package data; quantity must be a positive integer in grams');
    if (Number.isNaN(+mfg) || Number.isNaN(+exp) || mfg > new Date() || exp <= mfg)
      throw new BadRequestException('Require valid dates: manufacture date <= today and expiry > manufacture date');
    return this.prisma.inventoryPackage.create({ data: { ...data, manufacturedAt: mfg, expiresAt: exp } });
  }
  list() { return this.prisma.inventoryPackage.findMany({ orderBy: { expiresAt: 'asc' } }); }
  async byQr(qrCode: string) {
    const item = await this.prisma.inventoryPackage.findUnique({ where: { qrCode } });
    if (!item) throw new NotFoundException('Package not found');
    return item;
  }
  // Split/repack must run in $transaction and preserve parent-child genealogy.
  // FEFO selection must exclude expired, failed-QC and quarantined stock.
}
