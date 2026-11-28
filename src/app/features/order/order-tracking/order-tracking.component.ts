import { ActivatedRoute, RouterModule } from '@angular/router';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Order, OrderService } from '../../../core/services/order.service';

import { CommonModule } from '@angular/common';
import { PriceEurPipe } from '../../../shared/pipes/price-eur.pipe';
import { TranslateModule } from '@ngx-translate/core';
import { VariantBadgeComponent } from '../../../shared/components/variant-badge/variant-badge.component';

@Component({
  selector: 'app-order-tracking',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, PriceEurPipe, VariantBadgeComponent],
  templateUrl: './order-tracking.component.html',
})
export class OrderTrackingComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private orderService = inject(OrderService);

  loading = signal(true);
  order = signal<Order | null>(null);
  errorKey = signal<string | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    const query = this.route.snapshot.queryParamMap;
    const expires = query.get('expires');
    const signature = query.get('signature');

    if (!id || !expires || !signature) {
      this.fail('ORDER_TRACKING.ERROR_INVALID_LINK');
      return;
    }

    this.orderService.getGuestOrder(id, expires, signature).subscribe({
      next: (order) => {
        this.order.set(order);
        this.loading.set(false);
      },
      error: (err) => {
        this.fail(
          err?.status === 403
            ? 'ORDER_TRACKING.ERROR_EXPIRED_LINK'
            : 'ORDER_TRACKING.ERROR_LOADING',
        );
      },
    });
  }

  statusLabel(status: string): string {
    return this.orderService.getStatusLabel(status);
  }

  statusColor(status: string): string {
    return this.orderService.getStatusColor(status);
  }

  private fail(key: string): void {
    this.errorKey.set(key);
    this.loading.set(false);
  }
}
