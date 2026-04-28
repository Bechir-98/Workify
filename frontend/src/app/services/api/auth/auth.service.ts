import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../../../models/user.model';
import { environment } from '../../../../environments/environment';

export type AccountRole = 'freelancer' | 'client' | 'admin';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private url = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  register(user: User): Observable<any> {
    return this.http.post(`${this.url}/register`, user);
  }

  login(user: User): Observable<any> {
    return this.http.post(`${this.url}/login`, user);
  }

  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    const token = localStorage.getItem('token');
    return token;
  }

  getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  getStoredUserRole(): AccountRole {
    const role = localStorage.getItem('userRole');
    if (role === 'client' || role === 'admin') {
      return role;
    }
    return 'freelancer';
  }

  getProfileRoute(role: string | null | undefined = this.getStoredUserRole()): string {
    if (role === 'admin') {
      return '/admin';
    }

    return role === 'client' ? '/client/profile' : '/profile';
  }

  getPostRegistrationRoute(role: string | null | undefined = this.getStoredUserRole()): string {
    if (role === 'admin') {
      return '/admin';
    }

    return role === 'client' ? '/client/profile' : '/profile-setup';
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    const loggedIn = !!token;
    return loggedIn;
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
  }
}
