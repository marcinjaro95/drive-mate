import { Component, input } from '@angular/core';

/**
 * Form field wrapper: visible label above the control, error (or hint) below.
 * The projected control (ion-input / ion-select / ion-textarea) needs class `dm-field`
 * and its own `aria-label` so it stays addressable by label.
 */
@Component({
  selector: 'app-field',
  templateUrl: './field.html',
  styleUrl: './field.scss',
})
export class FieldComponent {
  readonly label = input.required<string>();
  readonly error = input<string | null>(null);
  readonly hint = input<string>();
}
