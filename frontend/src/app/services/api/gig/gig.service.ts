import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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
  freelancer: {
    id: string;
    name: string;
    avatar?: string;
  };
  tags: string[];
  status: string;
  created_at: string;
  updated_at: string;
  views: number;
  orders: number;
}

export interface GigResponse {
  gigs: Gig[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

@Injectable({
  providedIn: 'root',
})
export class GigService {
  private apiUrl = 'http://127.0.0.1:5000/api/gigs';

  constructor(private http: HttpClient) {}

  /**
   * Get all gigs with optional filters and pagination
   */
  getGigs(
    search?: string,
    category?: string,
    minPrice?: number,
    maxPrice?: number,
    location?: string,
    page: number = 1,
    perPage: number = 20
  ): Observable<GigResponse> {
    let url = `${this.apiUrl}?page=${page}&per_page=${perPage}`;

    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }
    if (category && category !== 'All') {
      url += `&category=${encodeURIComponent(category)}`;
    }
    if (minPrice !== undefined && minPrice > 0) {
      url += `&min_price=${minPrice}`;
    }
    if (maxPrice !== undefined && maxPrice > 0) {
      url += `&max_price=${maxPrice}`;
    }
    if (location) {
      url += `&location=${encodeURIComponent(location)}`;
    }

    return this.http.get<GigResponse>(url);
  }

  /**
   * Get a single gig by ID
   */
  getGigById(gigId: string): Observable<{ gig: Gig }> {
    return this.http.get<{ gig: Gig }>(`${this.apiUrl}/${gigId}`);
  }

  /**
   * Get all available categories
   */
  getCategories(): Observable<{ categories: string[] }> {
    return this.http.get<{ categories: string[] }>(`${this.apiUrl}/categories`);
  }

  /**
   * Create a new gig (requires authentication)
   */
  createGig(gigData: Partial<Gig>): Observable<any> {
    return this.http.post(`${this.apiUrl}`, gigData);
  }

  /**
   * Update a gig (requires authentication and ownership)
   */
  updateGig(gigId: string, gigData: Partial<Gig>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${gigId}`, gigData);
  }

  /**
   * Delete a gig (requires authentication and ownership)
   */
  deleteGig(gigId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${gigId}`);
  }

  /**
   * Get user's own gigs (requires authentication)
   */
  getUserGigs(page: number = 1, perPage: number = 10): Observable<any> {
    return this.http.get(`${this.apiUrl}/my-gigs?page=${page}&per_page=${perPage}`);
  }
}