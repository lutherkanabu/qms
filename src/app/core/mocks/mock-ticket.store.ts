import { CreateTicketRequest, TicketDto } from '@app/core/models/ticket.model';
import { StopStatus } from '@app/core/models/tracking.model';

export const KEY = 'mock-tickets-v2';
export interface Visit {
  station: string; status: StopStatus; queued_at: string;
  served_by?: string | null; review_for?: string;
}
export interface StoredTicket extends TicketDto, CreateTicketRequest {
  visits?: Visit[];
  events?: { station: string; status: StopStatus; at: string; by: string }[]; // for TAT
}
export const STATIONS: Record<string, string> = {
  REG: 'Registration', LAB_REG: 'Laboratory registration', RAD_REG: 'Radiology registration',
  TRIAGE: 'Triage', DOCTOR: 'Outpatient doctor', SPC_DOCTOR: 'Specialist clinic',
  LAB: 'Laboratory', RAD: 'Radiology', PHARM: 'Pharmacy',
};
export const CONSULTATION = ['DOCTOR', 'SPC_DOCTOR'];
export const REFERRALS: Record<string, string[]> = {
  DOCTOR: ['LAB', 'RAD', 'SPC_DOCTOR', 'PHARM'], SPC_DOCTOR: ['LAB', 'RAD', 'PHARM'],
};
export const ACTIVE: StopStatus[] = ['called', 'in_service'];

export const firstStationOf = (t: StoredTicket) =>
  t.department_code === 'LAB' ? 'LAB_REG' : t.department_code === 'RAD' ? 'RAD_REG' : 'REG';
export const visitsOf = (t: StoredTicket): Visit[] => t.visits ?? [{
  station: firstStationOf(t),
  status: 'waiting', queued_at: t.created_at,
}];
export const openVisits = (t: StoredTicket) => visitsOf(t).filter(v => v.status !== 'done');

const read = (): StoredTicket[] => JSON.parse(localStorage.getItem(KEY) ?? '[]');
export const allTickets = () => read();

/** Every status change, starting with the kiosk creating the ticket */
export const journeyOf = (t: StoredTicket) => [
  { station: firstStationOf(t), status: 'waiting' as StopStatus, at: t.created_at, by: 'kiosk' },
  ...(t.events ?? []),
];
export const todaysTickets = () => read()
  .filter(t => new Date(t.created_at).toDateString() === new Date().toDateString());

/** A station's line: reviews first, then first in, first out */
export const lineAt = (station: string) => todaysTickets()
  .flatMap(t => openVisits(t).filter(v => v.station === station).map(v => ({ t, v })))
  .sort((a, b) => Number(!!b.v.review_for) - Number(!!a.v.review_for) || a.v.queued_at.localeCompare(b.v.queued_at));

export function save(ticket: StoredTicket) {
  localStorage.setItem(KEY, JSON.stringify(
    read().map(t => t.tracking_token === ticket.tracking_token ? ticket : t)));
  window.dispatchEvent(new Event('storage'));
}
