import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { User } from '../../../models/user.model';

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
    } else {
      console.warn(' No token found in localStorage for auth headers');
    }
    return headers;
  }

  getCurrentUser(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.url}/me`, {
      headers: this.getAuthHeaders(),
    });
  }

  getUsers(): Observable<{ users: User[] }> {
    return this.http.get<{ users: User[] }>(this.url, {
      headers: this.getAuthHeaders(),
    });
  }

  updateProfile(payload: Partial<User> & { profile?: any; }): Observable<any> {
    return this.http.put(`${this.url}/profile`, payload, {
      headers: this.getAuthHeaders(),
    });
  }
}
