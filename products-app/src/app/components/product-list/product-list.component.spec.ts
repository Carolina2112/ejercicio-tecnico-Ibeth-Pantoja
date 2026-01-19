import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { ProductApiService } from '../../services/product-api.service';
import { ProductSearchService } from '../../services/product-search.service';
import { Router } from '@angular/router';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let mockProductApiService: jest.Mocked<ProductApiService>;
  let mockProductSearchService: jest.Mocked<ProductSearchService>;
  let mockRouter: jest.Mocked<Router>;

  const mockProducts = [
    {
      id: '1',
      name: 'Test Product 1',
      description: 'Test Description 1',
      logo: 'test-logo-1.png',
      date_release: '2023-01-01',
      date_revision: '2024-01-01'
    },
    {
      id: '2',
      name: 'Test Product 2',
      description: 'Test Description 2',
      logo: 'test-logo-2.png',
      date_release: '2023-06-01',
      date_revision: '2024-06-01'
    }
  ];

  beforeEach(async () => {
    mockProductApiService = {
      getAll: jest.fn().mockResolvedValue(mockProducts),
      delete: jest.fn().mockResolvedValue(undefined)
    } as any;

    mockProductSearchService = {
      search: jest.fn().mockReturnValue(mockProducts)
    } as any;

    mockRouter = {
      navigate: jest.fn()
    } as any;

    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        { provide: ProductApiService, useValue: mockProductApiService },
        { provide: ProductSearchService, useValue: mockProductSearchService },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load products on init', async () => {
    await component.ngOnInit();
    expect(mockProductApiService.getAll).toHaveBeenCalled();
    expect(component.allProducts().length).toBe(2);
  });

  it('should navigate to add product form', () => {
    component.addProduct();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/products/new']);
  });

  it('should navigate to edit product form', () => {
    component.editProduct('1');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/products/edit', '1']);
  });

  it('should open context menu', () => {
    component.openContextMenu('1');
    expect(component.selectedProductId()).toBe('1');
    expect(component.showContextMenu()).toBe(true);
  });

  it('should close context menu', () => {
    component.openContextMenu('1');
    component.closeContextMenu();
    expect(component.showContextMenu()).toBe(false);
    expect(component.selectedProductId()).toBe(null);
  });

  it('should set product to delete and show modal', async () => {
    await component.ngOnInit();
    await component.deleteProduct('1');
    expect(component.productToDelete()?.id).toBe('1');
    expect(component.showDeleteModal()).toBe(true);
  });

  it('should cancel delete operation', () => {
    component.productToDelete.set(mockProducts[0]);
    component.showDeleteModal.set(true);
    component.cancelDelete();
    expect(component.showDeleteModal()).toBe(false);
    expect(component.productToDelete()).toBe(null);
  });

  it('should confirm delete and reload products', async () => {
    mockProductApiService.delete.mockResolvedValue(undefined);
    component.productToDelete.set(mockProducts[0]);
    component.showDeleteModal.set(true);
    
    await component.confirmDelete();
    
    expect(mockProductApiService.delete).toHaveBeenCalledWith('1');
    expect(component.showDeleteModal()).toBe(false);
    expect(component.productToDelete()).toBe(null);
  });

  it('should calculate total pages correctly', async () => {
    await component.ngOnInit();
    component.pageSize.set(1);
    expect(component.totalPages()).toBe(2);
  });

  it('should navigate to next page', async () => {
    await component.ngOnInit();
    component.pageSize.set(1);
    component.currentPage.set(0);
    component.nextPage();
    expect(component.currentPage()).toBe(1);
  });

  it('should navigate to previous page', async () => {
    await component.ngOnInit();
    component.currentPage.set(1);
    component.previousPage();
    expect(component.currentPage()).toBe(0);
  });

  it('should not navigate to previous page when on first page', async () => {
    await component.ngOnInit();
    component.currentPage.set(0);
    component.previousPage();
    expect(component.currentPage()).toBe(0);
  });

  it('should format date correctly', () => {
    // Usar ISO string para evitar problemas de zona horaria
    const formattedDate = component.formatDate('2023-01-15T00:00:00Z');
    expect(formattedDate).toMatch(/^(14|15)\/01\/2023$/);
  });

  it('should reset to first page on search change', async () => {
    await component.ngOnInit();
    component.currentPage.set(2);
    component.onSearchChange();
    expect(component.currentPage()).toBe(0);
  });

  it('should reset to first page on page size change', async () => {
    await component.ngOnInit();
    component.currentPage.set(2);
    component.onPageSizeChange();
    expect(component.currentPage()).toBe(0);
  });
});
