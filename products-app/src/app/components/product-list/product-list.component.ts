import { Component, OnInit, signal, computed, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IProduct } from '../../interfaces/product.interface';
import { ProductApiService } from '../../services/product-api.service';
import { ProductSearchService } from '../../services/product-search.service';
import { DeleteModalComponent } from '../delete-modal/delete-modal.component';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, DeleteModalComponent, HeaderComponent],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss'
})
export class ProductListComponent implements OnInit {
  // Inyección de dependencias con inject()
  private productApiService = inject(ProductApiService);
  private productSearchService = inject(ProductSearchService);
  private router = inject(Router);

  // Signals para estado reactivo
  allProducts = signal<IProduct[]>([]);
  filteredProducts = signal<IProduct[]>([]);
  displayedProducts = signal<IProduct[]>([]);
  searchTerm = signal<string>('');
  pageSize = signal<number>(5);
  currentPage = signal<number>(0);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  selectedProductId = signal<string | null>(null);
  showContextMenu = signal<boolean>(false);
  showDeleteModal = signal<boolean>(false);
  productToDelete = signal<IProduct | null>(null);

  // Computed values
  totalPages = computed(() => Math.ceil(this.filteredProducts().length / this.pageSize()));
  pageSizeOptions = [5, 10, 20];

  constructor() {
    // Effect para aplicar filtros cuando cambien searchTerm, currentPage o pageSize
    effect(() => {
      const term = this.searchTerm();
      const page = this.currentPage();
      const size = this.pageSize();
      
      // Trigger filter application
      this.applyFiltersInternal();
    });
  }

  async ngOnInit(): Promise<void> {
    await this.loadProducts();
  }

  /**
   * Carga todos los productos desde la API
   */
  async loadProducts(): Promise<void> {
    try {
      this.loading.set(true);
      this.error.set(null);
      const products = await this.productApiService.getAll();
      this.allProducts.set(products);
      this.applyFilters();
    } catch (error) {
      this.error.set('Error al cargar los productos. Por favor, intente nuevamente.');
      console.error('Error loading products:', error);
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Aplica búsqueda y paginación (versión interna para effect)
   */
  private applyFiltersInternal(): void {
    // Aplicar búsqueda
    const filtered = this.productSearchService.search(
      this.allProducts(),
      this.searchTerm()
    );
    this.filteredProducts.set(filtered);

    // Aplicar paginación
    const start = this.currentPage() * this.pageSize();
    const end = start + this.pageSize();
    const displayed = filtered.slice(start, end);
    this.displayedProducts.set(displayed);
  }

  /**
   * Aplica búsqueda y paginación
   */
  applyFilters(): void {
    this.applyFiltersInternal();
  }

  /**
   * Maneja el cambio en el término de búsqueda
   */
  onSearchChange(): void {
    this.currentPage.set(0); // Resetear a la primera página
    this.applyFilters();
  }

  /**
   * Maneja el cambio en el tamaño de página 
   */
  onPageSizeChange(): void {
    this.currentPage.set(0); // Resetear a la primera página
    this.applyFilters();
  }

  /**
   * Navega a la página anterior
   */
  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.update(page => page - 1);
    }
  }

  /**
   * Navega a la página siguiente
   */
  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.update(page => page + 1);
    }
  }

  /**
   * Abre el menú contextual para un producto
   */
  openContextMenu(productId: string): void {
    this.selectedProductId.set(productId);
    this.showContextMenu.set(true);
  }

  /**
   * Cierra el menú contextual
   */
  closeContextMenu(): void {
    this.showContextMenu.set(false);
    this.selectedProductId.set(null);
  }

  /**
   * Navega al formulario para agregar un nuevo producto
   */
  addProduct(): void {
    this.router.navigate(['/products/new']);
  }

  /**
   * Navega al formulario para editar un producto
   */
  editProduct(productId: string): void {
    this.closeContextMenu();
    this.router.navigate(['/products/edit', productId]);
  }

  /**
   * Elimina un producto (F6)
   */
  async deleteProduct(productId: string): Promise<void> {
    this.closeContextMenu();
    const product = this.allProducts().find(p => p.id === productId);

    if (!product) {
      return;
    }

    // Mostrar el modal personalizado
    this.productToDelete.set(product);
    this.showDeleteModal.set(true);
  }

  /**
   * Confirma la eliminación del producto
   */
  async confirmDelete(): Promise<void> {
    if (!this.productToDelete()) {
      return;
    }

    try {
      this.loading.set(true);
      await this.productApiService.delete(this.productToDelete()!.id);
      await this.loadProducts(); // Recargar lista
      this.showDeleteModal.set(false);
      this.productToDelete.set(null);
    } catch (error) {
      this.error.set('Error al eliminar el producto. Por favor, intente nuevamente.');
      console.error('Error deleting product:', error);
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Cancela la eliminación del producto
   */
  cancelDelete(): void {
    this.showDeleteModal.set(false);
    this.productToDelete.set(null);
  }

  /**
   * Formatea una fecha para mostrar
   */
  formatDate(date: string | Date): string {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }
}
