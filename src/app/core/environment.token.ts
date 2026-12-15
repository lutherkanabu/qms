import { InjectionToken } from '@angular/core';
export interface Environment { apiBaseUrl: string; useMockApi: boolean; }
export const ENVIRONMENT = new InjectionToken<Environment>('ENVIRONMENT');
