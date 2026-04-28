import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface AdminSummaryResponse {
  users: {
    total: number;
    active: number;
    pending: number;
    blocked: number;
  };
  gigs: {
    total: number;
    pending: number;
    active: number;
    deleted: number;
  };
  products: {
    pending: number;
    approved: number;
    rejected: number;
  };
  verifications: {
    pending: number;
    approved: number;
    rejected: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class AdminSummaryService {
  private readonly url = `${environment.apiUrl}/admin/summary`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  getSummary(): Observable<AdminSummaryResponse> {
    return this.http.get<AdminSummaryResponse>(this.url, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}
