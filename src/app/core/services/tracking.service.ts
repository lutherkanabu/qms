import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { Tracking } from '@app/core/models/tracking.model';
import { QueueFeed } from './queue-feed';

@Injectable({ providedIn: 'root' })
export class TrackingService {
  private feed = inject(QueueFeed);
  watch(token: string) {
    return this.feed.watch(token).pipe(map((dto): Tracking => ({
      number: dto.ticket_number,
      closed: dto.status === 'closed',
      stops: dto.stops.map(s => ({
        code: s.station_code, name: s.station_name, status: s.status, ahead: s.patients_ahead ?? 0,
      })),
      updatedAt: new Date(dto.updated_at),
    })));
  }
}
