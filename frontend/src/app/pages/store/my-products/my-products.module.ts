import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { MyProductsPageRoutingModule } from './my-products-routing.module';
import { MyProductsPage } from './my-products.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    MyProductsPageRoutingModule,
  ],
  declarations: [MyProductsPage],
})
export class MyProductsPageModule {}

