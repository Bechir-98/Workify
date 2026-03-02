export interface User {
  email: string;
  password: string;
  role: 'freelancer' | 'client';
  status?: 'pending' | 'active' | 'blocked';
}
