import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GigResponse } from '../../../models/gig.model';
import { API_BASE_URL } from '../../../config/api.config';

@Injectable({
  providedIn: 'root',
})
export class GigService {
  private apiUrl = `${API_BASE_URL}/gigs`;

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
   * Get all available categories
   */
  getCategories(): Observable<{ categories: string[] }> {
    return this.http.get<{ categories: string[] }>(`${this.apiUrl}/categories`);
  }
}
