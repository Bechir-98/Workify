import { Injectable } from '@angular/core';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import { API_BASE_URL } from '../../../config/api.config';
import { AuthService } from '../auth/auth.service';

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadResponse {
  message: string;
  url: string;
}

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {
  private uploadProgress$ = new Subject<UploadProgress>();

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) { }

  /**
   * @param file File to upload
   * @returns Observable with upload URL
   */
  uploadProfilePhoto(file: File): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<UploadResponse>(
      `${API_BASE_URL}/upload/photo`,
      formData,
      { headers: this.authService.getAuthHeaders() }
    );
  }

  /**
   * Upload CV/Resume document
   * @param file File to upload
   * @returns Observable with upload URL
   */
  uploadCV(file: File): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<UploadResponse>(
      `${API_BASE_URL}/upload/cv`,
      formData,
      { headers: this.authService.getAuthHeaders() }
    );
  }

  /**
   * Upload portfolio project image
   * @param file File to upload
   * @returns Observable with upload URL
   */
  uploadPortfolioImage(file: File): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<UploadResponse>(
      `${API_BASE_URL}/upload/portfolio-image`,
      formData,
      { headers: this.authService.getAuthHeaders() }
    );
  }

  /**
   * Upload file with progress tracking
   * Send UploadProgress events to uploadProgress$ subject
   */
  uploadWithProgress(file: File, uploadType: 'photo' | 'cv' | 'portfolio'): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const endpoint = {
      'photo': `${API_BASE_URL}/upload/photo`,
      'cv': `${API_BASE_URL}/upload/cv`,
      'portfolio': `${API_BASE_URL}/upload/portfolio-image`
    }[uploadType];

    return this.http.post<UploadResponse>(
      endpoint,
      formData,
      {
        headers: this.authService.getAuthHeaders(),
        reportProgress: true,
        observe: 'events'
      }
    ).pipe(
      map(event => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          const progress: UploadProgress = {
            loaded: event.loaded,
            total: event.total,
            percentage: Math.round((event.loaded / event.total) * 100)
          };
          this.uploadProgress$.next(progress);
        } else if (event.type === HttpEventType.Response) {
          return event.body as UploadResponse;
        }
        return null as any;
      })
    );
  }

  /**
   * Get upload progress observable
   */
  getUploadProgress(): Observable<UploadProgress> {
    return this.uploadProgress$.asObservable();
  }

  /**
   * Validate file before upload (client-side)
   */
  validateFile(file: File, type: 'photo' | 'cv' | 'portfolio'): { valid: boolean; error?: string } {
    const config = {
      photo: { maxSize: 5 * 1024 * 1024, types: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] },
      cv: { maxSize: 10 * 1024 * 1024, types: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'] },
      portfolio: { maxSize: 5 * 1024 * 1024, types: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] }
    };

    const cfg = config[type];

    if (file.size > cfg.maxSize) {
      return {
        valid: false,
        error: `File is too large. Maximum size: ${cfg.maxSize / (1024 * 1024)}MB`
      };
    }

    if (!cfg.types.includes(file.type)) {
      return {
        valid: false,
        error: `Invalid file type. Allowed types: ${cfg.types.join(', ')}`
      };
    }

    return { valid: true };
  }
}
