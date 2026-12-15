import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ENVIRONMENT } from '@app/core/environment.token';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = inject(ENVIRONMENT).apiBaseUrl;
  get<T>(path: string) { return this.http.get<T>(this.base + path); }
  post<T>(path: string, body: unknown) { return this.http.post<T>(this.base + path, body); }
}
