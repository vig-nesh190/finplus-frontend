import { AfterViewInit, Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { initializeApplication } from './shared/workspace';

@Component({
  selector: 'finplus-root',
  standalone: true,
  imports: [RouterOutlet],
  styleUrl: './app.component.css',
  templateUrl: './app.component.html',
})
export class AppComponent implements AfterViewInit {
  private readonly router = inject(Router);

  ngAfterViewInit(): void {
    initializeApplication((path: string, replaceUrl = false) =>
      this.router.navigateByUrl('/' + path, { replaceUrl }),
    );
  }
}
