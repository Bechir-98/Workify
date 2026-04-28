import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HireDetailPage } from './hire-detail.page';

const routes: Routes = [
  {
    path: '',
    component: HireDetailPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HireDetailPageRoutingModule {}

