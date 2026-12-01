import { environment } from '../environments/environment';

declare global { interface Window { SHOPAI_CONFIG?: { apiBaseUrl?: string }; } }

const runtimeBase = typeof window !== 'undefined' ? window.SHOPAI_CONFIG?.apiBaseUrl : undefined;
export const API_BASE_URL = (runtimeBase || environment.apiBaseUrl).replace(/\/+$/, '');
