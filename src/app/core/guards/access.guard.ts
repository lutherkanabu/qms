import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { User } from '@app/core/models/staff.model';
import { AuthService } from '@app/core/services/auth.service';

// Convenience only: FastAPI must enforce access itself
const allow = (permitted: (u: User, route: ActivatedRouteSnapshot) => boolean, enforceChange = true): CanActivateFn =>
  route => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const check = () => {
      const user = auth.user();
      if (!user) return router.createUrlTree(['/login']);
      if (enforceChange && auth.mustChange()) return router.createUrlTree(['/change-password']);
      return permitted(user, route) ? true : router.createUrlTree(['/login']);
    };
    return auth.user() ? check() : auth.restore().pipe(map(check));
  };

export const stationGuard = allow((u, r) => u.station_codes.includes(r.paramMap.get('code') ?? ''));
export const adminGuard = allow(u => u.role === 'admin');
export const signedInGuard = allow(() => true, false);
