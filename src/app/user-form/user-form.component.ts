import {
  Component,
  EventEmitter,
  Output,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { User } from '../models/user.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
})
export class UserFormComponent {
  @Output() userAdded = new EventEmitter<Omit<User, 'id' | 'added'>>();
  @Output() cancel    = new EventEmitter<void>();

  submitting = false;

  form: FormGroup = this.fb.group({
    name:  ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    role:  ['', Validators.required],
  });

  constructor(private fb: FormBuilder) {}

  get f(): { [key: string]: AbstractControl } {
    return this.form.controls;
  }

  isInvalid(field: string): boolean {
    const ctrl = this.f[field];
    return !!(ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.cancel.emit();
    }
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.submitting = true;
    
    setTimeout(() => {
      this.userAdded.emit(this.form.value as Omit<User, 'id' | 'added'>);
      this.submitting = false;
      this.form.reset();
    }, 600);
  }
}
