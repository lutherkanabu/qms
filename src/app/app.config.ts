import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { ENVIRONMENT } from './core/environment.token';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { mockStaffApiInterceptor } from './core/mocks/mock-staff-api.interceptor';
import { mockAdminApiInterceptor } from './core/mocks/mock-admin-api.interceptor';
import { mockApiInterceptor } from './core/mocks/mock-api.interceptor';
import { MockQueueFeed } from './core/mocks/mock-queue-feed';
import { QueueFeed } from './core/services/queue-feed';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor, mockStaffApiInterceptor, mockAdminApiInterceptor, mockApiInterceptor])),
    { provide: ENVIRONMENT, useValue: environment },
    { provide: QueueFeed, useClass: MockQueueFeed },
  ],
};
