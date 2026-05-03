import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { OffersService } from './offers.service';
import { AuthService } from '../auth/auth.service';
import { API_BASE_URL } from '../../../config/api.config';

describe('OffersService', () => {
  let service: OffersService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [OffersService, AuthService],
    });
    service = TestBed.inject(OffersService);
    httpMock = TestBed.inject(HttpTestingController);
    spyOn(TestBed.inject(AuthService), 'getAuthHeaders').and.returnValue({ Authorization: 'Bearer token' });
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('creates client offers with budget, deadline and tags', () => {
    service.createOffer({
      title: 'Build MVP',
      description: 'Ionic and Flask app',
      budget: 1200,
      deadline: '2026-06-01',
      delivery_days: 21,
      category: 'Mobile',
      tags: ['Ionic', 'Flask'],
    }).subscribe();

    const req = httpMock.expectOne(`${API_BASE_URL}/offers`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.tags).toEqual(['Ionic', 'Flask']);
    expect(req.request.headers.get('Authorization')).toBe('Bearer token');
    req.flush({ offer: {} });
  });

  it('loads current client offers', () => {
    service.getMyOffers().subscribe();

    const req = httpMock.expectOne(`${API_BASE_URL}/offers/mine`);
    expect(req.request.method).toBe('GET');
    req.flush({ offers: [] });
  });
});

