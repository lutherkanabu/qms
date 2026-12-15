import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { ActionResultDto, ConsultationRequest, StationQueue, VisitAction } from '@app/core/models/staff.model';
import { SYMPTOMS } from '@app/core/models/ticket.model';
import { ApiService } from './api.service';
import { QueueFeed } from './queue-feed';

@Injectable({ providedIn: 'root' })
export class StationService {
  private api = inject(ApiService);
  private feed = inject(QueueFeed);
  watch(code: string) {
    return this.feed.watchStation(code).pipe(map((dto): StationQueue => ({
      name: dto.station_name,
      isConsultation: dto.is_consultation,
      doneLabel: dto.done_label,
      options: dto.referral_options,
      entries: dto.entries.map(e => ({
        id: e.visit_id, number: e.ticket_number, status: e.status, queuedAt: new Date(e.queued_at),
        servedBy: e.served_by, isReview: e.is_review, busyAt: e.busy_at,
        flags: SYMPTOMS.filter(s => e.symptom_flags.includes(s.code)).map(s => s.label).join(', '),
        source: e.source === 'walk_in' ? 'Walk-in' : e.source ? 'Doctor-ordered' : '',
        alsoDue: e.also_due.join(', '),
      })),
    })));
  }
  callNext(code: string) { return this.api.post<null>(`/stations/${code}/call-next`, {}); }
  act(visitId: string, action: VisitAction) { return this.api.post<ActionResultDto | null>(`/visits/${visitId}/${action}`, {}); }
  consult(visitId: string, body: ConsultationRequest) { return this.api.post<ActionResultDto | null>(`/visits/${visitId}/consultation`, body); }
}
