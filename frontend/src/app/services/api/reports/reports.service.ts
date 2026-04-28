import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class ReportsService {
  private readonly url = `${environment.apiUrl}/reports`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  createGigReport(payload: { gigId: string; reason: string; details?: string }): Observable<any> {
    return this.http.post(`${this.url}`, {
      target_type: 'gig',
      target_id: payload.gigId,
      reason: payload.reason,
      details: payload.details || '',
    }, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}

