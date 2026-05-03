import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { AdminReferenceDataService } from './admin-reference-data.service';

describe('AdminReferenceDataService', () => {
  let service: AdminReferenceDataService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AdminReferenceDataService, AuthService],
    });
    service = TestBed.inject(AdminReferenceDataService);
    httpMock = TestBed.inject(HttpTestingController);
    spyOn(TestBed.inject(AuthService), 'getAuthHeaders').and.returnValue({ Authorization: 'Bearer token' });
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('saves categories through admin API', () => {
    service.saveCategory({ id: 'mobile', label: 'Mobile' }).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/admin/reference-data/categories`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ id: 'mobile', label: 'Mobile' });
    req.flush({});
  });

  it('saves tags through admin API', () => {
    service.saveTag({ name: 'Ionic', categories: ['mobile'] }).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/admin/reference-data/tags`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.categories).toEqual(['mobile']);
    req.flush({});
  });
});

