import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { IonContent } from '@ionic/angular';

/** Authenticated shell: a scrolling Ionic content area hosting the routed screens. */
@Component({
  selector: 'app-dashboard',
  imports: [IonContent, RouterOutlet],
  templateUrl: './dashboard.html',
})
export class DashboardComponent {}
