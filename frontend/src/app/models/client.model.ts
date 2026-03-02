
import { User } from './user.model';

export interface Client extends User {
  role: 'client'; // narrow the role
  companyName?: string; // optional for clients
  offers?: any[]; // optional, can define an Offer interface later
}
