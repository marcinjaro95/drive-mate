import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';

export interface NotificationOptions {
  duration?: number;
}

/** Transient, non-blocking messages (replaces the Material snackbar). */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly toastController = inject(ToastController);

  async show(message: string, options: NotificationOptions = {}): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: options.duration ?? 5000,
      position: 'bottom',
      cssClass: 'dm-toast',
    });
    await toast.present();
  }
}
