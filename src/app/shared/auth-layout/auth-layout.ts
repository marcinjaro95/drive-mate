import { Component, input } from '@angular/core';

/**
 * Layout for login / signup. Mobile: gradient header with logo and title, form below.
 * Desktop: gradient page background with a centered card.
 */
@Component({
  selector: 'app-auth-layout',
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
})
export class AuthLayoutComponent {
  readonly title = input.required<string>();
}
