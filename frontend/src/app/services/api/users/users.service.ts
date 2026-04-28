import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { User } from '../../../models/user.model';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private url = `${environment.apiUrl}/users`;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  getCurrentUser(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.url}/me`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  getUsers(): Observable<{ users: User[] }> {
    return this.http.get<{ users: User[] }>(this.url, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  getDirectoryUsers(): Observable<{ users: User[] }> {
    return this.http.get<{ users: User[] }>(`${this.url}/directory`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  updateProfile(payload: Partial<User> & { profile?: any; [key: string]: any }): Observable<any> {
    return this.http.put(`${this.url}/profile`, payload, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}
