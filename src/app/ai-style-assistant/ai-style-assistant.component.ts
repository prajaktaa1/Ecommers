import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ProductCardComponent } from '../product-card/product-card.component';
import { STYLE_FEATURES } from './ai-style-assistant.features';
import { AssistantRecommendation, StyleFeature } from './ai-style-assistant.models';
import { AiStyleAssistantService } from './ai-style-assistant.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-ai-style-assistant',
  standalone: true,
  imports: [NgFor, NgIf, CurrencyPipe, ReactiveFormsModule, ProductCardComponent, RouterLink],
  templateUrl: './ai-style-assistant.component.html',
  styleUrl: './ai-style-assistant.component.css'
})
export class AiStyleAssistantComponent {
  private readonly assistantService = inject(AiStyleAssistantService);

  readonly examplePrompt = 'I need a wedding outfit under ₹5,000';
  readonly features: StyleFeature[] = STYLE_FEATURES;
  readonly assistantForm = new FormGroup({
    prompt: new FormControl(this.examplePrompt, {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10)]
    })
  });

  isLoading = false;
  errorMessage = '';
  assistantResult: AssistantRecommendation | null = null;

  onSubmit(): void {
    if (this.assistantForm.invalid) {
      this.assistantForm.markAllAsTouched();
      return;
    }

    const prompt = this.assistantForm.controls.prompt.getRawValue().trim();
    if (!prompt) {
      this.assistantForm.controls.prompt.setErrors({ required: true });
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.assistantService
      .getRecommendations(prompt)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (result) => {
          this.assistantResult = result;
        },
        error: (error: HttpErrorResponse) => {
          this.assistantResult = null;
          this.errorMessage = typeof error.error?.message === 'string' ? error.error.message : 'Unable to generate suggestions right now. Please try again.';
        }
      });
  }
}
