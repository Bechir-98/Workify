import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HomeResponse } from '../../../models/home.model';
import { User } from '../../../models/user.model';
import { AuthService } from '../auth/auth.service';
import { UsersService } from '../users/users.service';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class HomeService {
  private url = `${environment.apiUrl}/home`;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private usersService: UsersService,
  ) {}

  getDashboardData(): Observable<HomeResponse> {
    return this.http.get<HomeResponse>(`${this.url}/dashboard`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  getCurrentUser(): Observable<{ user: User }> {
    return this.usersService.getCurrentUser();
  }
}
