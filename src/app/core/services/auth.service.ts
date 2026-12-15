import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { AuthDto, User } from '@app/core/models/staff.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private session = signal<AuthDto | null>(null); // memory only
  user = () => this.session()?.user ?? null;
  token = () => this.session()?.access_token ?? null;

  mustChange = () => this.session()?.must_change_password ?? false;

  login(username: string, password: string): Observable<AuthDto> {
    return this.api.post<AuthDto>('/auth/login', { username, password }).pipe(tap(s => this.session.set(s)));
  }
  changePassword(current_password: string, new_password: string) {
    return this.api.post('/auth/change-password', { current_password, new_password })
      .pipe(tap(() => this.session.update(s => s && { ...s, must_change_password: false })));
  }
  homeRoute(): string[] {
    const user = this.user();
    return this.mustChange() ? ['/change-password']
      : user?.role === 'admin' ? ['/admin'] : ['/station', user?.station_codes[0] ?? ''];
  }
  /** Uses the refresh cookie to get a new access token */
  restore(): Observable<boolean> {
    return this.api.post<AuthDto>('/auth/refresh', {}).pipe(
      tap(s => this.session.set(s)), map(() => true),
      catchError(() => { this.clear(); return of(false); }));
  }
  logout() { return this.api.post('/auth/logout', {}).pipe(tap(() => this.clear())); }
  clear() { this.session.set(null); }
}
