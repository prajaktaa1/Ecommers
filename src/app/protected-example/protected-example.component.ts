import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-protected-example',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './protected-example.component.html',
  styleUrl: './protected-example.component.css'
})
export class ProtectedExampleComponent {
  readonly authService = inject(AuthService);
}
