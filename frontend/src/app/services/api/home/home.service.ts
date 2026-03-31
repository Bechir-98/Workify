import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Gig {
  id: string;
  title: string;
  freelancerName: string;
  freelancerSeed: string;
  image: string;
  rating: number;
  deliveryDays: number;
  price: number;
  category: string;
}

export interface FreelancerGig {
  id: string;
  title: string;
  image: string;
  status: 'Approved' | 'Pending Review' | 'Inactive';
  orders: number;
  price: number;
}

export interface EarningsData {
  balance: number;
  userName: string;
}

export interface Proposal {
  id: string;
  title: string;
  clientName: string;
  price: number;
  sentDaysAgo: number;
  status: 'Waiting' | 'Accepted' | 'Rejected';
}

export interface UserProfile {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role?: 'freelancer' | 'client';
  status?: string;
}

export interface HomeResponse {
  gigs: Gig[];
  earnings: EarningsData;
  activeGigs: FreelancerGig[];
  recentProposals: Proposal[];
}

@Injectable({
  providedIn: 'root',
})
export class HomeService {
  private url = 'http://127.0.0.1:5000/api/home';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  getDashboardData(): Observable<HomeResponse> {
    return this.http.get<HomeResponse>(`${this.url}/dashboard`, {
      headers: this.getAuthHeaders(),
    });
  }

  getCurrentUser(): Observable<{ user: UserProfile }> {
    return this.http.get<{ user: UserProfile }>('http://127.0.0.1:5000/api/users/me', {
      headers: this.getAuthHeaders(),
    });
  }
}
