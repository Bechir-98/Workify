import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule, ToastController } from '@ionic/angular';
import { of } from 'rxjs';
import { AuthService } from '../../../services/api/auth/auth.service';
import { ProposalsService } from '../../../services/api/proposals/proposals.service';
import { ProposalCreatePage } from './proposal-create.page';

describe('ProposalCreatePage', () => {
  let component: ProposalCreatePage;
  let fixture: ComponentFixture<ProposalCreatePage>;
  let proposalsService: jasmine.SpyObj<ProposalsService>;

  beforeEach(async () => {
    proposalsService = jasmine.createSpyObj('ProposalsService', ['createProposal']);
    proposalsService.createProposal.and.returnValue(of({ proposal: {} as any }));

    await TestBed.configureTestingModule({
      imports: [IonicModule.forRoot(), ReactiveFormsModule],
      declarations: [ProposalCreatePage],
      providers: [
        { provide: ProposalsService, useValue: proposalsService },
        { provide: AuthService, useValue: { getStoredUserRole: () => 'freelancer', logout: () => undefined } },
        { provide: Router, useValue: { navigateByUrl: jasmine.createSpy('navigateByUrl') } },
        { provide: ToastController, useValue: { create: () => Promise.resolve({ present: () => Promise.resolve() }) } },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: (key: string) => ({ offerId: 'offer-1', title: 'Build MVP', budget: '500' } as Record<string, string>)[key] || null,
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProposalCreatePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('uses offer query params and does not require target email', () => {
    expect(component.offerId).toBe('offer-1');
    expect(component.form.get('targetEmail')?.valid).toBeTrue();
    expect(component.form.get('title')?.value).toContain('Build MVP');
  });

  it('submits proposal linked to offer', () => {
    component.form.patchValue({
      title: 'Proposal for Build MVP',
      description: 'I can deliver the Ionic and Flask MVP for this offer.',
      budget: 450,
    });

    component.submit();

    expect(proposalsService.createProposal).toHaveBeenCalledWith(jasmine.objectContaining({
      offer_id: 'offer-1',
      budget: 450,
    }));
  });
});

