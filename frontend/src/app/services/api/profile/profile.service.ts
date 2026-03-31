import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Category {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface Skill {
  name: string;
  category?: string;
}

export interface EducationDegree {
  value: string;
  label: string;
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private url = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  // Get all available categories
  getCategories(): Observable<{ categories: Category[] }> {
    return this.http.get<{ categories: Category[] }>(`${this.url}/profile/categories`);
  }

  // Get all available skills
  getSkills(): Observable<{ skills: string[] }> {
    return this.http.get<{ skills: string[] }>(`${this.url}/profile/skills`);
  }

  // Search skills with optional filters
  searchSkills(query?: string, category?: string): Observable<{ skills: string[] }> {
    const params: any = {};
    if (query) params.q = query;
    if (category) params.category = category;

    return this.http.get<{ skills: string[] }>(`${this.url}/profile/skills/search`, {
      params,
      headers: this.getAuthHeaders(),
    });
  }

  // Get education degree options
  getEducationDegrees(): Observable<{ degrees: EducationDegree[] }> {
    return this.http.get<{ degrees: EducationDegree[] }>(`${this.url}/profile/education-degrees`);
  }

  // Get currency options
  getCurrencies(): Observable<{ currencies: Currency[] }> {
    return this.http.get<{ currencies: Currency[] }>(`${this.url}/profile/currencies`);
  }
}