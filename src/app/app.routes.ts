import { AdminShippingRatesComponent } from './features/admin-shipping-rates/admin-shipping-rates/admin-shipping-rates.component';
import { CheckoutComponent } from './features/checkout/checkout.component';
import { HomeComponent } from './features/home/home.component';
import { OrderSuccessComponent } from './features/order/order-success/order-success.component';
import { ProductDetailsComponent } from './features/products/product-details/product-details.component';
import { ProfileComponent } from './features/profile/profile.component';
import { Routes } from '@angular/router';
import { TermsConditionsComponent } from './shared/legal/terms-conditions/terms-conditions.component';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
  },

  {
    path: 'products',
    loadComponent: () =>
      import('./features/products/product-list/product-list.component').then(
        (m) => m.ProductListComponent,
      ),
  },

  {
    path: 'product/:id',
    component: ProductDetailsComponent,
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(
        (m) => m.LoginComponent,
      ),
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/signup/signup.component').then(
        (m) => m.SignupComponent,
      ),
  },

  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./features/auth/forget_password/forget-password.component').then(
        (m) => m.ForgotPasswordComponent,
      ),
  },

  {
    path: 'reset-password',
    loadComponent: () =>
      import('./features/auth/reset_password/reset-password.component').then(
        (m) => m.ResetPasswordComponent,
      ),
  },

  {
    path: 'verify-email',
    loadComponent: () =>
      import('./features/auth/verify_email/verify-email.component').then(
        (m) => m.VerifyEmailComponent,
      ),
  },

  {
    path: 'privacy-policy',
    loadComponent: () =>
      import('./shared/legal/privacy-policy/privacy-policy.component').then(
        (m) => m.PrivacyPolicyComponent,
      ),
  },

  {
    path: 'terms-conditions',
    component: TermsConditionsComponent,
  },

  // ======================
  // PERFIL DE USUARIO
  // ======================
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [authGuard],
  },

  // ======================
  // PEDIDOS
  // ======================
  {
    path: 'orders',
    loadComponent: () =>
      import('./features/order/orders-list/orders-list.component').then(
        (m) => m.OrdersListComponent,
      ),
    canActivate: [authGuard],
  },
  {
    path: 'orders/:id',
    loadComponent: () =>
      import('./features/order/order-detail/order-detail.component').then(
        (m) => m.OrderDetailComponent,
      ),
    canActivate: [authGuard],
  },

  {
    path: 'order-success',
    component: OrderSuccessComponent,
  },

  {
    path: 'order-tracking/:id',
    loadComponent: () =>
      import('./features/order/order-tracking/order-tracking.component').then(
        (m) => m.OrderTrackingComponent,
      ),
  },

  {
    path: 'checkout',
    component: CheckoutComponent,
  },

  {
    path: 'cart',
    loadComponent: () =>
      import('./features/cart/cart.component').then((m) => m.CartComponent),
  },

  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/admin-dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'orders/:id',
        loadComponent: () =>
          import('./features/admin-order-detail/admin-order-detail.component').then(
            (m) => m.AdminOrderDetailComponent,
          ),
      },
      {
        path: 'product-add',
        loadComponent: () =>
          import('./features/products/product-add/product-add.component').then(
            (m) => m.ProductAddComponent,
          ),
      },
      {
        path: 'product-edit',
        loadComponent: () =>
          import('./features/products/product-edit/product-edit.component').then(
            (m) => m.ProductEditComponent,
          ),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./features/admin-orders/admin-orders.component').then(
            (m) => m.AdminOrdersComponent,
          ),
      },
      {
        path: 'shipping-rates',
        loadComponent: () =>
          import('./features/admin-shipping-rates/admin-shipping-rates/admin-shipping-rates.component').then(
            (m) => m.AdminShippingRatesComponent,
          ),
      },
      {
        path: 'discounts',
        loadComponent: () =>
          import('./features/admin-discounts/admin-discounts.component').then(
            (m) => m.AdminDiscountsComponent,
          ),
      },
    ],
  },
  {
    path: 'patreon',
    loadComponent: () =>
      import('./features/patreon/patreon.component').then(
        (m) => m.PatreonComponent,
      ),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./shared/components/not-found/not-found.component').then(
        (m) => m.NotFoundComponent,
      ),
  },
];
