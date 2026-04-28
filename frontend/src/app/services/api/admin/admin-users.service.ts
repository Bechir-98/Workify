import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface AdminUserItem {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role: 'freelancer' | 'client' | 'admin';
  status: 'pending' | 'active' | 'blocked';
  created_at?: string | null;
  updated_at?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class AdminUsersService {
  private readonly url = `${environment.apiUrl}/admin/users`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  list(q?: string, limit: number = 50): Observable<{ users: AdminUserItem[] }> {
    const params = new URLSearchParams();
    params.set('limit', String(limit));
    if (q) params.set('q', q);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.http.get<{ users: AdminUserItem[] }>(`${this.url}${query}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  update(userId: string, payload: Partial<Pick<AdminUserItem, 'role' | 'status'>> & { notes?: string }): Observable<any> {
    return this.http.patch(`${this.url}/${userId}`, payload, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}

