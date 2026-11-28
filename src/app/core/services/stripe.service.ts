import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

declare var Stripe: any;

export interface StripeSessionResponse {
  session_id: string;
  guest_token?: string;
  error?: string;
}

export interface PaymentConfirmationResponse {
  success: boolean;
  order: any;
  tracking_url?: string;
  message?: string;
}

const GUEST_TOKEN_PREFIX = 'guest_checkout:';

@Injectable({
  providedIn: 'root',
})
export class StripeService {
  private stripe: any;
  private apiUrl = environment.API_URL;

  constructor(private http: HttpClient) {
    this.stripe = Stripe(environment.stripePublicKey);
  }

  createPaymentSession(orderData: any): Observable<StripeSessionResponse> {
    return this.http.post<StripeSessionResponse>(
      `${this.apiUrl}/stripe/checkout`,
      orderData,
    );
  }

  confirmPayment(sessionId: string): Observable<PaymentConfirmationResponse> {
    const guestToken = this.getGuestToken(sessionId);

    return this.http.post<PaymentConfirmationResponse>(
      `${this.apiUrl}/stripe/confirm-payment`,
      guestToken
        ? { session_id: sessionId, guest_token: guestToken }
        : { session_id: sessionId },
    );
  }

  async redirectToCheckout(sessionId: string): Promise<any> {
    return await this.stripe.redirectToCheckout({
      sessionId: sessionId,
    });
  }

  saveGuestToken(sessionId: string, token: string): void {
    try {
      localStorage.setItem(GUEST_TOKEN_PREFIX + sessionId, token);
    } catch {}
  }

  getGuestToken(sessionId: string): string | null {
    try {
      return localStorage.getItem(GUEST_TOKEN_PREFIX + sessionId);
    } catch {
      return null;
    }
  }

  clearGuestToken(sessionId: string): void {
    try {
      localStorage.removeItem(GUEST_TOKEN_PREFIX + sessionId);
    } catch {}
  }
}
