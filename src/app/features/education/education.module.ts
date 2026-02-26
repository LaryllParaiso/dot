import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { EducationPageRoutingModule } from './education-routing.module';
import { EducationDetailPage } from './education-detail.page';
import { EducationPage } from './education.page';

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, EducationPageRoutingModule],
  declarations: [EducationPage, EducationDetailPage],
})
export class EducationPageModule {}
