import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ComponentsComponent } from './components.component';

@NgModule({
  declarations: [ComponentsComponent],
  imports: [RouterModule.forChild([{ path: '', component: ComponentsComponent }])],
})
export class ComponentsModule {}
