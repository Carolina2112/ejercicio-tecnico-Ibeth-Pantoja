import { Injectable } from '@angular/core';

/**
 * Servicio para cálculos relacionados con fechas
 * Single Responsibility: Solo se encarga de operaciones con fechas
 */
@Injectable({
  providedIn: 'root',
})
export class DateCalculatorService {
  /**
   * Calcula la fecha de revisión (1 año después de la fecha de liberación)
   * @param releaseDate Fecha de liberación
   * @returns Fecha de revisión (exactamente 1 año después)
   */
  calculateRevisionDate(releaseDate: Date): Date {
    const revisionDate = new Date(releaseDate);
    revisionDate.setFullYear(revisionDate.getFullYear() + 1);
    return revisionDate;
  }

  /**
   * Verifica si una fecha es mayor o igual a la fecha actual
   * @param date Fecha a validar
   * @returns true si la fecha es válida (>= hoy)
   */
  isDateValidForRelease(date: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    return compareDate >= today;
  }

  /**
   * Verifica si la fecha de revisión es exactamente 1 año después de la fecha de liberación
   * @param releaseDate Fecha de liberación
   * @param revisionDate Fecha de revisión
   * @returns true si la diferencia es exactamente 1 año
   */
  isRevisionDateValid(releaseDate: Date, revisionDate: Date): boolean {
    const expectedRevisionDate = this.calculateRevisionDate(releaseDate);
    return (
      revisionDate.getFullYear() === expectedRevisionDate.getFullYear() &&
      revisionDate.getMonth() === expectedRevisionDate.getMonth() &&
      revisionDate.getDate() === expectedRevisionDate.getDate()
    );
  }

  /**
   * Formatea una fecha al formato DD/MM/YYYY
   * @param date Fecha a formatear
   * @returns String con formato DD/MM/YYYY
   */
  formatDateForDisplay(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  /**
   * Convierte una fecha a formato ISO string (YYYY-MM-DD)
   * @param date Fecha a convertir
   * @returns String en formato YYYY-MM-DD
   */
  toISODate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
