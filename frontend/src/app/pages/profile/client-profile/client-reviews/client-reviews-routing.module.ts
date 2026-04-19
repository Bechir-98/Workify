import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClientReviewsPage } from './client-reviews.page';

const routes: Routes = [
  {
    path: '',
    component: ClientReviewsPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClientReviewsPageRoutingModule {}
