import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';

import { MyGigsPage } from './my-gigs.page';

const routes: Routes = [
  {
    path: '',
    component: MyGigsPage,
  },
];

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    RouterModule.forChild(routes),
  ],
  declarations: [MyGigsPage],
})
export class MyGigsPageModule {}
