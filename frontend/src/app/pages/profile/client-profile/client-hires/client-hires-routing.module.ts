import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClientHiresPage } from './client-hires.page';

const routes: Routes = [
  {
    path: '',
    component: ClientHiresPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClientHiresPageRoutingModule {}
