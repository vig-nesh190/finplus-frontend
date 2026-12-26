import { AfterViewInit, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { initializeShell } from '../shared/workspace';

@Component({
  selector: 'finplus-shell',
  standalone: true,
  imports: [RouterOutlet],
  styleUrl: './shell.component.css',
  templateUrl: './shell.component.html',
  preserveWhitespaces: true,
})
export class ShellComponent implements AfterViewInit {
  ngAfterViewInit(): void {
    initializeShell();
  }
}
