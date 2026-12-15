import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { delay, of, throwError } from 'rxjs';
import { ENVIRONMENT } from '@app/core/environment.token';
import { USERS, currentUser, mustChange, setPassword } from './mock-users';
import { searchTickets, tatReport } from './mock-reports';

export const mockAdminApiInterceptor: HttpInterceptorFn = (req, next) => {
  const url = new URL(req.urlWithParams, location.origin);
  if (!inject(ENVIRONMENT).useMockApi || !url.pathname.includes('/admin/')) return next(req);
  const me = currentUser();
  if (!me || me.role !== 'admin')
    return throwError(() => new HttpErrorResponse({ status: me ? 403 : 401 }));
  const reply = (body: unknown) => of(new HttpResponse({ status: 200, body })).pipe(delay(200));

  if (url.pathname.endsWith('/admin/tickets')) return reply(searchTickets(url.searchParams.get('query') ?? ''));
  if (url.pathname.endsWith('/admin/reports/tat')) return reply(tatReport(url.searchParams.get('date') ?? ''));
  if (url.pathname.endsWith('/admin/users'))
    return reply(USERS.map(u => ({ ...u, must_change_password: mustChange(u.username) })));
  const reset = url.pathname.match(/\/admin\/users\/(\w+)\/reset-password$/);
  if (reset && USERS.some(u => u.username === reset[1])) {
    const temporary = 'T' + Array.from(crypto.getRandomValues(new Uint8Array(4)), b => b.toString(16).padStart(2, '0')).join('');
    setPassword(reset[1], temporary, true);
    return reply({ temporary_password: temporary });
  }
  return throwError(() => new HttpErrorResponse({ status: 404 }));
};
