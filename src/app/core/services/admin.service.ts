import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { ResetPasswordDto, StaffDto, StaffMember, TatDto, TatReport, TicketJourney, TicketJourneyDto } from '@app/core/models/admin.model';
import { ApiService } from './api.service';
import { QueueFeed } from './queue-feed';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private api = inject(ApiService);
  private feed = inject(QueueFeed);

  overview() {
    return this.feed.watchOverview().pipe(map(dto => dto.stations.map(s => ({
      code: s.station_code, name: s.station_name, waiting: s.waiting, active: s.active,
      oldestWaitingAt: s.oldest_waiting_at ? new Date(s.oldest_waiting_at) : null,
    }))));
  }
  lookup(query: string) {
    return this.api.get<TicketJourneyDto[]>(`/admin/tickets?query=${encodeURIComponent(query)}`).pipe(
      map(list => list.map((t): TicketJourney => ({
        number: t.ticket_number, phone: t.phone_number, department: t.department_code,
        createdAt: new Date(t.created_at), closed: t.closed,
        events: t.events.map(e => ({ station: e.station_name, status: e.status.replace('_', ' '), at: new Date(e.at), by: e.by })),
      }))));
  }
  tat(date: string) {
    return this.api.get<TatDto>(`/admin/reports/tat?date=${date}`).pipe(map((r): TatReport => ({
      closedTickets: r.closed_tickets, avgTotal: r.avg_total_seconds,
      stations: r.stations.map(s => ({
        code: s.station_code, name: s.station_name, visits: s.visits,
        avgWait: s.avg_wait_seconds, avgService: s.avg_service_seconds,
      })),
    })));
  }
  staff() {
    return this.api.get<StaffDto[]>('/admin/users').pipe(map(list => list.map((u): StaffMember => ({
      username: u.username, role: u.role, stations: u.station_codes.join(', '), mustChange: u.must_change_password,
    }))));
  }
  resetPassword(username: string) {
    return this.api.post<ResetPasswordDto>(`/admin/users/${username}/reset-password`, {})
      .pipe(map(r => r.temporary_password));
  }
}
