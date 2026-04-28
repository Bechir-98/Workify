import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface WithdrawalItem {
  id: string;
  amount: number;
  status: 'requested' | 'approved' | 'rejected' | 'paid';
  notes?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  reviewed_at?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class PayoutsService {
  private readonly url = `${environment.apiUrl}/payouts`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  getBalance(): Observable<{ balance: number }> {
    return this.http.get<{ balance: number }>(`${this.url}/balance`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  requestWithdrawal(amount: number): Observable<{ withdrawal: WithdrawalItem }> {
    return this.http.post<{ withdrawal: WithdrawalItem }>(`${this.url}/withdrawals`, { amount }, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  getMyWithdrawals(): Observable<{ withdrawals: WithdrawalItem[] }> {
    return this.http.get<{ withdrawals: WithdrawalItem[] }>(`${this.url}/withdrawals/mine`, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}

