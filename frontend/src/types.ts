export type Tab = 'dashboard' | 'courses' | 'students' | 'registrations' | 'analytics';

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'student';
}
