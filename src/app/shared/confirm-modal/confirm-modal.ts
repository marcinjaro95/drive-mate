import { Component, Injectable, Input, inject, signal } from '@angular/core';
import { IonButton, IonSpinner, ModalController } from '@ionic/angular';

export interface ConfirmModalData {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void>;
}

/**
 * Ionic replacement for the Material confirm dialog. Failure of `onConfirm` keeps the modal
 * open and shows the error; success dismisses it.
 */
@Component({
  selector: 'app-confirm-modal',
  imports: [IonButton, IonSpinner],
  templateUrl: './confirm-modal.html',
  styleUrl: './confirm-modal.scss',
})
export class ConfirmModalComponent {
  // Set by ModalController via componentProps.
  @Input({ required: true }) data!: ConfirmModalData;

  private readonly modal = inject(ModalController);

  readonly isDeleting = signal(false);
  readonly error = signal<string | null>(null);

  async confirm(): Promise<void> {
    this.isDeleting.set(true);
    this.error.set(null);
    try {
      await this.data.onConfirm();
      await this.modal.dismiss(null, 'confirm');
    } catch (err: unknown) {
      this.error.set(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      this.isDeleting.set(false);
    }
  }

  async cancel(): Promise<void> {
    await this.modal.dismiss(null, 'cancel');
  }
}

@Injectable({ providedIn: 'root' })
export class ConfirmModalService {
  private readonly modalController = inject(ModalController);

  /** Presents the confirm modal and resolves once it is dismissed. */
  async open(data: ConfirmModalData): Promise<void> {
    const modal = await this.modalController.create({
      component: ConfirmModalComponent,
      componentProps: { data },
      cssClass: 'dm-confirm-modal',
      backdropDismiss: false,
    });
    await modal.present();
    await modal.onDidDismiss();
  }
}
