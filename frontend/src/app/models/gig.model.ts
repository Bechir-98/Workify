export interface GigFreelancer {
  id: string;
  name: string;
  avatar?: string;
}

export interface Gig {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  location: string;
  rating: number;
  delivery: string;
  image?: string;
  freelancer: GigFreelancer;
  tags: string[];
  status: string;
  created_at: string;
  updated_at: string;
  views: number;
  orders: number;
}

export interface GigPagination {
  page: number;
  per_page: number;
  total: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface GigResponse {
  gigs: Gig[];
  pagination: GigPagination;
}
