import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeleteModalComponent } from './delete-modal.component';

describe('DeleteModalComponent', () => {
  let component: DeleteModalComponent;
  let fixture: ComponentFixture<DeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(DeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit confirm event when onConfirm is called', () => {
    jest.spyOn(component.confirm, 'emit');
    component.onConfirm();
    expect(component.confirm.emit).toHaveBeenCalled();
  });

  it('should emit cancel event when onCancel is called', () => {
    jest.spyOn(component.cancel, 'emit');
    component.onCancel();
    expect(component.cancel.emit).toHaveBeenCalled();
  });

  it('should display modal when show input is true', () => {
    fixture.componentRef.setInput('show', true);
    fixture.detectChanges();
    
    const modalElement = fixture.nativeElement.querySelector('.modal');
    expect(modalElement).toBeTruthy();
  });

  it('should not display modal when show input is false', () => {
    fixture.componentRef.setInput('show', false);
    fixture.detectChanges();
    
    const modalElement = fixture.nativeElement.querySelector('.modal');
    expect(modalElement).toBeFalsy();
  });

  it('should display product name in modal title', () => {
    fixture.componentRef.setInput('show', true);
    fixture.componentRef.setInput('productName', 'Test Product');
    fixture.detectChanges();
    
    const titleElement = fixture.nativeElement.querySelector('.modal-title');
    expect(titleElement.textContent).toContain('Test Product');
  });

  it('should display backdrop when modal is shown', () => {
    fixture.componentRef.setInput('show', true);
    fixture.detectChanges();
    
    const backdropElement = fixture.nativeElement.querySelector('.modal-backdrop');
    expect(backdropElement).toBeTruthy();
  });

  it('should call onCancel when backdrop is clicked', () => {
    jest.spyOn(component, 'onCancel');
    fixture.componentRef.setInput('show', true);
    fixture.detectChanges();
    
    const backdropElement = fixture.nativeElement.querySelector('.modal-backdrop');
    backdropElement.click();
    
    expect(component.onCancel).toHaveBeenCalled();
  });

  it('should have confirm button', () => {
    fixture.componentRef.setInput('show', true);
    fixture.detectChanges();
    
    const confirmButton = fixture.nativeElement.querySelector('.btn-primary');
    expect(confirmButton).toBeTruthy();
    expect(confirmButton.textContent.trim()).toBe('Confirmar');
  });

  it('should have cancel button', () => {
    fixture.componentRef.setInput('show', true);
    fixture.detectChanges();
    
    const cancelButton = fixture.nativeElement.querySelector('.btn-secondary');
    expect(cancelButton).toBeTruthy();
    expect(cancelButton.textContent.trim()).toBe('Cancelar');
  });

  it('should call onConfirm when confirm button is clicked', () => {
    jest.spyOn(component, 'onConfirm');
    fixture.componentRef.setInput('show', true);
    fixture.detectChanges();
    
    const confirmButton = fixture.nativeElement.querySelector('.btn-primary');
    confirmButton.click();
    
    expect(component.onConfirm).toHaveBeenCalled();
  });

  it('should call onCancel when cancel button is clicked', () => {
    jest.spyOn(component, 'onCancel');
    fixture.componentRef.setInput('show', true);
    fixture.detectChanges();
    
    const cancelButton = fixture.nativeElement.querySelector('.btn-secondary');
    cancelButton.click();
    
    expect(component.onCancel).toHaveBeenCalled();
  });
});
