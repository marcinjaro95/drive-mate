import { Component, OnInit, signal, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { carSportOutline } from 'ionicons/icons';
import { AuthService } from '../../core/auth/auth.service';
import { VehicleService } from '../../core/vehicles/vehicle.service';
import { BannerComponent } from '../../shared/banner/banner';
import { ConfirmModalService } from '../../shared/confirm-modal/confirm-modal';
import { EmptyStateComponent } from '../../shared/empty-state/empty-state';
import { PageHeaderComponent } from '../../shared/page-header/page-header';
import { SkeletonCardComponent } from '../../shared/skeleton-card/skeleton-card';
import type { Vehicle } from '../../core/models/vehicle.model';

@Component({
  selector: 'app-vehicle-list',
  imports: [
    DecimalPipe,
    IonButton,
    BannerComponent,
    EmptyStateComponent,
    PageHeaderComponent,
    SkeletonCardComponent,
  ],
  templateUrl: './vehicle-list.html',
  styleUrl: './vehicle-list.scss',
})
export class VehicleListComponent implements OnInit {
  private readonly vehicleService = inject(VehicleService);
  private readonly router = inject(Router);
  private readonly confirmModal = inject(ConfirmModalService);
  private readonly auth = inject(AuthService);

  protected readonly carIcon = carSportOutline;

  vehicles = signal<Vehicle[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    try {
      const result = await this.vehicleService.getVehicles();
      this.vehicles.set(result);
    } catch (err: unknown) {
      this.error.set(err instanceof Error ? err.message : 'Failed to load vehicles');
    } finally {
      this.isLoading.set(false);
    }
  }

  async signOut(): Promise<void> {
    try {
      await this.auth.signOut();
    } finally {
      await this.router.navigate(['/login']);
    }
  }

  addCar(): void {
    this.router.navigate(['/dashboard/vehicles/new']);
  }

  openVehicle(id: string): void {
    this.router.navigate(['/dashboard/vehicles', id]);
  }

  editCar(event: MouseEvent, id: string): void {
    event.stopPropagation();
    this.router.navigate(['/dashboard/vehicles', id, 'edit']);
  }

  deleteCar(event: MouseEvent, vehicle: Vehicle): void {
    event.stopPropagation();
    void this.confirmModal.open({
      title: `Delete ${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      message: `Deleting this car will also permanently remove all its service records. This cannot be undone.`,
      onConfirm: async () => {
        await this.vehicleService.deleteVehicle(vehicle.id);
        this.vehicles.update((list) => list.filter((c) => c.id !== vehicle.id));
      },
    });
  }
}
