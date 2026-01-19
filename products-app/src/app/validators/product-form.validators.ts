import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, catchError, debounceTime, switchMap } from 'rxjs/operators';
import { ProductApiService } from '../services/product-api.service';
import { DateCalculatorService } from '../services/date-calculator.service';

/**
 * Validadores personalizados para el formulario de productos
 * Aplica las reglas de negocio definidas en los requerimientos
 */
export class ProductFormValidators {
  /**
   * Validador asíncrono que verifica si un ID ya existe en la API
   * Solo se ejecuta si es un nuevo producto (modo creación)
   * @param productApiService Servicio de API
   * @param isEditMode Si está en modo edición (true) no valida
   */
  static idExists(
    productApiService: ProductApiService,
    isEditMode: boolean = false
  ): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      // Si está en modo edición, no validar
      if (isEditMode) {
        return of(null);
      }

      // Si no hay valor, no validar
      if (!control.value || control.value.trim() === '') {
        return of(null);
      }

      // Debounce para no hacer muchas peticiones
      return of(control.value).pipe(
        debounceTime(500),
        switchMap((id: string) => productApiService.verifyId(id)),
        map((exists: boolean) => (exists ? { idExists: true } : null)),
        catchError(() => of(null))
      );
    };
  }

  /**
   * Validador que verifica que la fecha de liberación sea >= fecha actual
   * @param dateCalculatorService Servicio de cálculo de fechas
   */
  static validReleaseDate(dateCalculatorService: DateCalculatorService): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const date = new Date(control.value);
      if (isNaN(date.getTime())) {
        return { invalidDate: true };
      }

      if (!dateCalculatorService.isDateValidForRelease(date)) {
        return { releaseDateInPast: true };
      }

      return null;
    };
  }

  /**
   * Validador que verifica que la fecha de revisión sea exactamente 1 año después
   * de la fecha de liberación
   * @param dateCalculatorService Servicio de cálculo de fechas
   * @param releaseDateGetter Función que obtiene la fecha de liberación del formulario
   */
  static validRevisionDate(
    dateCalculatorService: DateCalculatorService,
    releaseDateGetter: () => Date | null
  ): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const releaseDate = releaseDateGetter();
      if (!releaseDate) {
        return null;
      }

      const revisionDate = new Date(control.value);
      if (isNaN(revisionDate.getTime())) {
        return { invalidDate: true };
      }

      if (!dateCalculatorService.isRevisionDateValid(releaseDate, revisionDate)) {
        return { invalidRevisionDate: true };
      }

      return null;
    };
  }

  /**
   * Validador de longitud mínima y máxima
   */
  static lengthRange(min: number, max: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const length = control.value.toString().trim().length;

      if (length < min) {
        return { minLength: { requiredLength: min, actualLength: length } };
      }

      if (length > max) {
        return { maxLength: { requiredLength: max, actualLength: length } };
      }

      return null;
    };
  }
}
