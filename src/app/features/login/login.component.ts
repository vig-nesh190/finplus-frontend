import { AfterViewInit, Component, ElementRef, ViewChild, ViewEncapsulation } from '@angular/core';
import { activateLogin } from '../../shared/workspace';

type LoginStep = 'login' | 'username' | 'otp' | 'password';

@Component({
  encapsulation: ViewEncapsulation.None,
  selector: 'finplus-login',
  styleUrl: './login.component.css',
  templateUrl: './login.component.html',
  preserveWhitespaces: true,
})
export class LoginComponent implements AfterViewInit {
  readonly bars = [
    [404, 700],
    [472, 671],
    [541, 645],
    [610, 617],
    [680, 585],
    [752, 547],
    [824, 501],
  ].map(([x, y]) => ({ x, y, height: 794 - y }));
  readonly demoOtp = '123456';
  step: LoginStep = 'login';
  recoveryError = '';
  recoveryStatus = '';
  private username = '';

  @ViewChild('recoveryField')
  set recoveryField(field: ElementRef<HTMLInputElement> | undefined) {
    field?.nativeElement.focus();
  }

  get recoveryInstructions(): string {
    switch (this.step) {
      case 'username':
        return 'Enter your username to request a verification code.';
      case 'otp':
        return 'Enter the verification code for ' + this.username + '.';
      case 'password':
        return 'Choose and confirm your new password.';
      default:
        return '';
    }
  }

  get recoveryAction(): string {
    switch (this.step) {
      case 'username':
        return 'Send OTP';
      case 'otp':
        return 'Verify OTP';
      case 'password':
        return 'Reset Password';
      default:
        return '';
    }
  }

  startRecovery(): void {
    if (document.getElementById('loginBtn')?.getAttribute('aria-busy') === 'true') return;
    this.recoveryStatus = '';
    this.step = 'username';
  }

  backToLogin(): void {
    this.username = '';
    this.recoveryError = '';
    this.step = 'login';
  }

  submitRecovery(event: SubmitEvent): void {
    event.preventDefault();
    const form = new FormData(event.currentTarget as HTMLFormElement);
    this.recoveryError = '';

    switch (this.step) {
      case 'username': {
        this.username = String(form.get('username') ?? '').trim();
        if (!this.username) {
          this.recoveryError = 'Enter your username.';
          return;
        }
        this.step = 'otp';
        break;
      }
      case 'otp': {
        if (String(form.get('otp') ?? '').trim() !== this.demoOtp) {
          this.recoveryError = 'Enter the correct 6-digit verification code.';
          return;
        }
        this.step = 'password';
        break;
      }
      case 'password': {
        const password = String(form.get('password') ?? '');
        if (password.trim().length < 8) {
          this.recoveryError = 'Use at least 8 characters for your new password.';
          return;
        }
        if (password !== form.get('confirmPassword')) {
          this.recoveryError = 'Passwords do not match.';
          return;
        }
        this.backToLogin();
        this.recoveryStatus = 'Demo reset complete. Account passwords are unchanged.';
        break;
      }
    }
  }

  ngAfterViewInit(): void {
    activateLogin();
  }
}
