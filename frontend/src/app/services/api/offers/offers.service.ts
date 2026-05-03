import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../config/api.config';
import { AuthService } from '../auth/auth.service';

export interface OfferUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role?: string;
}

export interface OfferItem {
  id: string;
  client_id: string;
  title: string;
  description: string;
  budget: number;
  deadline?: string | null;
  delivery_days?: number;
  category: string;
  tags: string[];
  status: 'open' | 'closed' | 'awarded';
  proposal_count: number;
  created_at?: string | null;
  updated_at?: string | null;
  client?: OfferUser | null;
}

@Injectable({
  providedIn: 'root',
})
export class OffersService {
  private readonly url = `${API_BASE_URL}/offers`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  getOffers(status = 'open'): Observable<{ offers: OfferItem[] }> {
    return this.http.get<{ offers: OfferItem[] }>(`${this.url}?status=${encodeURIComponent(status)}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  getMyOffers(): Observable<{ offers: OfferItem[] }> {
    return this.http.get<{ offers: OfferItem[] }>(`${this.url}/mine`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  createOffer(payload: {
    title: string;
    description: string;
    budget: number;
    deadline?: string | null;
    delivery_days?: number;
    category?: string;
    tags?: string[];
  }): Observable<{ offer: OfferItem }> {
    return this.http.post<{ offer: OfferItem }>(this.url, payload, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  closeOffer(offerId: string): Observable<any> {
    return this.http.delete(`${this.url}/${offerId}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}

