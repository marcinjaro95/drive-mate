import { Component, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { IonButton, IonContent, IonInput } from '@ionic/angular';
import { AuthLayoutComponent } from '../../shared/auth-layout/auth-layout';
import { FieldComponent } from '../../shared/field/field';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-signup',
  imports: [
    ReactiveFormsModule,
    RouterModule,
    IonButton,
    IonContent,
    IonInput,
    AuthLayoutComponent,
    FieldComponent,
  ],
  templateUrl: './signup.html',
  styleUrl: '../auth.scss',
})
export class SignupComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  readonly errorMessage = signal<string | null>(null);
  readonly isSubmitting = signal(false);

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;
    this.errorMessage.set(null);
    this.isSubmitting.set(true);
    const { email, password } = this.form.getRawValue();
    const error = await this.auth.signUp(email, password);
    this.isSubmitting.set(false);
    if (error) {
      this.errorMessage.set(error.message);
    } else {
      await this.router.navigate(['/dashboard']);
    }
  }
}
