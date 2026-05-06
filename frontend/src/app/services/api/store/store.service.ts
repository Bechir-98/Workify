import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../config/api.config';
import { AuthService } from '../auth/auth.service';

export interface StoreProductSeller {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
}

export interface StoreProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  version: string;
  license: string;
  status: string;
  downloads: number;
  rating: number;
  review_count: number;
  review_notes?: string | null;
  preview_url?: string | null;
  thumbnail_url?: string | null;
  file_url?: string | null;
  seller?: StoreProductSeller | null;
}

@Injectable({
  providedIn: 'root',
})
export class StoreService {
  private readonly url = `${API_BASE_URL}/home`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  getProducts(): Observable<{ products: StoreProduct[] }> {
    return this.http.get<{ products: StoreProduct[] }>(`${this.url}/products`);
  }

  createProduct(payload: {
    title: string;
    description?: string;
    price: number;
    category?: string;
    version?: string;
    license?: string;
    file_url?: string | null;
    preview_url?: string | null;
    thumbnail_url?: string | null;
  }): Observable<any> {
    return this.http.post(`${this.url}/products`, payload, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  getMyProducts(limit: number = 50): Observable<{ products: StoreProduct[] }> {
    return this.http.get<{ products: StoreProduct[] }>(`${this.url}/products/mine?limit=${limit}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  updateProduct(productId: string, payload: {
    title: string;
    description?: string;
    price: number;
    category?: string;
    version?: string;
    license?: string;
    file_url?: string | null;
    preview_url?: string | null;
    thumbnail_url?: string | null;
  }): Observable<any> {
    return this.http.put(`${this.url}/products/${productId}`, payload, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  buyProduct(productId: string): Observable<any> {
    return this.http.post(
      `${this.url}/products/${productId}/buy`,
      {},
      { headers: this.authService.getAuthHeaders() },
    );
  }

  getMyPurchases(): Observable<{ orders: any[] }> {
    return this.http.get<{ orders: any[] }>(`${this.url}/purchases`, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}
