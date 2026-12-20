import { TestBed } from '@angular/core/testing';
import { StatusBadgeComponent } from './status-badge';
import type { Urgency } from '../../core/models/schedule-item.model';

function render(status: Urgency): HTMLElement {
  const fixture = TestBed.createComponent(StatusBadgeComponent);
  fixture.componentRef.setInput('status', status);
  fixture.detectChanges();
  return fixture.nativeElement.querySelector('[data-testid="status-badge"]');
}

describe('StatusBadgeComponent', () => {
  it.each([
    ['overdue', 'Overdue', 'badge-overdue'],
    ['due_soon', 'Due soon', 'badge-due-soon'],
    ['upcoming', 'Upcoming', 'badge-upcoming'],
  ] as const)('renders %s as "%s" with class %s', (status, label, cssClass) => {
    const badge = render(status);
    expect(badge.textContent?.trim()).toBe(label);
    expect(badge.classList.contains(cssClass)).toBe(true);
  });
});
