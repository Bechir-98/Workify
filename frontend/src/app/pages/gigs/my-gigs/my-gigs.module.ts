import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';

import { MyGigsPage } from './my-gigs.page';
import { FormsModule } from '@angular/forms';

const routes: Routes = [
  {
    path: '',
    component: MyGigsPage,
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild(routes),
  ],
  declarations: [MyGigsPage],
})
export class MyGigsPageModule {}
