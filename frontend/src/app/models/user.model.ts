export interface User {
  id?: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  role?: string;
  admin_code?: string;
  status?: string;
  profile_status?: string;
  profile_review_notes?: string;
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
    company_name?: string;
    industry?: string;
    company_size?: string;
    website_url?: string;
    public_email?: string;
    phone?: string;
  };
}
