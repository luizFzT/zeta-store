import { z } from 'zod';
import type { Category, Product, StockStatus, StoreBackupPayload } from '../types/store';
import { generateId, slugify } from './slug';

const CSV_HEADERS = [
  'name',
  'sku',
  'brand',
  'category',
  'price',
  'compareAtPrice',
  'costPrice',
  'priceOnRequest',
  'stockStatus',
  'stockQuantity',
  'badges',
  'shortDescription',
  'imageUrl',
  'active',
];

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  if (/[",\n;]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function exportProductsToCsv(products: Product[], categories: Category[]): string {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const rows = [CSV_HEADERS.join(',')];

  for (const p of products) {
    rows.push(
      [
        escapeCsvCell(p.name),
        escapeCsvCell(p.sku),
        escapeCsvCell(p.brand),
        escapeCsvCell(p.categoryId ? catMap.get(p.categoryId) ?? '' : ''),
        escapeCsvCell(p.price),
        escapeCsvCell(p.compareAtPrice ?? ''),
        escapeCsvCell(p.costPrice ?? ''),
        escapeCsvCell(p.priceOnRequest ? 'true' : 'false'),
        escapeCsvCell(p.stockStatus),
        escapeCsvCell(p.stockQuantity ?? ''),
        escapeCsvCell(p.badges.join('|')),
        escapeCsvCell(p.shortDescription),
        escapeCsvCell(p.images[0] ?? ''),
        escapeCsvCell(p.active ? 'true' : 'false'),
      ].join(',')
    );
  }

  return rows.join('\n');
}

function splitCsvLines(csvText: string): string[] {
  const lines: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    if (ch === '"') {
      if (inQuotes && csvText[i + 1] === '"') {
        current += '""';
        i++;
      } else {
        inQuotes = !inQuotes;
        current += ch;
      }
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && csvText[i + 1] === '\n') i++;
      if (current.trim().length > 0) lines.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) lines.push(current);
  return lines;
}

function parseCsvRow(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseNumber(raw: string | undefined): number | null {
  if (!raw || raw.trim() === '') return null;
  const cleaned = raw.trim().replace(/[R$\s]/g, '');
  const normalized =
    cleaned.includes(',') && cleaned.includes('.')
      ? cleaned.replace(/\./g, '').replace(',', '.')
      : cleaned.replace(',', '.');
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

const VALID_STOCK: StockStatus[] = ['in_stock', 'low_stock', 'made_to_order', 'out_of_stock'];

export function parseProductsFromCsv(
  csvText: string,
  categories: Category[]
): Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] {
  const lines = splitCsvLines(csvText);
  if (lines.length < 2) return [];

  const headerLine = lines[0];
  const delimiter = headerLine.split(';').length > headerLine.split(',').length ? ';' : ',';
  const headers = parseCsvRow(headerLine, delimiter).map((h) => h.toLowerCase());

  const catByName = new Map(categories.map((c) => [c.name.toLowerCase(), c.id]));
  const catBySlug = new Map(categories.map((c) => [c.slug.toLowerCase(), c.id]));

  const products: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const row = parseCsvRow(lines[i], delimiter);
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      record[h] = row[idx] ?? '';
    });

    const name = record.name || record.nome;
    if (!name) continue;

    const catRaw = (record.category || record.categoria || '').toLowerCase();
    const categoryId = catByName.get(catRaw) ?? catBySlug.get(catRaw) ?? null;

    const price = parseNumber(record.price || record.preco) ?? 0;
    const compareAtPrice = parseNumber(record.compareatprice || record.preco_antigo);
    const costPrice = parseNumber(record.costprice || record.custo);
    const stockQty = parseNumber(record.stockquantity || record.estoque);
    const rawStock = (record.stockstatus || 'in_stock') as StockStatus;
    const stockStatus = VALID_STOCK.includes(rawStock) ? rawStock : 'in_stock';
    const priceOnRequest = (record.priceonrequest || '').toLowerCase() === 'true';
    const activeRaw = (record.active || 'true').toLowerCase();
    const active = activeRaw !== 'false' && activeRaw !== '0';
    const badges = (record.badges || '')
      .split('|')
      .map((b) => b.trim())
      .filter(Boolean);
    const imageUrl = record.imageurl || record.imagem || '';

    products.push({
      name,
      slug: `${slugify(name)}-${generateId('p').slice(-4)}`,
      sku: record.sku || '',
      brand: record.brand || record.marca || '',
      categoryId,
      shortDescription: record.shortdescription || record.descricao || '',
      description: record.description || record.shortdescription || record.descricao || '',
      price,
      compareAtPrice,
      costPrice,
      priceOnRequest,
      images: imageUrl ? [imageUrl] : [],
      variantGroups: [],
      badges,
      stockStatus,
      trackStock: stockQty !== null,
      stockQuantity: stockQty,
      featured: false,
      active,
    });
  }

  return products;
}

const backupSchema = z.object({
  version: z.literal(2),
  exportedAt: z.string(),
  settings: z.object({
    id: z.string(),
    storeName: z.string(),
  }).passthrough(),
  categories: z.array(z.object({ id: z.string(), name: z.string() }).passthrough()),
  products: z.array(z.object({ id: z.string(), name: z.string() }).passthrough()),
  coupons: z.array(z.object({ id: z.string(), code: z.string() }).passthrough()),
  orders: z.array(z.object({ id: z.string(), orderCode: z.string() }).passthrough()).optional(),
});

export function parseStoreBackupJson(jsonText: string): StoreBackupPayload {
  const parsed = JSON.parse(jsonText);
  return backupSchema.parse(parsed) as unknown as StoreBackupPayload;
}
