import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '@app/core/services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const sign = (r: HttpRequest<unknown>) => r.clone({
    withCredentials: true,
    setHeaders: auth.token() ? { Authorization: `Bearer ${auth.token()}` } : {},
  });
  return next(sign(req)).pipe(catchError(error => {
    if (error.status !== 401 || req.url.includes('/auth/')) return throwError(() => error);
    // Expired token: refresh once, then retry
    return auth.restore().pipe(switchMap(ok => {
      if (ok) return next(sign(req));
      router.navigateByUrl('/login');
      return throwError(() => error);
    }));
  }));
};
