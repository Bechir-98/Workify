import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface AdminGigItem {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  status: 'pending' | 'active' | 'deleted';
  views: number;
  orders: number;
  created_at?: string | null;
  updated_at?: string | null;
  freelancer?: {
    id: string;
    name: string;
    avatar?: string | null;
  } | null;
}

export interface AdminGigSummary {
  total: number;
  pending: number;
  active: number;
  deleted: number;
}

@Injectable({
  providedIn: 'root',
})
export class AdminGigsService {
  private readonly url = `${environment.apiUrl}/admin/gigs-review`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  getGigs(status?: 'pending' | 'active' | 'deleted'): Observable<{ gigs: AdminGigItem[]; summary: AdminGigSummary }> {
    const params = status ? `?status=${encodeURIComponent(status)}` : '';
    return this.http.get<{ gigs: AdminGigItem[]; summary: AdminGigSummary }>(`${this.url}${params}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  reviewGig(gigId: string, status: 'active' | 'deleted'): Observable<any> {
    return this.http.patch(`${this.url}/${gigId}`, {
      status,
    }, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}
