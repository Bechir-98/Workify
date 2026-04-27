import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { ProposalReviewPage } from './proposal-review.page';

const routes: Routes = [
  {
    path: '',
    component: ProposalReviewPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProposalReviewPageRoutingModule {}

