import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { JobMarketplacePage } from './job-marketplace.page';
import { JobMarketplacePageModule } from './job-marketplace.module';

describe('JobMarketplacePage', () => {
  let component: JobMarketplacePage;
  let fixture: ComponentFixture<JobMarketplacePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, JobMarketplacePageModule],
    }).compileComponents();

    fixture = TestBed.createComponent(JobMarketplacePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
