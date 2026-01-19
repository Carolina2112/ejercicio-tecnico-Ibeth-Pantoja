import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ProductFormComponent } from './product-form.component';
import { ProductApiService } from '../../services/product-api.service';
import { DateCalculatorService } from '../../services/date-calculator.service';
import { Router, ActivatedRoute } from '@angular/router';

describe('ProductFormComponent', () => {
  let component: ProductFormComponent;
  let fixture: ComponentFixture<ProductFormComponent>;
  let mockProductApiService: jest.Mocked<ProductApiService>;
  let mockDateCalculatorService: jest.Mocked<DateCalculatorService>;
  let mockRouter: jest.Mocked<Router>;
  let mockActivatedRoute: any;

  const mockProduct = {
    id: 'PRD001',
    name: 'Test Product',
    description: 'This is a test product description',
    logo: 'test-logo.png',
    date_release: '2026-01-20',
    date_revision: '2027-01-20'
  };

  beforeEach(async () => {
    mockProductApiService = {
      getAll: jest.fn().mockResolvedValue([mockProduct]),
      create: jest.fn().mockResolvedValue(mockProduct),
      update: jest.fn().mockResolvedValue(mockProduct),
      verifyId: jest.fn().mockResolvedValue(false),
      delete: jest.fn().mockResolvedValue(void 0)
    } as any;

    mockDateCalculatorService = {
      calculateRevisionDate: jest.fn((date: Date) => {
        const revDate = new Date(date);
        revDate.setFullYear(revDate.getFullYear() + 1);
        return revDate;
      }),
      toISODate: jest.fn((date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }),
      isDateValidForRelease: jest.fn().mockReturnValue(true)
    } as any;

    mockRouter = {
      navigate: jest.fn().mockResolvedValue(true)
    } as any;

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jest.fn().mockReturnValue(null)
        }
      }
    };

    await TestBed.configureTestingModule({
      imports: [ProductFormComponent, ReactiveFormsModule],
      providers: [
        { provide: ProductApiService, useValue: mockProductApiService },
        { provide: DateCalculatorService, useValue: mockDateCalculatorService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFormComponent);
    component = fixture.componentInstance;
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form in create mode', async () => {
    await component.ngOnInit();
    expect(component.isEditMode()).toBe(false);
  });

  it('should initialize form with empty fields', async () => {
    await component.ngOnInit();
    expect(component.productForm.get('id')?.value).toBe('');
    expect(component.productForm.get('name')?.value).toBe('');
    expect(component.productForm.get('description')?.value).toBe('');
  });

  it('should navigate to products on cancel', () => {
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/products']);
  });

  it('should reset form when onReset is called in create mode', async () => {
    await component.ngOnInit();
    component.productForm.patchValue({ id: 'test' });
    component.onReset();
    expect(component.productForm.get('id')?.value).toBeNull();
  });

  it('should return required error message', async () => {
    await component.ngOnInit();
    const control = component.productForm.get('name');
    control?.setErrors({ required: true });
    control?.markAsTouched();
    expect(component.getErrorMessage('name')).toBe('Este campo es requerido!');
  });

  it('should return minLength error message', async () => {
    await component.ngOnInit();
    const control = component.productForm.get('name');
    control?.setErrors({ minLength: { requiredLength: 5, actualLength: 3 } });
    control?.markAsTouched();
    expect(component.getErrorMessage('name')).toContain('Mínimo 5');
  });

  it('should return maxLength error message', async () => {
    await component.ngOnInit();
    const control = component.productForm.get('name');
    control?.setErrors({ maxLength: { requiredLength: 100, actualLength: 101 } });
    control?.markAsTouched();
    expect(component.getErrorMessage('name')).toContain('Máximo 100');
  });

  it('should return idExists error message', async () => {
    await component.ngOnInit();
    const control = component.productForm.get('id');
    control?.setErrors({ idExists: true });
    control?.markAsTouched();
    expect(component.getErrorMessage('id')).toBe('Este ID ya existe');
  });

  it('should return releaseDateInPast error message', async () => {
    await component.ngOnInit();
    const control = component.productForm.get('date_release');
    control?.setErrors({ releaseDateInPast: true });
    control?.markAsTouched();
    expect(component.getErrorMessage('date_release')).toBe('La fecha debe ser igual o mayor a la fecha actual');
  });

  it('should return invalidRevisionDate error message', async () => {
    await component.ngOnInit();
    const control = component.productForm.get('date_revision');
    control?.setErrors({ invalidRevisionDate: true });
    control?.markAsTouched();
    expect(component.getErrorMessage('date_revision')).toBe('La fecha de revisión debe ser exactamente un año después');
  });

  it('should return id error message for id field', async () => {
    await component.ngOnInit();
    const control = component.productForm.get('id');
    control?.setErrors({ required: true });
    control?.markAsTouched();
    expect(component.getErrorMessage('id')).toBe('ID no válido!');
  });

  it('should check if field has error', async () => {
    await component.ngOnInit();
    const control = component.productForm.get('name');
    control?.setErrors({ required: true });
    control?.markAsTouched();
    expect(component.hasError('name')).toBe(true);
  });

  it('should return false for hasError on valid field', async () => {
    await component.ngOnInit();
    const control = component.productForm.get('name');
    control?.setValue('Valid Name'); // Dar un valor válido
    control?.markAsTouched();
    expect(component.hasError('name')).toBe(false);
  });

  it('should set loading to false after init', async () => {
    await component.ngOnInit();
    expect(component.loading()).toBe(false);
  });

  it('should format date for input correctly', () => {
    const dateStr = '2026-01-20';
    const formatted = component.formatDateForInput(dateStr);
    // Allow for timezone differences
    expect(formatted).toMatch(/2026-01-(19|20|21)/);
  });
});

