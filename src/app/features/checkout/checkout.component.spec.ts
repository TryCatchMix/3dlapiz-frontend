import { BehaviorSubject, of, throwError } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { CheckoutComponent } from './checkout.component';
import { ShippingService } from '../../core/services/shipping.service';
import { StripeService } from '../../core/services/stripe.service';
import { TranslateModule } from '@ngx-translate/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';

describe('CheckoutComponent (compra como invitado)', () => {
  let fixture: ComponentFixture<CheckoutComponent>;
  let component: CheckoutComponent;
  let stripe: jasmine.SpyObj<StripeService>;
  let router: Router;

  const validGuestData = {
    fullName: 'Invitada Pérez',
    email: 'invitada@example.com',
    address: 'Calle Mayor 1',
    address2: '3º B',
    city: 'Sevilla',
    province: 'Sevilla',
    postalCode: '41001',
    country_code: 'ES',
    phone: '+34 600 111 222',
    notes: '  Dejar en conserjería  ',
    terms_accepted: true,
  };

  beforeEach(async () => {
    stripe = jasmine.createSpyObj<StripeService>('StripeService', [
      'createPaymentSession',
      'redirectToCheckout',
      'saveGuestToken',
      'confirmPayment',
      'clearGuestToken',
    ]);
    stripe.redirectToCheckout.and.resolveTo({});

    await TestBed.configureTestingModule({
      imports: [CheckoutComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: StripeService, useValue: stripe },
        { provide: AuthService, useValue: { isLoggedIn: () => false, currentUser: () => null } },
        { provide: ShippingService, useValue: { calculate: () => of({ price: 4.5 }) } },
        {
          provide: CartService,
          useValue: {
            cartItems$: new BehaviorSubject([
              { id: 'p1', name: 'Figura', price: 20, quantity: 2, image_url: '', stock: 5, variant: 'painted' },
              { id: 'p2', name: 'Manolo', price: 100, quantity: 1, image_url: '', stock: 3, variant: 'unpainted' },
            ]),
            cartTotal: signal(40),
            clearCart: () => {},
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);

    fixture = TestBed.createComponent(CheckoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('no obliga a iniciar sesión y muestra el aviso de invitado', () => {
    expect(router.navigate).not.toHaveBeenCalledWith(['/login'], jasmine.anything());
    expect(component.isGuest).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('CHECKOUT.GUEST_NOTICE');
  });

  it('el resumen del pedido indica la variante de cada figura', () => {
    const lines = [...fixture.nativeElement.querySelectorAll('h4')].map((h: HTMLElement) =>
      h.parentElement!.textContent!.replace(/\s+/g, ' ').trim(),
    );
    expect(lines.find((l) => l.startsWith('Figura'))).toContain('PRODUCTS.VARIANT_PAINTED');
    expect(lines.find((l) => l.startsWith('Manolo'))).toContain('PRODUCTS.VARIANT_UNPAINTED');
  });

  it('exige provincia y aceptar los términos', () => {
    component.shippingForm.setValue({ ...validGuestData, province: '', terms_accepted: false });

    expect(component.shippingForm.get('province')!.hasError('required')).toBeTrue();
    expect(component.shippingForm.get('terms_accepted')!.hasError('required')).toBeTrue();
    expect(component.shippingForm.valid).toBeFalse();

    component.shippingForm.patchValue({ province: 'Sevilla', terms_accepted: true });
    expect(component.shippingForm.valid).toBeTrue();
  });

  it('piso/puerta y notas son opcionales pero con longitud máxima', () => {
    component.shippingForm.setValue({ ...validGuestData, address2: '', notes: '' });
    expect(component.shippingForm.valid).toBeTrue();

    component.shippingForm.patchValue({ notes: 'a'.repeat(501) });
    expect(component.shippingForm.get('notes')!.hasError('maxlength')).toBeTrue();
  });

  it('envía los datos del invitado y guarda su token antes de ir a Stripe', async () => {
    stripe.createPaymentSession.and.returnValue(of({ session_id: 'cs_1', guest_token: 'tok' }));
    component.shippingForm.setValue(validGuestData);

    component.nextStep();
    await fixture.whenStable();

    const payload = stripe.createPaymentSession.calls.mostRecent().args[0];
    expect(payload.terms_accepted).toBeTrue();
    expect(payload.notes).toBe('Dejar en conserjería');
    expect(payload.shipping_info.province).toBe('Sevilla');
    expect(payload.shipping_info.address2).toBe('3º B');
    expect(payload.shipping_info.notes).toBeUndefined();
    expect(payload.shipping_info.terms_accepted).toBeUndefined();
    expect(payload.items).toEqual([
      { product_id: 'p1', quantity: 2, variant: 'painted' },
      { product_id: 'p2', quantity: 1, variant: 'unpainted' },
    ]);
    expect(stripe.saveGuestToken).toHaveBeenCalledWith('cs_1', 'tok');
    expect(stripe.redirectToCheckout).toHaveBeenCalledWith('cs_1');
  });

  it('muestra el error del backend si el pedido es rechazado', () => {
    stripe.createPaymentSession.and.returnValue(
      throwError(() => ({ status: 422, error: { error: 'Stock insuficiente para Figura' } })),
    );
    component.shippingForm.setValue(validGuestData);

    component.nextStep();
    fixture.detectChanges();

    expect(component.isSubmitting).toBeFalse();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      'Stock insuficiente para Figura',
    );
    expect(stripe.redirectToCheckout).not.toHaveBeenCalled();
  });
});
