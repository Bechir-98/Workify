import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SubmitProductPage } from './submit-product.page';

const routes: Routes = [
  {
    path: '',
    component: SubmitProductPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SubmitProductPageRoutingModule {}

