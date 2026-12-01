import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AssistantRecommendation } from './ai-style-assistant.models';
import { API_BASE_URL } from '../api-config';

@Injectable({ providedIn: 'root' })
export class AiStyleAssistantService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${API_BASE_URL}/api/ai/recommend`;

  getRecommendations(prompt: string): Observable<AssistantRecommendation> {
    return this.http.post<AssistantRecommendation>(this.apiUrl, { prompt });
  }
}
