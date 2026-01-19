import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductApiService } from '../../services/product-api.service';
import { DateCalculatorService } from '../../services/date-calculator.service';
import { ProductFormValidators } from '../../validators/product-form.validators';
import { IProduct } from '../../interfaces/product.interface';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HeaderComponent],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss'
})
export class ProductFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productApiService = inject(ProductApiService);
  private dateCalculatorService = inject(DateCalculatorService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  productForm!: FormGroup;
  isEditMode = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);
  originalProductId = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    // Verificar si estamos en modo edición
    const productId = this.route.snapshot.paramMap.get('id');
    this.isEditMode.set(!!productId);
    this.originalProductId.set(productId);

    this.initForm();

    // Si es modo edición, cargar los datos del producto
    if (this.isEditMode() && productId) {
      await this.loadProduct(productId);
    }

    // Escuchar cambios en fecha de liberación para calcular fecha de revisión
    this.productForm.get('date_release')?.valueChanges.subscribe((value) => {
      if (value) {
        const releaseDate = new Date(value);
        const revisionDate = this.dateCalculatorService.calculateRevisionDate(releaseDate);
        this.productForm.get('date_revision')?.setValue(
          this.dateCalculatorService.toISODate(revisionDate),
          { emitEvent: false }
        );
      }
    });
  }

  /**
   * Inicializa el formulario con las validaciones
   */
  initForm(): void {
    this.productForm = this.fb.group({
      id: [
        '',
        [Validators.required, ProductFormValidators.lengthRange(3, 10)],
        [ProductFormValidators.idExists(this.productApiService, this.isEditMode())]
      ],
      name: [
        '',
        [Validators.required, ProductFormValidators.lengthRange(5, 100)]
      ],
      description: [
        '',
        [Validators.required, ProductFormValidators.lengthRange(10, 200)]
      ],
      logo: ['', [Validators.required]],
      date_release: [
        '',
        [
          Validators.required,
          ProductFormValidators.validReleaseDate(this.dateCalculatorService)
        ]
      ],
      date_revision: [
        { value: '', disabled: true },
        [Validators.required]
      ]
    });
  }

  /**
   * Carga los datos de un producto existente
   */
  async loadProduct(productId: string): Promise<void> {
    try {
      this.loading.set(true);
      const products = await this.productApiService.getAll();
      const product = products.find(p => p.id === productId);

      if (product) {
        // Deshabilitar el campo ID en modo edición
        this.productForm.patchValue({
          id: product.id,
          name: product.name,
          description: product.description,
          logo: product.logo,
          date_release: this.formatDateForInput(product.date_release),
          date_revision: this.formatDateForInput(product.date_revision)
        });

        // Deshabilitar el campo ID
        this.productForm.get('id')?.disable();
      } else {
        this.error.set('Producto no encontrado');
        setTimeout(() => this.router.navigate(['/products']), 2000);
      }
    } catch (error) {
      this.error.set('Error al cargar el producto');
      console.error('Error loading product:', error);
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Formatea una fecha para el input type="date"
   */
  formatDateForInput(date: string | Date): string {
    const d = new Date(date);
    return this.dateCalculatorService.toISODate(d);
  }

  /**
   * Envía el formulario (crear o actualizar)
   */
  async onSubmit(): Promise<void> {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    try {
      this.loading.set(true);
      this.error.set(null);

      // Obtener valores del formulario (incluyendo campos deshabilitados)
      const formValue = {
        ...this.productForm.value,
        id: this.productForm.get('id')?.value,
        date_revision: this.productForm.get('date_revision')?.value
      };

      if (this.isEditMode()) {
        await this.productApiService.update(formValue);
      } else {
        await this.productApiService.create(formValue);
      }

      this.router.navigate(['/products']);
    } catch (error: any) {
      this.error.set(error.error?.message || 'Error al guardar el producto');
      console.error('Error saving product:', error);
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Reinicia el formulario
   */
  onReset(): void {
    if (this.isEditMode() && this.originalProductId()) {
      // En modo edición, recargar los datos originales
      this.loadProduct(this.originalProductId()!);
    } else {
      // En modo creación, limpiar el formulario
      this.productForm.reset();
    }
  }

  /**
   * Cancela y vuelve a la lista
   */
  onCancel(): void {
    this.router.navigate(['/products']);
  }

  /**
   * Obtiene el mensaje de error para un campo
   */
  getErrorMessage(fieldName: string): string {
    const control = this.productForm.get(fieldName);

    if (!control || !control.errors || !control.touched) {
      return '';
    }

    // Verificar errores específicos primero
    if (control.errors['required']) {
      return fieldName === 'id' ? 'ID no válido!' : 'Este campo es requerido!';
    }

    if (control.errors['minLength']) {
      return `Mínimo ${control.errors['minLength'].requiredLength} caracteres`;
    }

    if (control.errors['maxLength']) {
      return `Máximo ${control.errors['maxLength'].requiredLength} caracteres`;
    }

    if (control.errors['idExists']) {
      return 'Este ID ya existe';
    }

    if (control.errors['releaseDateInPast']) {
      return 'La fecha debe ser igual o mayor a la fecha actual';
    }

    if (control.errors['invalidRevisionDate']) {
      return 'La fecha de revisión debe ser exactamente un año después';
    }

    return 'Campo inválido';
  }

  /**
   * Verifica si un campo tiene error y fue tocado
   */
  hasError(fieldName: string): boolean {
    const control = this.productForm.get(fieldName);
    return !!(control && control.invalid && control.touched);
  }
}
