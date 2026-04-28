import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminUsersManagePage } from './users-manage.page';

const routes: Routes = [
  {
    path: '',
    component: AdminUsersManagePage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AdminUsersManagePageRoutingModule {}

