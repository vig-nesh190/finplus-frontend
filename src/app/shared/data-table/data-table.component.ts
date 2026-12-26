import { NgTemplateOutlet } from '@angular/common';
import { Component, Input, TemplateRef } from '@angular/core';
import { st } from '../workspace';

@Component({
  selector: 'finplus-data-table',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.css',
})
export class DataTableComponent {
  @Input({ required: true }) tableId!: string;
  @Input({ required: true }) cell!: TemplateRef<{
    $implicit: any;
    column: string;
    text: string | number;
  }>;
  get state() {
    return st(this.tableId);
  }
  get columns() {
    return this.state.cols.filter((c) => !this.state.hide?.includes(c.k));
  }
  get size() {
    return this.state.size ?? 10;
  }
  get from() {
    return this.state.page * this.size;
  }
  get visibleRows() {
    return this.state.rows.slice(this.from, this.from + this.size);
  }
  get pages() {
    return Array.from({ length: Math.ceil(this.state.rows.length / this.size) }, (_, i) => i);
  }
  get grid() {
    return this.state.grid || window.innerWidth < 760;
  }
}
