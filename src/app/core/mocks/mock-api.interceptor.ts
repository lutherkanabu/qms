import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { delay, mergeMap, of, throwError, timer } from 'rxjs';
import { ENVIRONMENT } from '@app/core/environment.token';
import { CreateTicketRequest, DepartmentDto, TicketDto } from '@app/core/models/ticket.model';
import { KEY } from './mock-ticket.store';

const DEPARTMENTS: DepartmentDto[] = [
  { code: 'OPD', name: 'Outpatient', asks_symptoms: true },
  { code: 'SPC', name: 'Specialist clinic', asks_symptoms: false },
  { code: 'DIA', name: 'Dialysis', asks_symptoms: false },
  { code: 'LAB', name: 'Laboratory', asks_symptoms: false },
  { code: 'RAD', name: 'Radiology', asks_symptoms: false },
];

function createTicket(body: CreateTicketRequest): TicketDto {
  const all: (TicketDto & CreateTicketRequest)[] = JSON.parse(localStorage.getItem(KEY) ?? '[]');
  const now = new Date();
  const today = all.filter(t => t.department_code === body.department_code
    && new Date(t.created_at).toDateString() === now.toDateString());
  const dto: TicketDto = {
    ticket_number: `${body.department_code}-${String(today.length + 1).padStart(3, '0')}`,
    tracking_token: Array.from(crypto.getRandomValues(new Uint8Array(16)),
      b => b.toString(16).padStart(2, '0')).join(''),
    department_code: body.department_code,
    created_at: now.toISOString(),
  };
  localStorage.setItem(KEY, JSON.stringify([...all, { ...body, ...dto }]));
  return dto;
}

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!inject(ENVIRONMENT).useMockApi) return next(req);
  const reply = (body: unknown) => of(new HttpResponse({ status: 200, body })).pipe(delay(500));

  if (req.method === 'GET' && req.url.endsWith('/departments')) return reply(DEPARTMENTS);
  if (req.method === 'POST' && req.url.endsWith('/tickets')) {
    const body = req.body as CreateTicketRequest;
    // Test hook: a phone number ending in 000 simulates a server failure
    if (body.phone_number.endsWith('000'))
      return timer(500).pipe(mergeMap(() => throwError(() => new HttpErrorResponse({ status: 503 }))));
    return reply(createTicket(body));
  }
  return next(req);
};
