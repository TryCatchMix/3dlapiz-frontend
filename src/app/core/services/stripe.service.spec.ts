import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { StripeService } from './stripe.service';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { provideHttpClient } from '@angular/common/http';

describe('StripeService', () => {
  let service: StripeService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    (window as any).Stripe = () => ({ redirectToCheckout: jasmine.createSpy() });

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(StripeService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('envía el token de invitado guardado para esa sesión al confirmar el pago', () => {
    service.saveGuestToken('cs_1', 'token-secreto');

    service.confirmPayment('cs_1').subscribe();

    const req = http.expectOne(`${environment.API_URL}/stripe/confirm-payment`);
    expect(req.request.body).toEqual({ session_id: 'cs_1', guest_token: 'token-secreto' });
    req.flush({ success: true, order: {} });
  });

  it('no envía token si la sesión no es de un invitado', () => {
    service.saveGuestToken('cs_otro', 'token-secreto');

    service.confirmPayment('cs_1').subscribe();

    const req = http.expectOne(`${environment.API_URL}/stripe/confirm-payment`);
    expect(req.request.body).toEqual({ session_id: 'cs_1' });
    req.flush({ success: true, order: {} });
  });

  it('borra el token tras usarlo', () => {
    service.saveGuestToken('cs_1', 'token-secreto');

    service.clearGuestToken('cs_1');

    expect(service.getGuestToken('cs_1')).toBeNull();
  });
});
