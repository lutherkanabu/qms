import { Observable } from 'rxjs';
import { OverviewDto } from '@app/core/models/admin.model';
import { StationQueueDto } from '@app/core/models/staff.model';
import { TrackingDto } from '@app/core/models/tracking.model';

/** Live updates. Mock today, SSE once FastAPI is ready. */
export abstract class QueueFeed {
  abstract watch(token: string): Observable<TrackingDto>;
  abstract watchStation(code: string): Observable<StationQueueDto>;
  abstract watchOverview(): Observable<OverviewDto>;
}
