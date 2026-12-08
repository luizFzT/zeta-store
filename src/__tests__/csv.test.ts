import { describe, expect, it } from 'vitest';
import { getDemoBundle } from '../adapters/demoSeeds';
import {
  exportProductsToCsv,
  parseProductsFromCsv,
  parseStoreBackupJson,
} from '../utils/csv';

describe('csv & backup utilities', () => {
  const bundle = getDemoBundle('general');

  it('exports products to CSV and parses them back preserving fields and categories', () => {
    const csv = exportProductsToCsv(bundle.products, bundle.categories);
    const parsed = parseProductsFromCsv(csv, bundle.categories);

    expect(parsed.length).toBe(bundle.products.length);
    expect(parsed[0].name).toBe(bundle.products[0].name);
    expect(parsed[0].categoryId).toBe(bundle.products[0].categoryId);
    expect(parsed[0].price).toBe(bundle.products[0].price);
  });

  it('supports semicolon-delimited CSV with quoted commas', () => {
    const csv = `name;category;price;shortDescription\n"Caneca, edição especial";Cozinha & Café;89,50;"Feita à mão; 300ml"`;
    const parsed = parseProductsFromCsv(csv, bundle.categories);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].name).toBe('Caneca, edição especial');
    expect(parsed[0].price).toBe(89.5);
    expect(parsed[0].categoryId).toBe('cat-g-3');
  });

  it('validates v2 backup JSON payload with Zod', () => {
    const json = JSON.stringify({
      version: 2,
      exportedAt: new Date().toISOString(),
      settings: bundle.settings,
      categories: bundle.categories,
      products: bundle.products,
      coupons: bundle.coupons,
    });

    const parsed = parseStoreBackupJson(json);
    expect(parsed.version).toBe(2);
    expect(parsed.products).toHaveLength(bundle.products.length);

    expect(() => parseStoreBackupJson('{"version": 1}')).toThrow();
  });
});
