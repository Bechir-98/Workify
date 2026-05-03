import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface AdminProductSeller {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
}

export interface AdminProductItem {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  version?: string;
  license?: string;
  status: 'pending' | 'approved' | 'rejected';
  preview_url?: string | null;
  file_url?: string | null;
  review_notes?: string | null;
  seller?: AdminProductSeller | null;
}

export interface AdminProductSummary {
  pending: number;
  approved: number;
  rejected: number;
}

@Injectable({
  providedIn: 'root',
})
export class AdminProductsService {
  private readonly url = `${environment.apiUrl}/admin/products-review`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  getPending(): Observable<{ products: AdminProductItem[] }> {
    return this.http.get<{ products: AdminProductItem[] }>(this.url, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  getSummary(): Observable<AdminProductSummary> {
    return this.http.get<AdminProductSummary>(`${this.url}/summary`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  reviewProduct(productId: string, status: 'approved' | 'rejected', notes?: string): Observable<any> {
    return this.http.patch(`${this.url}/${productId}`, {
      status,
      notes,
    }, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}
