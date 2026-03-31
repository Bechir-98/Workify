
import { User } from './user.model';

export interface Freelancer extends User {
  role: 'freelancer'; // narrow the role
  profile: {
    firstName?: string;
    lastName?: string;
    bio?: string;
    skills?: string[];
    cvUrl?: string;
    portfolio?: string[];
    education?: any[];
    title?: string;
    location?: string;
    hourly_rate?: number;
    availability?: string;
  };
  gigs?: any[]; // optional, can define a Gig interface later
}
