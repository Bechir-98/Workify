import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface AdminVerificationRequest {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  notes?: string | null;
  requested_at?: string | null;
  updated_at?: string | null;
  freelancer: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    full_name: string;
    status: string;
    profile_status?: string;
    profile_review_notes?: string | null;
    title?: string;
    bio?: string;
    skills?: string[];
    location?: any;
    avatar?: string;
  };
}

export interface AdminVerificationSummary {
  pending: number;
  approved: number;
  rejected: number;
}

@Injectable({
  providedIn: 'root',
})
export class AdminVerificationService {
  private readonly url = `${environment.apiUrl}/admin/freelancer-verifications`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  getSummary(): Observable<AdminVerificationSummary> {
    return this.http.get<AdminVerificationSummary>(`${this.url}/summary`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  getRequests(status: 'pending' | 'approved' | 'rejected' = 'pending'): Observable<{ requests: AdminVerificationRequest[] }> {
    return this.http.get<{ requests: AdminVerificationRequest[] }>(`${this.url}?status=${status}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  reviewRequest(requestId: string, status: 'approved' | 'rejected', notes?: string): Observable<any> {
    return this.http.patch(`${this.url}/${requestId}`, {
      status,
      notes,
    }, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}
