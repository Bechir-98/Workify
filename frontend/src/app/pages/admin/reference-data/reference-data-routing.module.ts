import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReferenceDataPage } from './reference-data.page';

const routes: Routes = [
  {
    path: '',
    component: ReferenceDataPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReferenceDataPageRoutingModule {}

