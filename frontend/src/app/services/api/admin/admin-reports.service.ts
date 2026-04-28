import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface AdminReportItem {
  id: string;
  status: 'open' | 'resolved';
  target_type: string;
  target_id: string;
  reason: string;
  details?: string;
  created_at?: string | null;
  resolved_at?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class AdminReportsService {
  private readonly url = `${environment.apiUrl}/admin/reports`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  list(status: 'open' | 'resolved' = 'open', limit: number = 50): Observable<{ reports: AdminReportItem[] }> {
    return this.http.get<{ reports: AdminReportItem[] }>(`${this.url}?status=${encodeURIComponent(status)}&limit=${limit}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  resolve(reportId: string): Observable<any> {
    return this.http.patch(`${this.url}/${reportId}/resolve`, {}, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}

