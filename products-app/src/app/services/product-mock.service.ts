import { Injectable } from '@angular/core';
import { IProduct, IProductRepository } from '../interfaces/product.interface';
import { Product } from '../models/product.model';

/**
 * Servicio Mock para pruebas sin API
 * Implementa IProductRepository (Liskov Substitution Principle)
 * Guarda datos en memoria durante la sesión
 */
@Injectable({
  providedIn: 'root',
})
export class ProductMockService implements IProductRepository {
  private products: IProduct[] = [
    {
      id: 'trj-crd',
      name: 'Tarjetas de Crédito',
      description: 'Tarjeta de consumo bajo la modalidad de crédito',
      logo: 'https://www.visa.com.ec/dam/VCOM/regional/lac/SPA/Default/Pay%20With%20Visa/Tarjetas/visa-signature-400x225.jpg',
      date_release: '2023-02-01',
      date_revision: '2024-02-01',
    },
    {
      id: 'cta-aho',
      name: 'Cuenta de Ahorros',
      description: 'Cuenta de ahorros con tasas preferenciales',
      logo: 'https://www.visa.com.ec/dam/VCOM/regional/lac/SPA/Default/Pay%20With%20Visa/Tarjetas/visa-signature-400x225.jpg',
      date_release: '2023-05-15',
      date_revision: '2024-05-15',
    },
    {
      id: 'cdt-001',
      name: 'CDT Premium',
      description: 'Certificado de depósito a término con alta rentabilidad',
      logo: 'https://www.visa.com.ec/dam/VCOM/regional/lac/SPA/Default/Pay%20With%20Visa/Tarjetas/visa-signature-400x225.jpg',
      date_release: '2023-08-20',
      date_revision: '2024-08-20',
    },
    {
      id: 'seg-vid',
      name: 'Seguro de Vida',
      description: 'Seguro de vida con cobertura amplia para toda la familia',
      logo: 'https://www.visa.com.ec/dam/VCOM/regional/lac/SPA/Default/Pay%20With%20Visa/Tarjetas/visa-signature-400x225.jpg',
      date_release: '2023-10-10',
      date_revision: '2024-10-10',
    },
    {
      id: 'inv-fnd',
      name: 'Fondo de Inversión',
      description: 'Fondo de inversión diversificado con bajo riesgo',
      logo: 'https://www.visa.com.ec/dam/VCOM/regional/lac/SPA/Default/Pay%20With%20Visa/Tarjetas/visa-signature-400x225.jpg',
      date_release: '2024-01-05',
      date_revision: '2025-01-05',
    },
  ];

  constructor() {}

  /**
   * Obtiene todos los productos (simula llamada asíncrona)
   */
  async getAll(): Promise<IProduct[]> {
    // Simular delay de red
    await this.delay(300);
    return [...this.products];
  }

  /**
   * Crea un nuevo producto
   */
  async create(product: IProduct): Promise<IProduct> {
    await this.delay(500);

    // Verificar si el ID ya existe
    const exists = this.products.some((p) => p.id === product.id);
    if (exists) {
      throw new Error('El ID ya existe');
    }

    const newProduct = new Product(product);
    this.products.push(newProduct);
    return newProduct;
  }

  /**
   * Actualiza un producto existente
   */
  async update(product: IProduct): Promise<IProduct> {
    await this.delay(500);

    const index = this.products.findIndex((p) => p.id === product.id);
    if (index === -1) {
      throw new Error('Producto no encontrado');
    }

    const updatedProduct = new Product(product);
    this.products[index] = updatedProduct;
    return updatedProduct;
  }

  /**
   * Elimina un producto
   */
  async delete(id: string): Promise<void> {
    await this.delay(500);

    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new Error('Producto no encontrado');
    }

    this.products.splice(index, 1);
  }

  /**
   * Verifica si un ID existe
   */
  async verifyId(id: string): Promise<boolean> {
    await this.delay(300);
    return this.products.some((p) => p.id === id);
  }

  /**
   * Simula delay de red
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Reinicia los datos a los valores iniciales (útil para testing)
   */
  reset(): void {
    this.products = [
      {
        id: 'trj-crd',
        name: 'Tarjetas de Crédito',
        description: 'Tarjeta de consumo bajo la modalidad de crédito',
        logo: 'https://www.visa.com.ec/dam/VCOM/regional/lac/SPA/Default/Pay%20With%20Visa/Tarjetas/visa-signature-400x225.jpg',
        date_release: '2023-02-01',
        date_revision: '2024-02-01',
      },
      {
        id: 'cta-aho',
        name: 'Cuenta de Ahorros',
        description: 'Cuenta de ahorros con tasas preferenciales',
        logo: 'https://www.visa.com.ec/dam/VCOM/regional/lac/SPA/Default/Pay%20With%20Visa/Tarjetas/visa-signature-400x225.jpg',
        date_release: '2023-05-15',
        date_revision: '2024-05-15',
      },
      {
        id: 'cdt-001',
        name: 'CDT Premium',
        description: 'Certificado de depósito a término con alta rentabilidad',
        logo: 'https://www.visa.com.ec/dam/VCOM/regional/lac/SPA/Default/Pay%20With%20Visa/Tarjetas/visa-signature-400x225.jpg',
        date_release: '2023-08-20',
        date_revision: '2024-08-20',
      },
      {
        id: 'seg-vid',
        name: 'Seguro de Vida',
        description: 'Seguro de vida con cobertura amplia para toda la familia',
        logo: 'https://www.visa.com.ec/dam/VCOM/regional/lac/SPA/Default/Pay%20With%20Visa/Tarjetas/visa-signature-400x225.jpg',
        date_release: '2023-10-10',
        date_revision: '2024-10-10',
      },
      {
        id: 'inv-fnd',
        name: 'Fondo de Inversión',
        description: 'Fondo de inversión diversificado con bajo riesgo',
        logo: 'https://www.visa.com.ec/dam/VCOM/regional/lac/SPA/Default/Pay%20With%20Visa/Tarjetas/visa-signature-400x225.jpg',
        date_release: '2024-01-05',
        date_revision: '2025-01-05',
      },
    ];
  }
}
