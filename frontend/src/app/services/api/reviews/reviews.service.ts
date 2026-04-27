import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface ReviewSummary {
  count: number;
  average_rating: number;
  five_star: number;
  four_star: number;
  three_star: number;
  two_star: number;
  one_star: number;
}

export interface ReviewItem {
  id: string;
  rating: number;
  title: string;
  comment: string;
  created_at?: string | null;
  reviewer?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
  } | null;
  reviewee?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    role?: string;
    status?: string;
  } | null;
}

export interface ReviewCreatePayload {
  reviewee_id: string;
  rating: number;
  title?: string;
  comment?: string;
  gig_id?: string;
  proposal_id?: string;
  is_public?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ReviewsService {
  private readonly url = `${environment.apiUrl}/reviews`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  getReviewsForUser(userId: string): Observable<{ reviews: ReviewItem[]; summary: ReviewSummary }> {
    return this.http.get<{ reviews: ReviewItem[]; summary: ReviewSummary }>(`${this.url}/user/${userId}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  createReview(payload: ReviewCreatePayload): Observable<{ review: ReviewItem }> {
    return this.http.post<{ review: ReviewItem }>(this.url, payload, {
      headers: this.authService.getAuthHeaders(),
    });
  }
}
