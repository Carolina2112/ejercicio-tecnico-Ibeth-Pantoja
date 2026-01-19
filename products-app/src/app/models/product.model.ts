import { IProduct } from '../interfaces/product.interface';

/**
 * Representa un Producto Financiero
 */
export class Product implements IProduct {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: Date;
  date_revision: Date;

  constructor(data: Partial<IProduct> = {}) {
    this.id = data.id || '';
    this.name = data.name || '';
    this.description = data.description || '';
    this.logo = data.logo || '';
    this.date_release = data.date_release ? new Date(data.date_release) : new Date();
    this.date_revision = data.date_revision ? new Date(data.date_revision) : new Date();
  }

  /**
   * Convierte el producto a formato JSON para enviar a la API
   */
  toJSON(): IProduct {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      logo: this.logo,
      date_release: this.formatDate(this.date_release),
      date_revision: this.formatDate(this.date_revision),
    };
  }

  /**
   * Formatea una fecha al formato YYYY-MM-DD
   */
  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  static fromJSON(data: any): Product {
    return new Product(data);
  }
}
