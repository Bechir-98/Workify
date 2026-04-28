import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HiresPage } from './hires.page';

const routes: Routes = [
  {
    path: '',
    component: HiresPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HiresPageRoutingModule {}

