import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { EducationDetailPage } from './education-detail.page';
import { EducationPage } from './education.page';

const routes: Routes = [
  {
    path: '',
    component: EducationPage,
  },
  {
    path: ':id',
    component: EducationDetailPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EducationPageRoutingModule {}
