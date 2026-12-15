import { StopStatus } from './tracking.model';

export interface OverviewDto {
  stations: { station_code: string; station_name: string; waiting: number; active: number; oldest_waiting_at: string | null }[];
}
export interface TicketJourneyDto {
  ticket_number: string; phone_number: string; department_code: string; created_at: string; closed: boolean;
  events: { station_name: string; status: StopStatus; at: string; by: string }[];
}
export interface TatDto {
  date: string; closed_tickets: number; avg_total_seconds: number | null;
  stations: { station_code: string; station_name: string; visits: number; avg_wait_seconds: number | null; avg_service_seconds: number | null }[];
}
export interface StaffDto { username: string; role: string; station_codes: string[]; must_change_password: boolean; }
export interface ResetPasswordDto { temporary_password: string; }

// View models
export interface StationLoad { code: string; name: string; waiting: number; active: number; oldestWaitingAt: Date | null; }
export interface TicketJourney {
  number: string; phone: string; department: string; createdAt: Date; closed: boolean;
  events: { station: string; status: string; at: Date; by: string }[];
}
export interface TatReport {
  closedTickets: number; avgTotal: number | null;
  stations: { code: string; name: string; visits: number; avgWait: number | null; avgService: number | null }[];
}
export interface StaffMember { username: string; role: string; stations: string; mustChange: boolean; }
