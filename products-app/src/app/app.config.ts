import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

import { routes } from './app.routes';
import { ENVIRONMENT_CONFIG } from './config/environment.config';
import { ProductApiService } from './services/product-api.service';
import { ProductMockService } from './services/product-mock.service';
import { IProductRepository } from './interfaces/product.interface';

/**
 * Configuración de la aplicación
 * Usa ProductMockService si ENVIRONMENT_CONFIG.useMockData es true
 * Usa ProductApiService si ENVIRONMENT_CONFIG.useMockData es false
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    // Provider condicional: Mock o API real
    {
      provide: ProductApiService,
      useClass: ENVIRONMENT_CONFIG.useMockData ? ProductMockService : ProductApiService,
    },
  ]
};
