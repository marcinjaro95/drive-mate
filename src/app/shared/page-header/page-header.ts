import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Gradient page header: optional back link, title, subtitle and an actions slot
 * (`<button headerActions>`). The bottom padding leaves room for content cards to overlap it.
 */
@Component({
  selector: 'app-page-header',
  imports: [RouterLink],
  templateUrl: './page-header.html',
  styleUrl: './page-header.scss',
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly backLabel = input<string>();
  readonly backLink = input<string | unknown[]>();
}
