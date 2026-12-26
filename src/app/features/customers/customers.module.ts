import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DataTableComponent } from '../../shared/data-table/data-table.component';
import { CustomersComponent } from './customers.component';

@NgModule({
  declarations: [CustomersComponent],
  imports: [DataTableComponent, RouterModule.forChild([{ path: '', component: CustomersComponent }])],
})
export class CustomersModule {}
