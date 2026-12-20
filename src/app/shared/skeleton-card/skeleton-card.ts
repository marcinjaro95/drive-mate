import { Component } from '@angular/core';
import { IonSkeletonText } from '@ionic/angular';

/** Loading placeholder shaped like a content card. */
@Component({
  selector: 'app-skeleton-card',
  imports: [IonSkeletonText],
  templateUrl: './skeleton-card.html',
  styleUrl: './skeleton-card.scss',
})
export class SkeletonCardComponent {}
