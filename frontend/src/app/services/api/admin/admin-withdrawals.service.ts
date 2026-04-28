import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface AdminWithdrawalItem {
  id: string;
  amount: number;
  status: 'requested' | 'approved' | 'rejected' | 'paid';
  notes?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  reviewed_at?: string | null;
  user?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
  } | null;
}

@Injectable({
  providedIn: 'root',
})
export class AdminWithdrawalsService {
  private readonly url = `${environment.apiUrl}/admin/withdrawals`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  list(status: 'requested' | 'approved' | 'rejected' | 'paid' = 'requested', limit: number = 50): Observable<{ withdrawals: AdminWithdrawalItem[] }> {
    return this.http.get<{ withdrawals: AdminWithdrawalItem[] }>(`${this.url}?status=${encodeURIComponent(status)}&limit=${limit}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  review(withdrawalId: string, payload: { status: 'approved' | 'rejected'; notes?: string }): Observable<any> {
    return this.http.patch(`${this.url}/${withdrawalId}`, payload, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}

