import fs from 'node:fs';

const input = process.argv[2] || 'docs/contraste-catalogo.json';
const output = process.argv[3] || 'docs/catalog-mapping-template.csv';
const report = JSON.parse(fs.readFileSync(input, 'utf8'));

function csv(value) {
  const s = String(value ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const rows = [];
rows.push([
  'web_sku',
  'web_name',
  'web_slug',
  'erp_sku_sugerido',
  'erp_name_sugerido',
  'score',
  'erp_product_id',
  'erp_variant_id',
  'decision',
  'notes',
  'verified_by',
  'verified_at',
]);

for (const s of report.sugerenciasDeMapeo || []) {
  const candidates = s.candidatos?.length ? s.candidatos : [{ sku: '', name: '', score: '' }];
  for (const c of candidates) {
    rows.push([
      s.web.sku,
      s.web.name,
      s.web.slug,
      c.sku,
      c.name,
      c.score,
      '', // confirmar contra ERP
      '', // confirmar contra ERP
      '', // APPROVE / REJECT / CREATE_IN_ERP / HIDE_FROM_WEB
      '',
      '',
      '',
    ]);
  }
}

fs.writeFileSync(output, '\uFEFF' + rows.map((r) => r.map(csv).join(',')).join('\n'), 'utf8');
console.log(`Wrote ${rows.length - 1} rows to ${output}`);
