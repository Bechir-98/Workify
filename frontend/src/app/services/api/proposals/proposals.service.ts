import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../config/api.config';
import { AuthService } from '../auth/auth.service';

export interface ProposalUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role?: string;
}

export interface ProposalGig {
  id: string;
  title: string;
}

export interface ProposalOffer {
  id: string;
  title: string;
  budget: number;
}

export interface ProposalItem {
  id: string;
  gig_id?: string | null;
  offer_id?: string | null;
  title: string;
  description?: string;
  budget: number;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  created_at?: string | null;
  updated_at?: string | null;
  client?: ProposalUser | null;
  freelancer?: ProposalUser | null;
  gig?: ProposalGig | null;
  offer?: ProposalOffer | null;
}

@Injectable({
  providedIn: 'root',
})
export class ProposalsService {
  private readonly url = `${API_BASE_URL}/proposals`;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService,
  ) {}

  getMyProposals(role?: string): Observable<{ proposals: ProposalItem[] }> {
    const query = role ? `?role=${encodeURIComponent(role)}` : '';
    return this.http.get<{ proposals: ProposalItem[] }>(`${this.url}/me${query}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  getProposal(proposalId: string): Observable<{ proposal: ProposalItem }> {
    return this.http.get<{ proposal: ProposalItem }>(`${this.url}/${proposalId}`, {
      headers: this.authService.getAuthHeaders(),
    });
  }

  createProposal(payload: {
    title: string;
    description?: string;
    budget: number;
    client_id?: string;
    client_email?: string;
    freelancer_id?: string;
    freelancer_email?: string;
    gig_id?: string;
    offer_id?: string;
  }): Observable<{ proposal: ProposalItem }> {
    return this.http.post<{ proposal: ProposalItem }>(
      this.url,
      payload,
      { headers: this.authService.getAuthHeaders() },
    );
  }

  updateStatus(proposalId: string, status: 'pending' | 'accepted' | 'rejected' | 'withdrawn'): Observable<{ proposal: ProposalItem }> {
    return this.http.patch<{ proposal: ProposalItem }>(
      `${this.url}/${proposalId}/status`,
      { status },
      { headers: this.authService.getAuthHeaders() },
    );
  }

  deleteProposal(proposalId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.url}/${proposalId}`,
      { headers: this.authService.getAuthHeaders() },
    );
  }
}
