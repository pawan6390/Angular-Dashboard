export interface User {
  id:    number;
  name:  string;
  email: string;
  role:  'Admin' | 'Editor' | 'Viewer';
  added: string;
}

export type UserRole = 'Admin' | 'Editor' | 'Viewer';
