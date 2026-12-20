import { TestBed } from '@angular/core/testing';
import { SkeletonCardComponent } from './skeleton-card';

describe('SkeletonCardComponent', () => {
  it('renders a hidden-from-assistive-tech card with two placeholder lines', () => {
    const fixture = TestBed.createComponent(SkeletonCardComponent);
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('[data-testid="skeleton-card"]');
    expect(card.getAttribute('aria-hidden')).toBe('true');
    expect(card.querySelectorAll('ion-skeleton-text').length).toBe(2);
  });
});
