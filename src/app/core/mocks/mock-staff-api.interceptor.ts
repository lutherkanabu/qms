import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { SESSION, USERS, mustChange, passwordOf, setPassword } from './mock-users';
import { delay, of, throwError } from 'rxjs';
import { ENVIRONMENT } from '@app/core/environment.token';
import { ConsultationRequest, User, VisitAction } from '@app/core/models/staff.model';
import { StopStatus } from '@app/core/models/tracking.model';
import { transition } from './mock-routing';
import { ACTIVE, CONSULTATION, REFERRALS, STATIONS, lineAt, openVisits, todaysTickets } from './mock-ticket.store';

const FROM: Record<VisitAction, StopStatus> =
  { start: 'called', complete: 'in_service', skip: 'called', requeue: 'skipped' };
const TO: Record<VisitAction, StopStatus> =
  { start: 'in_service', complete: 'done', skip: 'skipped', requeue: 'waiting' };

export const mockStaffApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!inject(ENVIRONMENT).useMockApi) return next(req);
  const ok = (body: unknown = null) => of(new HttpResponse({ status: 200, body })).pipe(delay(200));
  const fail = (status: number) => throwError(() => new HttpErrorResponse({ status }));
  const auth = (user: User) => ok({ access_token: `mock-${user.username}`, user, must_change_password: mustChange(user.username) });
  const me = USERS.find(u => u.username === sessionStorage.getItem(SESSION));

  if (req.url.endsWith('/auth/login')) {
    const { username, password } = req.body as { username: string; password: string };
    const user = USERS.find(u => u.username === username);
    if (!user || password !== passwordOf(username)) return fail(401);
    sessionStorage.setItem(SESSION, username);
    return auth(user);
  }
  if (req.url.endsWith('/auth/refresh')) return me ? auth(me) : fail(401);
  if (req.url.endsWith('/auth/change-password')) {
    const { current_password, new_password } = req.body as { current_password: string; new_password: string };
    if (!me) return fail(401);
    if (current_password !== passwordOf(me.username) || new_password.length < 8) return fail(400);
    setPassword(me.username, new_password, false);
    return ok();
  }
  if (req.url.endsWith('/auth/logout')) { sessionStorage.removeItem(SESSION); return ok(); }

  const call = req.url.match(/\/stations\/(\w+)\/call-next$/);
  if (call) {
    if (!me?.station_codes.includes(call[1])) return fail(me ? 403 : 401);
    const line = lineAt(call[1]);
    const busy = line.some(x => x.v.served_by === me.username && ACTIVE.includes(x.v.status));
    // Skip patients being served elsewhere, and other doctors' reviews
    const pick = line.find(({ t, v }) => v.status === 'waiting'
      && (!v.review_for || v.review_for === me.username)
      && !openVisits(t).some(o => ACTIVE.includes(o.status)));
    if (busy || !pick) return fail(409);
    transition(pick.t, call[1], 'called', me.username);
    return ok();
  }
  const visit = req.url.match(/\/visits\/(\w+)-([\w-]+)\/(start|complete|skip|requeue|consultation)$/);
  if (visit) {
    const [, station, number, action] = visit;
    if (!me?.station_codes.includes(station)) return fail(me ? 403 : 401);
    const found = lineAt(station).find(x => x.t.ticket_number === number);
    if (!found) return fail(409);
    const { t, v } = found;
    if (ACTIVE.includes(v.status) && v.served_by !== me.username) return fail(403);
    if (v.review_for && v.review_for !== me.username) return fail(403);
    if (action === 'consultation') {
      const { referrals, return_for_review } = req.body as ConsultationRequest;
      if (!CONSULTATION.includes(station) || v.status !== 'in_service'
        || referrals.some(r => !REFERRALS[station].includes(r))) return fail(409);
      transition(t, station, 'done', me.username, referrals, return_for_review);
    } else {
      const a = action as VisitAction;
      if (v.status !== FROM[a] || (a === 'complete' && CONSULTATION.includes(station))) return fail(409);
      transition(t, station, TO[a], me.username);
    }
    const after = todaysTickets().find(x => x.tracking_token === t.tracking_token)!;
    if (action !== 'complete' && action !== 'consultation') return ok();
    const open = openVisits(after);
    const ready = open.filter(o => o.status !== 'blocked');
    return ok({
      ticket_number: number, closed: !open.length,
      next_stations: (ready.length ? ready : open).map(o => STATIONS[o.station]),
    });
  }
  return next(req);
};
