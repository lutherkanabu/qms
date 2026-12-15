import { Injectable } from '@angular/core';
import { fromEvent, map, startWith } from 'rxjs';
import { OverviewDto } from '@app/core/models/admin.model';
import { StationQueueDto } from '@app/core/models/staff.model';
import { SymptomCode } from '@app/core/models/ticket.model';
import { TrackingDto } from '@app/core/models/tracking.model';
import { QueueFeed } from '@app/core/services/queue-feed';
import { ACTIVE, CONSULTATION, REFERRALS, STATIONS, lineAt, openVisits, todaysTickets } from './mock-ticket.store';

const changes = <T>(snapshot: () => T) =>
  fromEvent(window, 'storage').pipe(startWith(null), map(snapshot));
const DONE_LABELS: Record<string, string> = {
  REG: 'Registration done', LAB_REG: 'Registration done', RAD_REG: 'Registration done',
  TRIAGE: 'Triage done', LAB: 'Testing done', RAD: 'Imaging done', PHARM: 'Medicine dispensed',
};
const SEES_SYMPTOMS = ['REG', 'TRIAGE', ...CONSULTATION];

@Injectable()
export class MockQueueFeed extends QueueFeed {
  watch(token: string) {
    return changes((): TrackingDto => {
      const ticket = todaysTickets().find(t => t.tracking_token === token);
      if (!ticket) throw new Error('Ticket not found');
      const open = openVisits(ticket);
      return {
        ticket_number: ticket.ticket_number,
        status: open.length ? 'open' : 'closed',
        updated_at: new Date().toISOString(),
        stops: open.map(v => {
          const line = lineAt(v.station);
          const mine = line.findIndex(x => x.t.tracking_token === token);
          const ahead = line.slice(0, mine).filter(x => x.v.status === 'waiting'
            && (!v.review_for || x.v.review_for === v.review_for)).length;
          return {
            station_code: v.station,
            station_name: STATIONS[v.station] + (v.review_for ? ' review' : ''),
            status: v.status, patients_ahead: v.status === 'waiting' ? ahead : null,
          };
        }),
      };
    });
  }

  watchOverview() {
    return changes((): OverviewDto => ({
      stations: Object.entries(STATIONS).map(([code, name]) => {
        const line = lineAt(code).map(x => x.v);
        const waiting = line.filter(v => v.status === 'waiting');
        return {
          station_code: code, station_name: name, waiting: waiting.length,
          active: line.filter(v => ACTIVE.includes(v.status)).length,
          oldest_waiting_at: waiting.map(v => v.queued_at).sort()[0] ?? null,
        };
      }),
    }));
  }

  watchStation(code: string) {
    return changes((): StationQueueDto => {
      const me = sessionStorage.getItem('mock-session');
      return {
        station_code: code,
        station_name: STATIONS[code],
        is_consultation: CONSULTATION.includes(code),
        done_label: DONE_LABELS[code] ?? 'Done',
        referral_options: (REFERRALS[code] ?? []).map(c => ({ code: c, name: STATIONS[c] })),
        entries: lineAt(code).filter(({ v }) => !v.review_for || v.review_for === me).map(({ t, v }) => {
          const elsewhere = openVisits(t).find(o => o.station !== code && ACTIVE.includes(o.status));
          const source = code !== 'LAB' && code !== 'RAD' ? null
            : t.department_code === 'LAB' || t.department_code === 'RAD' ? 'walk_in' : 'doctor_ordered';
          return {
            source, also_due: openVisits(t).filter(o => o.station !== code).map(o => STATIONS[o.station]),
            visit_id: `${code}-${t.ticket_number}`, ticket_number: t.ticket_number, status: v.status,
            queued_at: v.queued_at, served_by: v.served_by ?? null, is_review: !!v.review_for,
            busy_at: elsewhere ? STATIONS[elsewhere.station] : null,
            symptom_flags: SEES_SYMPTOMS.includes(code)
              ? (Object.keys(t.symptoms ?? {}) as SymptomCode[]).filter(k => t.symptoms![k]) : [],
          };
        }),
      };
    });
  }
}
