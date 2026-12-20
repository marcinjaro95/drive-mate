import { Component, input, output } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { closeOutline } from 'ionicons/icons';

export type BannerVariant = 'warning' | 'error' | 'info';

/** Inline notice. The dismiss control is an icon-only button (44px touch target). */
@Component({
  selector: 'app-banner',
  imports: [IonButton, IonIcon],
  templateUrl: './banner.html',
  styleUrl: './banner.scss',
})
export class BannerComponent {
  readonly variant = input<BannerVariant>('warning');
  readonly dismissible = input(false);
  readonly dismissed = output<void>();
  protected readonly closeIcon = closeOutline;
}
