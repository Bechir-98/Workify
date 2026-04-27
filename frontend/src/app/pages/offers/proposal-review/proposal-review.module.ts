import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { ProposalReviewPageRoutingModule } from './proposal-review-routing.module';
import { ProposalReviewPage } from './proposal-review.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ProposalReviewPageRoutingModule,
  ],
  declarations: [ProposalReviewPage],
})
export class ProposalReviewPageModule {}

