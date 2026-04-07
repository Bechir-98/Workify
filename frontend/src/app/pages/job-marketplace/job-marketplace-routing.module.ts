import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { JobMarketplacePage } from './job-marketplace.page';

const routes: Routes = [
  {
    path: '',
    component: JobMarketplacePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class JobMarketplacePageRoutingModule {}
