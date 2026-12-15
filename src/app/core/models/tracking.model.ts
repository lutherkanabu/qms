export type StopStatus = 'blocked' | 'waiting' | 'called' | 'in_service' | 'done' | 'skipped';

// DTO: contract for the tracking stream. A ticket can have several stops at once.
export interface TrackingDto {
  ticket_number: string;
  status: 'open' | 'closed';
  stops: { station_code: string; station_name: string; status: StopStatus; patients_ahead: number | null }[];
  updated_at: string;
}

// View model
export interface Tracking {
  number: string;
  closed: boolean;
  stops: { code: string; name: string; status: StopStatus; ahead: number }[];
  updatedAt: Date;
}
