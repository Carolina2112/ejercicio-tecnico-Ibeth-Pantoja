/**
 * Interface que define la estructura de un Producto Financiero
 */
export interface IProduct {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string | Date;
  date_revision: string | Date;
}

/**
 * Interface para el repositorio de productos (abstracción)
 * Aplicando Dependency Inversion Principle (SOLID)
 */
export interface IProductRepository {
  getAll(): Promise<IProduct[]>;
  create(product: IProduct): Promise<IProduct>;
  update(product: IProduct): Promise<IProduct>;
  delete(id: string): Promise<void>;
  verifyId(id: string): Promise<boolean>;
}
