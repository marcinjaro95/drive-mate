import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PageHeaderComponent } from './page-header';

function render(inputs: Record<string, unknown>): HTMLElement {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(PageHeaderComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture.nativeElement;
}

describe('PageHeaderComponent', () => {
  it('renders the title and subtitle', () => {
    const el = render({ title: '2019 Toyota Corolla', subtitle: '1.8L · Hybrid' });
    expect(el.querySelector('h1')?.textContent).toBe('2019 Toyota Corolla');
    expect(el.querySelector('p')?.textContent).toBe('1.8L · Hybrid');
  });

  it('renders a back link only when both label and link are provided', () => {
    const withLink = render({ title: 'Cars', backLabel: 'My cars', backLink: '/dashboard' });
    const anchor = withLink.querySelector('a.back-link');
    expect(anchor?.textContent?.trim()).toBe('← My cars');
    expect(anchor?.getAttribute('href')).toBe('/dashboard');

    TestBed.resetTestingModule();
    const without = render({ title: 'Cars', backLabel: 'My cars' });
    expect(without.querySelector('a.back-link')).toBeNull();
  });
});
