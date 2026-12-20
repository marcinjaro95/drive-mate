import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BannerComponent } from './banner';

@Component({
  imports: [BannerComponent],
  template: `<app-banner variant="warning" [dismissible]="true" (dismissed)="count = count + 1">
    Service recorded, but odometer was not updated.
  </app-banner>`,
})
class HostComponent {
  count = 0;
}

describe('BannerComponent', () => {
  it('shows projected text and emits dismissed from the icon button', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.banner-text')?.textContent).toContain('odometer was not updated');

    const button = el.querySelector('ion-button.banner-dismiss') as HTMLElement;
    expect(button.getAttribute('aria-label')).toBe('Dismiss');
    button.click();
    expect(fixture.componentInstance.count).toBe(1);
  });

  it('is not dismissible by default and uses role=alert for errors', () => {
    const fixture = TestBed.createComponent(BannerComponent);
    fixture.componentRef.setInput('variant', 'error');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('ion-button')).toBeNull();
    expect(el.querySelector('.banner')?.getAttribute('role')).toBe('alert');
  });
});
