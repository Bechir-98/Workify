import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobMarketplacePage } from './job-marketplace.page';

describe('JobMarketplacePage', () => {
  let component: JobMarketplacePage;
  let fixture: ComponentFixture<JobMarketplacePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(JobMarketplacePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
