import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { PinPageRoutingModule } from './pin-routing.module';
import { PinPage } from './pin.page';

@NgModule({
  imports: [CommonModule, IonicModule, PinPageRoutingModule],
  declarations: [PinPage],
})
export class PinPageModule {}
