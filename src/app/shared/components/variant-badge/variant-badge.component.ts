import { Component, Input } from '@angular/core';

import { NgClass } from '@angular/common';
import type { ProductVariant } from '../../../core/models/product.model';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-variant-badge',
  standalone: true,
  imports: [NgClass, TranslateModule],
  template: `
    @if (variant === 'painted' || variant === 'unpainted') {
      <span
        class="inline-block text-xs px-2 py-0.5 rounded-full font-medium align-middle"
        [ngClass]="variant === 'unpainted' ? 'bg-gray-200 text-gray-700' : 'bg-green-100 text-green-700'"
        >{{ (variant === 'unpainted' ? 'PRODUCTS.VARIANT_UNPAINTED' : 'PRODUCTS.VARIANT_PAINTED') | translate }}</span
      >
    }
  `,
})
export class VariantBadgeComponent {
  @Input() variant: ProductVariant | string | null | undefined;
}
