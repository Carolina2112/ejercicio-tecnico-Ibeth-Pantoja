import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { IProduct, IProductRepository } from '../interfaces/product.interface';
import { Product } from '../models/product.model';
import { API_CONFIG } from '../config/api.config';

/**
 * Servicio que consume la API de productos financieros
 * Implementa IProductRepository (Dependency Inversion Principle)
 * Single Responsibility: Solo se encarga de las llamadas HTTP
 */
@Injectable({
  providedIn: 'root',
})
export class ProductApiService implements IProductRepository {
  private readonly baseUrl = API_CONFIG.baseUrl;
  private readonly headers = new HttpHeaders({
    'authorId': API_CONFIG.authorId,
    'Content-Type': 'application/json',
  });

  constructor(private http: HttpClient) {}

  /**
   * Obtiene todos los productos
   * GET /bp/products
   */
  async getAll(): Promise<IProduct[]> {
    const url = `${this.baseUrl}${API_CONFIG.endpoints.products}`;
    return firstValueFrom(
      this.http.get<any[]>(url, { headers: this.headers }).pipe(
        map(products => products.map(p => Product.fromJSON(p)))
      )
    );
  }

  /**
   * Crea un nuevo producto
   * POST /bp/products
   */
  async create(product: IProduct): Promise<IProduct> {
    const url = `${this.baseUrl}${API_CONFIG.endpoints.products}`;
    const productModel = new Product(product);
    return firstValueFrom(
      this.http.post<IProduct>(url, productModel.toJSON(), { headers: this.headers }).pipe(
        map(p => Product.fromJSON(p))
      )
    );
  }

  /**
   * Actualiza un producto existente
   * PUT /bp/products
   */
  async update(product: IProduct): Promise<IProduct> {
    const url = `${this.baseUrl}${API_CONFIG.endpoints.products}`;
    const productModel = new Product(product);
    return firstValueFrom(
      this.http.put<IProduct>(url, productModel.toJSON(), { headers: this.headers }).pipe(
        map(p => Product.fromJSON(p))
      )
    );
  }

  /**
   * Elimina un producto
   * DELETE /bp/products?id={id}
   */
  async delete(id: string): Promise<void> {
    const url = `${this.baseUrl}${API_CONFIG.endpoints.products}?id=${id}`;
    return firstValueFrom(
      this.http.delete<void>(url, { headers: this.headers })
    );
  }

  /**
   * Verifica si un ID ya existe
   * GET /bp/products/verification?id={id}
   * @returns true si existe, false si no existe
   */
  async verifyId(id: string): Promise<boolean> {
    const url = `${this.baseUrl}${API_CONFIG.endpoints.verification}?id=${id}`;
    return firstValueFrom(
      this.http.get<boolean>(url, { headers: this.headers })
    );
  }
}
