import { Component, computed, input } from '@angular/core';
import type { Urgency } from '../../core/models/schedule-item.model';

const LABELS: Record<Urgency, string> = {
  overdue: 'Overdue',
  due_soon: 'Due soon',
  upcoming: 'Upcoming',
};

/** White pill with a grey border and status-coloured text (never a filled colour block). */
@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
})
export class StatusBadgeComponent {
  readonly status = input.required<Urgency>();
  readonly label = computed(() => LABELS[this.status()]);
  readonly cssClass = computed(() => 'badge badge-' + this.status().replace('_', '-'));
}
