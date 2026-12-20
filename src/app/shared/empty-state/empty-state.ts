import { Component, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';

/** Centered card with an optional icon, a title, a message and a projected action. */
@Component({
  selector: 'app-empty-state',
  imports: [IonIcon],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss',
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly message = input<string>();
  /** An ionicons icon (import from 'ionicons/icons'). */
  readonly icon = input<string>();
}
