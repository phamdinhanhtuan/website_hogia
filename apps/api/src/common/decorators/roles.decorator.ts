import { SetMetadata } from '@nestjs/common';
export const ROLES_KEY = 'roles';
export type AppRole = 'ADMIN' | 'WAREHOUSE_MANAGER' | 'STOREKEEPER' | 'QC' | 'PRODUCTION' | 'VIEWER';
export const Roles = (...roles: AppRole[]) => SetMetadata(ROLES_KEY, roles);
