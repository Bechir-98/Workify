import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface HireUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role?: string;
  status?: string;
}

export interface HireMilestone {
  id: string;
  hire_id: string;
  title: string;
  amount: number;
  status: 'pending' | 'submitted' | 'approved' | 'paid' | 'canceled';
  created_at?: string | null;
  updated_at?: string | null;
}

export interface HireItem {
  id: string;
  title: string;
  budget: number;
  status: 'active' | 'completed' | 'canceled';
  client?: HireUser | null;
  freelancer?: HireUser | null;
  proposal_id?: string | null;
  gig_id?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  milestones: HireMilestone[];
  summary: {
    total: number;
    paid: number;
    progress: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class HiresService {
  private readonly url = `${environment.apiUrl}/hires`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  getMyHires(role?: 'client' | 'freelancer'): Observable<{ hires: HireItem[] }> {
    const query = role ? `?role=${encodeURIComponent(role)}` : '';
    return this.http.get<{ hires: HireItem[] }>(`${this.url}/me${query}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  createMilestone(hireId: string, payload: { title: string; amount: number }): Observable<any> {
    return this.http.post(`${this.url}/${hireId}/milestones`, payload, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  updateMilestoneStatus(milestoneId: string, status: HireMilestone['status']): Observable<any> {
    return this.http.patch(`${this.url}/milestones/${milestoneId}/status`, { status }, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}

