import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminReportsPage } from './reports.page';

const routes: Routes = [
  {
    path: '',
    component: AdminReportsPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AdminReportsPageRoutingModule {}

