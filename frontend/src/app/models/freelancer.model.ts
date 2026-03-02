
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
  };
  gigs?: any[]; // optional, can define a Gig interface later
}
