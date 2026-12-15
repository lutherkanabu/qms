import { User } from '@app/core/models/staff.model';

const user = (username: string, role: string, ...station_codes: string[]): User =>
  ({ username, full_name: username, role, station_codes });
export const USERS: User[] = [
  user('admin', 'admin'),
  user('reception', 'registration', 'REG'), user('labdesk', 'registration', 'LAB_REG', 'LAB'),
  user('raddesk', 'registration', 'RAD_REG', 'RAD'), user('nurse', 'triage', 'TRIAGE'),
  user('doctor1', 'doctor', 'DOCTOR'), user('doctor2', 'doctor', 'DOCTOR'),
  user('specialist', 'doctor', 'SPC_DOCTOR'), user('labtech', 'lab', 'LAB'),
  user('radtech', 'radiology', 'RAD'), user('pharmacist', 'pharmacy', 'PHARM'),
];
export const SESSION = 'mock-session'; // stands in for the refresh cookie
const KEY = 'mock-passwords';
type Credentials = Record<string, { password: string; must_change: boolean }>;
const creds = (): Credentials => JSON.parse(localStorage.getItem(KEY) ?? '{}');

export const passwordOf = (username: string) => creds()[username]?.password ?? 'demo123';
export const mustChange = (username: string) => creds()[username]?.must_change ?? false;
export const setPassword = (username: string, password: string, must_change: boolean) =>
  localStorage.setItem(KEY, JSON.stringify({ ...creds(), [username]: { password, must_change } }));
export const currentUser = () => USERS.find(u => u.username === sessionStorage.getItem(SESSION));
