import { Injectable } from '@angular/core';
import { IProduct } from '../interfaces/product.interface';

/**
 * Servicio para búsqueda y filtrado de productos
 * Single Responsibility: Solo se encarga de la búsqueda en memoria
 */
@Injectable({
  providedIn: 'root',
})
export class ProductSearchService {
  /**
   * Busca productos por término de búsqueda
   * Busca en id, name y description
   * @param products Lista de productos
   * @param searchTerm Término de búsqueda
   * @returns Lista de productos filtrados
   */
  search(products: IProduct[], searchTerm: string): IProduct[] {
    if (!searchTerm || searchTerm.trim() === '') {
      return products;
    }

    const term = searchTerm.toLowerCase().trim();
    return products.filter(
      (product) =>
        product.id.toLowerCase().includes(term) ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term)
    );
  }

  /**
   * Pagina una lista de productos
   * @param products Lista de productos
   * @param pageSize Cantidad de productos por página
   * @param currentPage Página actual (base 0)
   * @returns Lista de productos paginados
   */
  paginate(products: IProduct[], pageSize: number, currentPage: number): IProduct[] {
    const startIndex = currentPage * pageSize;
    const endIndex = startIndex + pageSize;
    return products.slice(startIndex, endIndex);
  }

  /**
   * Calcula el número total de páginas
   * @param totalItems Total de items
   * @param pageSize Cantidad de items por página
   * @returns Número total de páginas
   */
  getTotalPages(totalItems: number, pageSize: number): number {
    return Math.ceil(totalItems / pageSize);
  }
}
