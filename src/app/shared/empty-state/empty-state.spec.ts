import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EmptyStateComponent } from './empty-state';

@Component({
  imports: [EmptyStateComponent],
  template: `<app-empty-state title="No cars yet" message="Add your first car.">
    <button id="action">Add car</button>
  </app-empty-state>`,
})
class HostComponent {}

describe('EmptyStateComponent', () => {
  it('renders title, message and the projected action', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h2')?.textContent).toBe('No cars yet');
    expect(el.querySelector('p')?.textContent).toBe('Add your first car.');
    expect(el.querySelector('#action')).not.toBeNull();
  });

  it('omits the icon when none is given', () => {
    const fixture = TestBed.createComponent(EmptyStateComponent);
    fixture.componentRef.setInput('title', 'Nothing here');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.empty-icon')).toBeNull();
  });
});
