import { SymptomCode } from './ticket.model';
import { StopStatus } from './tracking.model';

export interface User { username: string; full_name: string; role: string; station_codes: string[]; }
export interface AuthDto { access_token: string; user: User; must_change_password: boolean; }
export type VisitAction = 'start' | 'complete' | 'skip' | 'requeue';
export interface ReferralOption { code: string; name: string; }
export interface ConsultationRequest { referrals: string[]; return_for_review: boolean; }
export interface StationQueueDto {
  station_code: string;
  station_name: string;
  is_consultation: boolean;
  done_label: string;
  referral_options: ReferralOption[];
  entries: {
    visit_id: string; ticket_number: string; status: StopStatus; queued_at: string; served_by: string | null;
    is_review: boolean; busy_at: string | null; symptom_flags: SymptomCode[];
    source: 'walk_in' | 'doctor_ordered' | null; also_due: string[];
  }[];
}
export interface ActionResultDto { ticket_number: string; closed: boolean; next_stations: string[]; }
export interface QueueEntry {
  id: string; number: string; status: StopStatus; queuedAt: Date; servedBy: string | null;
  isReview: boolean; busyAt: string | null; flags: string;
  source: string; alsoDue: string;
}
export interface StationQueue { name: string; isConsultation: boolean; doneLabel: string; options: ReferralOption[]; entries: QueueEntry[]; }
