import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { VariantBadgeComponent } from './variant-badge.component';

describe('VariantBadgeComponent', () => {
  function render(variant: string | null) {
    TestBed.configureTestingModule({ imports: [VariantBadgeComponent, TranslateModule.forRoot()] });
    const fixture = TestBed.createComponent(VariantBadgeComponent);
    fixture.componentInstance.variant = variant;
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent!.trim();
  }

  it('muestra "pintada a mano" para la variante pintada', () => {
    expect(render('painted')).toBe('PRODUCTS.VARIANT_PAINTED');
  });

  it('muestra "sin pintar" para la variante sin pintar', () => {
    expect(render('unpainted')).toBe('PRODUCTS.VARIANT_UNPAINTED');
  });

  it('no muestra nada si no hay variante conocida', () => {
    expect(render(null)).toBe('');
  });
});
