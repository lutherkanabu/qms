import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}
const MESSAGES: Record<number, string> = {
  400: 'That did not work. Check your current password and use at least 8 characters.',
  401: 'Wrong username or password, or your session ended.',
  403: 'You do not have access to this station.',
  409: 'The queue changed. Check it and try again.',
};

export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(catchError(e => throwError(() => new ApiError(
    MESSAGES[e.status] ?? 'We could not reach the queue system. Try again or ask a staff member.', e.status))));
