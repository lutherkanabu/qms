// Single source of truth for the screening questions
export const SYMPTOMS = [
  { code: 'shortness_of_breath', label: 'Shortness of breath' },
  { code: 'high_fever', label: 'High fever' },
  { code: 'chest_tightness', label: 'Tightness of the chest' },
] as const;
export type SymptomCode = (typeof SYMPTOMS)[number]['code'];
export type SymptomAnswers = Partial<Record<SymptomCode, boolean>>;

// DTOs: the contract FastAPI must follow
export interface DepartmentDto { code: string; name: string; asks_symptoms: boolean; }
export interface CreateTicketRequest {
  phone_number: string;
  department_code: string;
  symptoms: Record<SymptomCode, boolean> | null;
}
export interface TicketDto {
  ticket_number: string;
  tracking_token: string;
  department_code: string;
  created_at: string;
}

// View model
export interface Ticket { number: string; trackingUrl: string; createdAt: Date; }
