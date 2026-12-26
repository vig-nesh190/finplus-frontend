import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DataTableComponent } from '../../shared/data-table/data-table.component';
import { DashboardComponent } from './dashboard.component';

@NgModule({
  declarations: [DashboardComponent],
  imports: [DataTableComponent, RouterModule.forChild([{ path: '', component: DashboardComponent }])],
})
export class DashboardModule {}
