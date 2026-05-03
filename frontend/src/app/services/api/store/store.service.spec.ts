import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { StoreService } from './store.service';
import { AuthService } from '../auth/auth.service';
import { API_BASE_URL } from '../../../config/api.config';

describe('StoreService', () => {
  let service: StoreService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [StoreService, AuthService],
    });
    service = TestBed.inject(StoreService);
    httpMock = TestBed.inject(HttpTestingController);
    spyOn(TestBed.inject(AuthService), 'getAuthHeaders').and.returnValue({ Authorization: 'Bearer token' });
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('submits product metadata including version and license', () => {
    service.createProduct({
      title: 'Starter Kit',
      price: 29,
      category: 'Code',
      version: '1.2.0',
      license: 'MIT',
    }).subscribe();

    const req = httpMock.expectOne(`${API_BASE_URL}/home/products`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.version).toBe('1.2.0');
    expect(req.request.body.license).toBe('MIT');
    req.flush({ product: {} });
  });
});

