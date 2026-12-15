import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { CreateTicketRequest, DepartmentDto, Ticket, TicketDto } from '@app/core/models/ticket.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private api = inject(ApiService);
  departments() { return this.api.get<DepartmentDto[]>('/departments'); }
  create(request: CreateTicketRequest) {
    return this.api.post<TicketDto>('/tickets', request).pipe(map((dto): Ticket => ({
      number: dto.ticket_number,
      trackingUrl: `${location.origin}/track/${dto.tracking_token}`,
      createdAt: new Date(dto.created_at),
    })));
  }
}