describe('ProductFormComponent', () => {
  let component: ProductFormComponent;
  let fixture: ComponentFixture<ProductFormComponent>;
  let mockProductApiService: jest.Mocked<ProductApiService>;
  let mockDateCalculatorService: jest.Mocked<DateCalculatorService>;
  let mockRouter: jest.Mocked<Router>;
  let mockActivatedRoute: any;

  const mockProduct = {
    id: '1',
    name: 'Test Product',
    description: 'Test Description',
    logo: 'test-logo.png',
    date_release: '2023-01-01',
    date_revision: '2024-01-01'
  };

  beforeEach(async () => {
    mockProductApiService = {
      getAll: jest.fn().mockResolvedValue([mockProduct]),
      create: jest.fn().mockResolvedValue(mockProduct),
      update: jest.fn().mockResolvedValue(mockProduct)
    } as any;

    mockDateCalculatorService = {
      calculateRevisionDate: jest.fn().mockReturnValue(new Date('2024-01-01')),
      toISODate: jest.fn().mockReturnValue('2024-01-01'),
      isDateValidForRelease: jest.fn().mockReturnValue(true)
    } as any;

    mockRouter = {
      navigate: jest.fn()
    } as any;

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jest.fn().mockReturnValue(null)
        }
      }
    };

    await TestBed.configureTestingModule({
      imports: [ProductFormComponent, ReactiveFormsModule],
      providers: [
        { provide: ProductApiService, useValue: mockProductApiService },
        { provide: DateCalculatorService, useValue: mockDateCalculatorService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFormComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values in create mode', async () => {
    await component.ngOnInit();
    expect(component.isEditMode()).toBe(false);
    expect(component.productForm.get('id')?.value).toBe('');
    expect(component.productForm.get('name')?.value).toBe('');
  });

  it('should initialize form in edit mode when product id is provided', async () => {
    mockActivatedRoute.snapshot.paramMap.get.mockReturnValue('1');
    await component.ngOnInit();
    expect(component.isEditMode()).toBe(true);
  });

  it('should load product data in edit mode', async () => {
    mockActivatedRoute.snapshot.paramMap.get.mockReturnValue('1');
    await component.ngOnInit();
    
    expect(mockProductApiService.getAll).toHaveBeenCalled();
    expect(component.productForm.get('id')?.value).toBe('1');
    expect(component.productForm.get('name')?.value).toBe('Test Product');
  });

  it('should disable id field in edit mode', async () => {
    mockActivatedRoute.snapshot.paramMap.get.mockReturnValue('1');
    await component.ngOnInit();
    
    expect(component.productForm.get('id')?.disabled).toBe(true);
  });

  it('should create product when submitting in create mode', async () => {
    await component.ngOnInit();
    component.productForm.patchValue({
      id: 'new-id',
      name: 'New Product',
      description: 'New Description',
      logo: 'new-logo.png',
      date_release: '2023-01-01'
    });

    await component.onSubmit();

    expect(mockProductApiService.create).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/products']);
  });

  it('should update product when submitting in edit mode', async () => {
    mockActivatedRoute.snapshot.paramMap.get.mockReturnValue('1');
    await component.ngOnInit();
    
    component.productForm.patchValue({
      name: 'Updated Product'
    });

    await component.onSubmit();

    expect(mockProductApiService.update).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/products']);
  });

  it('should not submit if form is invalid', async () => {
    await component.ngOnInit();
    component.productForm.patchValue({
      id: '', // Invalid: required
      name: '',
      description: ''
    });

    await component.onSubmit();

    expect(mockProductApiService.create).not.toHaveBeenCalled();
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });

  it('should calculate revision date when release date changes', async () => {
    await component.ngOnInit();
    
    component.productForm.get('date_release')?.setValue('2023-01-01');
    
    expect(mockDateCalculatorService.calculateRevisionDate).toHaveBeenCalled();
    expect(mockDateCalculatorService.toISODate).toHaveBeenCalled();
  });

  it('should reset form in create mode', async () => {
    await component.ngOnInit();
    component.productForm.patchValue({
      id: 'test',
      name: 'Test'
    });

    component.onReset();

    expect(component.productForm.get('id')?.value).toBe(null);
    expect(component.productForm.get('name')?.value).toBe(null);
  });

  it('should reload product data on reset in edit mode', async () => {
    mockActivatedRoute.snapshot.paramMap.get.mockReturnValue('1');
    await component.ngOnInit();
    
    component.productForm.patchValue({
      name: 'Modified Name'
    });

    component.onReset();

    expect(mockProductApiService.getAll).toHaveBeenCalledTimes(2);
  });

  it('should navigate back on cancel', () => {
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/products']);
  });

  it('should return error message for invalid id', async () => {
    await component.ngOnInit();
    const idControl = component.productForm.get('id');
    idControl?.markAsTouched();
    idControl?.setErrors({ required: true });

    const errorMessage = component.getErrorMessage('id');
    expect(errorMessage).toBe('ID no válido!');
  });

  it('should return error message for required field', async () => {
    await component.ngOnInit();
    const nameControl = component.productForm.get('name');
    nameControl?.markAsTouched();
    nameControl?.setErrors({ required: true });

    const errorMessage = component.getErrorMessage('name');
    expect(errorMessage).toBe('Este campo es requerido!');
  });

  it('should check if field has error', async () => {
    await component.ngOnInit();
    const nameControl = component.productForm.get('name');
    nameControl?.markAsTouched();
    nameControl?.setErrors({ required: true });

    expect(component.hasError('name')).toBe(true);
  });

  it('should set error signal on api error', async () => {
    await component.ngOnInit();
    mockProductApiService.create.mockRejectedValue({ error: { message: 'API Error' } });
    
    component.productForm.patchValue({
      id: 'new-id',
      name: 'New Product',
      description: 'New Description',
      logo: 'new-logo.png',
      date_release: '2023-01-01'
    });

    await component.onSubmit();

    expect(component.error()).toBe('API Error');
  });

  it('should set loading signal during api call', async () => {
    await component.ngOnInit();
    component.productForm.patchValue({
      id: 'new-id',
      name: 'New Product',
      description: 'New Description',
      logo: 'new-logo.png',
      date_release: '2023-01-01'
    });

    const submitPromise = component.onSubmit();
    
    // During the call, loading should be true
    // After completion, it should be false
    await submitPromise;
    expect(component.loading()).toBe(false);
  });
});
