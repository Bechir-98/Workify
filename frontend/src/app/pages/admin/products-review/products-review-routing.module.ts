import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminProductsReviewPage } from './products-review.page';

const routes: Routes = [
  {
    path: '',
    component: AdminProductsReviewPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AdminProductsReviewPageRoutingModule {}
