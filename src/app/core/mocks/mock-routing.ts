import { StopStatus } from '@app/core/models/tracking.model';
import { StoredTicket, Visit, save, visitsOf } from './mock-ticket.store';

/** Applies a status change, then any routing it triggers. FastAPI will own these rules. */
export function transition(ticket: StoredTicket, station: string, status: StopStatus, by: string,
  referrals: string[] = [], review = false) {
  const at = new Date().toISOString();
  const events = [...(ticket.events ?? [])];
  const log = (s: string, st: StopStatus) => events.push({ station: s, status: st, at, by });
  let visits: Visit[] = visitsOf(ticket).map(v => v.station === station && v.status !== 'done'
    ? { ...v, status, served_by: status === 'waiting' ? null : by } : v);
  log(station, status);

  if (status === 'done') {
    const add = (code: string, st: StopStatus, review_for?: string) => {
      if (visits.some(v => v.station === code && v.status !== 'done')) return;
      visits.push({ station: code, status: st, queued_at: at, review_for });
      log(code, st);
    };
    const automatic: Record<string, string> = {
      REG: 'TRIAGE', LAB_REG: 'LAB', RAD_REG: 'RAD',
      TRIAGE: ticket.department_code === 'OPD' ? 'DOCTOR' : 'SPC_DOCTOR',
    };
    if (automatic[station]) add(automatic[station], 'waiting');
    referrals.forEach(code => add(code, code === 'PHARM' ? 'blocked' : 'waiting'));
    if (review && referrals.some(c => c === 'LAB' || c === 'RAD')) add(station, 'blocked', by);

    // Reviews wait for all tests; pharmacy waits for everything else
    const open = visits.filter(v => v.status !== 'done');
    visits = visits.map(v => {
      const ready = v.status === 'blocked' && (v.review_for
        ? !open.some(o => o.station === 'LAB' || o.station === 'RAD')
        : open.every(o => o.station === 'PHARM'));
      if (!ready) return v;
      log(v.station, 'waiting');
      return { ...v, status: 'waiting', queued_at: at };
    });
  }
  save({ ...ticket, visits, events });
}
