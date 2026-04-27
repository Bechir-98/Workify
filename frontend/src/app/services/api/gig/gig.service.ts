import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GigResponse } from '../../../models/gig.model';
import { API_BASE_URL } from '../../../config/api.config';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class GigService {
  private apiUrl = `${API_BASE_URL}/gigs`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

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
   * Get all available categories
   */
  getCategories(): Observable<{ categories: string[] }> {
    return this.http.get<{ categories: string[] }>(`${this.apiUrl}/categories`);
  }

  getGigById(gigId: string): Observable<{ gig: any }> {
    return this.http.get<{ gig: any }>(`${this.apiUrl}/${gigId}`);
  }

  getMyGigs(page: number = 1, perPage: number = 10): Observable<{ gigs: any[]; count: number }> {
    return this.http.get<{ gigs: any[]; count: number }>(
      `${this.apiUrl}/my-gigs?page=${page}&per_page=${perPage}`,
      { headers: this.authService.getAuthHeaders() }
    );
  }

  createGig(payload: Record<string, any>): Observable<any> {
    return this.http.post<any>(this.apiUrl, payload, {
      headers: this.authService.getAuthHeaders()
    });
  }

  updateGig(gigId: string, payload: Record<string, any>): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${gigId}`, payload, {
      headers: this.authService.getAuthHeaders()
    });
  }

  deleteGig(gigId: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${gigId}`, {
      headers: this.authService.getAuthHeaders()
    });
  }
}
