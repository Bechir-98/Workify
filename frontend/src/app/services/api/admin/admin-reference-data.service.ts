import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface AdminCategory {
  id: string;
  label: string;
  active?: boolean;
}

export interface AdminTag {
  name: string;
  categories?: string[];
  active?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AdminReferenceDataService {
  private readonly url = `${environment.apiUrl}/admin/reference-data`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  getAll(): Observable<{ categories: AdminCategory[]; tags: AdminTag[] }> {
    return this.http.get<{ categories: AdminCategory[]; tags: AdminTag[] }>(this.url, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  saveCategory(payload: { id: string; label: string }): Observable<any> {
    return this.http.post(`${this.url}/categories`, payload, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  disableCategory(id: string): Observable<any> {
    return this.http.delete(`${this.url}/categories/${encodeURIComponent(id)}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  saveTag(payload: { name: string; categories: string[] }): Observable<any> {
    return this.http.post(`${this.url}/tags`, payload, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  disableTag(name: string): Observable<any> {
    return this.http.delete(`${this.url}/tags/${encodeURIComponent(name)}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}

