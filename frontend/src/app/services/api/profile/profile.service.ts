import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Category, Currency, EducationDegree } from '../../../models/profile.model';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private url = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  // Get all available categories
  getCategories(): Observable<{ categories: Category[] }> {
    return this.http.get<{ categories: Category[] }>(`${this.url}/profile/categories`);
  }

  // Get all available skills
  getSkills(): Observable<{ skills: string[] }> {
    return this.http.get<{ skills: string[] }>(`${this.url}/profile/skills`);
  }

  
  searchSkills(query?: string, category?: string): Observable<{ skills: string[] }> {
    const params: any = {};
    if (query) params.q = query;
    if (category) params.category = category;

    return this.http.get<{ skills: string[] }>(`${this.url}/profile/skills/search`, {
      params,
      headers: this.authService.getAuthHeaders(),
    });
  }

  getEducationDegrees(): Observable<{ degrees: EducationDegree[] }> {
    return this.http.get<{ degrees: EducationDegree[] }>(`${this.url}/profile/education-degrees`);
  }

  getCurrencies(): Observable<{ currencies: Currency[] }> {
    return this.http.get<{ currencies: Currency[] }>(`${this.url}/profile/currencies`);
  }
}
