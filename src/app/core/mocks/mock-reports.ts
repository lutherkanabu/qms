import { TatDto, TicketJourneyDto } from '@app/core/models/admin.model';
import { StopStatus } from '@app/core/models/tracking.model';
import { STATIONS, StoredTicket, allTickets, journeyOf, openVisits } from './mock-ticket.store';

const tail = (phone: string) => phone.replace(/\D/g, '').slice(-9);
const avg = (a: number[]) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

export function searchTickets(query: string): TicketJourneyDto[] {
  const q = query.trim().toLowerCase();
  const digits = tail(q);
  return allTickets()
    .filter(t => t.ticket_number.toLowerCase().includes(q) || (digits.length >= 4 && tail(t.phone_number).includes(digits)))
    .sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 20)
    .map((t: StoredTicket) => ({
      ticket_number: t.ticket_number, phone_number: t.phone_number, department_code: t.department_code,
      created_at: t.created_at, closed: !openVisits(t).length,
      events: journeyOf(t).map(e => ({ station_name: STATIONS[e.station], status: e.status, at: e.at, by: e.by })),
    }));
}

export function tatReport(date: string): TatDto {
  const acc: Record<string, { waits: number[]; services: number[] }> = {};
  const totals: number[] = [];
  const tickets = allTickets().filter(t => new Date(t.created_at).toLocaleDateString('sv') === date);
  for (const t of tickets) {
    const events = journeyOf(t);
    const last: Record<string, Partial<Record<StopStatus, number>>> = {};
    for (const e of events) {
      const at = Date.parse(e.at);
      const seen = (last[e.station] ??= {});
      const a = (acc[e.station] ??= { waits: [], services: [] });
      seen[e.status] = at;
      if (e.status === 'called' && seen.waiting != null) a.waits.push((at - seen.waiting) / 1000);
      if (e.status === 'done' && seen.in_service != null) a.services.push((at - seen.in_service) / 1000);
    }
    if (!openVisits(t).length) totals.push((Date.parse(events[events.length - 1].at) - Date.parse(t.created_at)) / 1000);
  }
  return {
    date, closed_tickets: totals.length, avg_total_seconds: avg(totals),
    stations: Object.keys(STATIONS).filter(c => acc[c]).map(c => ({
      station_code: c, station_name: STATIONS[c], visits: acc[c].services.length,
      avg_wait_seconds: avg(acc[c].waits), avg_service_seconds: avg(acc[c].services),
    })),
  };
}
