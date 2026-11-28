import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { OrderTrackingComponent } from './order-tracking.component';
import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { environment } from '../../../../environments/environment';
import { provideHttpClient } from '@angular/common/http';

describe('OrderTrackingComponent', () => {
  let http: HttpTestingController;

  function create(query: Record<string, string>) {
    TestBed.configureTestingModule({
      imports: [OrderTrackingComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'order-1' }),
              queryParamMap: convertToParamMap(query),
            },
          },
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(OrderTrackingComponent);
    fixture.detectChanges();
    return fixture;
  }

  afterEach(() => http.verify());

  it('pide el pedido con la firma del enlace y lo muestra', () => {
    const fixture = create({ expires: '123', signature: 'abc' });

    const req = http.expectOne(
      (r) => r.url === `${environment.API_URL}/guest-orders/order-1`,
    );
    expect(req.request.params.get('expires')).toBe('123');
    expect(req.request.params.get('signature')).toBe('abc');
    req.flush({
      id: 'order-1',
      order_number: 'ABC12345',
      status: 'paid',
      total: 40,
      created_at: '2026-11-28T10:00:00Z',
      items: [{ product_name: 'Figura', quantity: 2, price: 20 }],
      shipping_info: { fullName: 'Invitada', address: 'Calle Mayor 1', province: 'Sevilla' },
      notes: 'Dejar en conserjería',
    });
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Figura');
    expect(text).toContain('Sevilla');
    expect(text).toContain('Dejar en conserjería');
  });

  it('no llama a la API si el enlace no trae firma', () => {
    const fixture = create({});

    http.expectNone(() => true);
    expect(fixture.componentInstance.errorKey()).toBe('ORDER_TRACKING.ERROR_INVALID_LINK');
  });

  it('indica enlace caducado si la firma es rechazada', () => {
    const fixture = create({ expires: '1', signature: 'mal' });

    http
      .expectOne((r) => r.url.endsWith('/guest-orders/order-1'))
      .flush({ message: 'Invalid signature.' }, { status: 403, statusText: 'Forbidden' });

    expect(fixture.componentInstance.errorKey()).toBe('ORDER_TRACKING.ERROR_EXPIRED_LINK');
  });
});
