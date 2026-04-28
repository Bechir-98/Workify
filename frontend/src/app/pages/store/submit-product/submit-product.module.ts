import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SubmitProductPageRoutingModule } from './submit-product-routing.module';
import { SubmitProductPage } from './submit-product.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SubmitProductPageRoutingModule,
  ],
  declarations: [SubmitProductPage],
})
export class SubmitProductPageModule {}

