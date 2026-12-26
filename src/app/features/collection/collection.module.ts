import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DataTableComponent } from '../../shared/data-table/data-table.component';
import { CollectionComponent } from './collection.component';

@NgModule({
  declarations: [CollectionComponent],
  imports: [DataTableComponent, RouterModule.forChild([{ path: '', component: CollectionComponent }])],
})
export class CollectionModule {}
