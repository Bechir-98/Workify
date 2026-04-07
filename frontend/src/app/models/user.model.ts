export interface User {
  id?: string;
  email: string;
  password:string;
  first_name?: string;
  last_name?: string;
  role?: string;
  status?: string;
  profile?: {
    bio?: string;
    skills?: string[];
    cv_url?: string;
    portfolio?: any[];
    education?: any[];
    title?: string;
    location?: any;
    hourly_rate?: number;
    availability?: string;
    category?: string;
    avatar?: string;
    currency?: string;
    min_budget?: number;
  };
}
