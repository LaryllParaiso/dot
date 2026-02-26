import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CycleDetailPage } from './cycle-detail.page';

const routes: Routes = [
  {
    path: '',
    component: CycleDetailPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CycleDetailPageRoutingModule {}
