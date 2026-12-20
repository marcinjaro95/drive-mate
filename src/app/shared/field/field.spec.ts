import { TestBed } from '@angular/core/testing';
import { FieldComponent } from './field';

function render(inputs: Record<string, unknown>): HTMLElement {
  const fixture = TestBed.createComponent(FieldComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture.nativeElement;
}

describe('FieldComponent', () => {
  it('renders the label and no message by default', () => {
    const el = render({ label: 'Make' });
    expect(el.querySelector('.field-label')?.textContent).toBe('Make');
    expect(el.querySelector('.field-message')).toBeNull();
  });

  it('shows the error as an alert and hides the hint while an error exists', () => {
    const el = render({ label: 'Year', error: 'Year is required', hint: 'e.g. 2019' });
    const error = el.querySelector('.field-error');
    expect(error?.textContent).toBe('Year is required');
    expect(error?.getAttribute('role')).toBe('alert');
    expect(el.querySelectorAll('.field-message').length).toBe(1);
  });

  it('shows the hint when there is no error', () => {
    const el = render({ label: 'VIN', hint: 'VIN cannot be changed' });
    expect(el.querySelector('.field-message')?.textContent).toBe('VIN cannot be changed');
    expect(el.querySelector('.field-error')).toBeNull();
  });
});
