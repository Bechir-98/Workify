import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { ProposalCreatePage } from './proposal-create.page';

const routes: Routes = [
  {
    path: '',
    component: ProposalCreatePage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProposalCreatePageRoutingModule {}

