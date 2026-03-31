import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UserProfile {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role?: string;
  status?: string;
  profile?: {
    bio?: string;
    skills?: string[];
    cv_url?: string;
    portfolio?: any[];
    education?: any[];
    title?: string;
    location?: string;
    hourly_rate?: number;
    availability?: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private url = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      console.log('🔐 Sending Authorization header:', `Bearer ${token.substring(0, 20)}...`);
    } else {
      console.warn('⚠️ No token found in localStorage for auth headers');
    }
    return headers;
  }

  getCurrentUser(): Observable<{ user: UserProfile }> {
    console.log('📡 Making request to /api/users/me');
    return this.http.get<{ user: UserProfile }>(`${this.url}/me`, {
      headers: this.getAuthHeaders(),
    });
  }

  updateProfile(payload: Partial<UserProfile> & { profile?: any; }): Observable<any> {
    return this.http.put(`${this.url}/profile`, payload, {
      headers: this.getAuthHeaders(),
    });
  }
}
