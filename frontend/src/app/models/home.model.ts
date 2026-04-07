export interface HomeGig {
  id: string;
  title: string;
  freelancerName: string;
  freelancerSeed: string;
  image: string;
  rating: number;
  deliveryDays: number;
  price: number;
  category: string;
}

export interface FreelancerGig {
  id: string;
  title: string;
  image: string;
  status: 'Approved' | 'Pending Review' | 'Inactive';
  orders: number;
  price: number;
}

export interface EarningsData {
  balance: number;
  userName: string;
}

export interface Proposal {
  id: string;
  title: string;
  clientName: string;
  price: number;
  sentDaysAgo: number;
  status: 'Waiting' | 'Accepted' | 'Rejected';
}

export interface UserProfileSummary {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role?: 'freelancer' | 'client';
  status?: string;
}

export interface HomeResponse {
  gigs: HomeGig[];
  earnings: EarningsData;
  activeGigs: FreelancerGig[];
  recentProposals: Proposal[];
}
