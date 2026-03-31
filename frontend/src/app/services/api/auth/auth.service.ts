import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../../../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private url = 'http://127.0.0.1:5000/api/auth';

  constructor(private http: HttpClient) {}

  register(user: User): Observable<any> {
    return this.http.post(`${this.url}/register`, user);
  }

  login(user: User): Observable<any> {
    return this.http.post(`${this.url}/login`, user);
  }

  setToken(token: string): void {
    console.log('🔑 Storing token:', token.substring(0, 20) + '...');
    localStorage.setItem('token', token);
    console.log('✅ Token stored, current token:', this.getToken()?.substring(0, 20) + '...');
  }

  getToken(): string | null {
    const token = localStorage.getItem('token');
    console.log('🔍 Retrieved token:', token ? token.substring(0, 20) + '...' : 'null');
    return token;
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    const loggedIn = !!token;
    console.log('🔐 Is logged in:', loggedIn);
    return loggedIn;
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
  }
}
