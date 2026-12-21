export const DAY = 86_400_000
export const milestoneNames = [
  'Application Submitted', 'DISCOM Feasibility Approved', 'Material Dispatched',
  'Installation & DCR Mapped', 'Net Meter Installed', 'Subsidy Disbursed',
] as const
export const photoTypes = ['Roof South View', 'Inverter Wall', 'Meter Box'] as const
export type PhotoType = typeof photoTypes[number]
export type SitePhoto = { type: PhotoType; at: number; gps: string }
export type Survey = { roof: 'RCC Flat' | 'Tin Shed'; area: string; earth: string; cable: string; matches: boolean; completed?: number }
export const emptySurvey: Survey = { roof: 'RCC Flat', area: '', earth: '', cable: '', matches: false }
export const paymentPlan = [
  { label: 'Booking', percent: 20 }, { label: 'Material Dispatch', percent: 50 },
  { label: 'Net Metering', percent: 20 }, { label: 'Commissioning', percent: 10 },
] as const
export const paymentMethods = ['UPI', 'NEFT', 'Bank Loan Tranche'] as const
export type Payment = { milestone: number; paise: number; method: typeof paymentMethods[number]; at: number }
export type Operations = { survey?: Survey; photos?: SitePhoto[]; milestones?: number[]; bom?: string[]; payments?: Payment[]; billingBase?: number }
const stockYear = new Date().getFullYear()
export const inventory = [
  ...Array.from({ length: 24 }, (_, i) => ({
    code: `WAA-540-DCR-${stockYear}-${8841 + i}`, serial: `5400${stockYear}0000${8841 + i}`, kind: 'Panel' as const,
    model: 'Waaree 540Wp DCR', modelId: 'DEMO-ALMM-WAA-540', certificate: 'DEMO-DCR-WAA-0540', kw: 0.54,
  })),
  ...Array.from({ length: 8 }, (_, i) => ({
    code: `SG-ONGRID-${stockYear}-${2301 + i}`, serial: `3100${stockYear}0000${2301 + i}`, kind: 'Inverter' as const,
    model: i < 4 ? 'Sungrow 3kW On-Grid' : 'Sungrow 5kW On-Grid', modelId: '—', certificate: '—', kw: i < 4 ? 3 : 5,
  })),
]
export const longDate = (at: number) => new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(at)
export const timeStamp = (at: number) => new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(at) + ' IST'
export const payMoney = (paise: number) => (paise / 100).toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits: 2 })
export const consumerNumber = (id: string) => `48170${id.replace(/\D/g, '').padStart(6, '0')}`
export const gpsFor = (city: string) => (
  ({ Pune: '18.5204° N, 73.8567° E', Vadodara: '22.3072° N, 73.1812° E', Nashik: '19.9975° N, 73.7898° E', Surat: '21.1702° N, 72.8311° E' } as Record<string, string>)[city.split(',')[0]] ?? '23.0225° N, 72.5714° E'
)
export function billFor(base: number) {
  const goods = Math.round(base * .7)
  const services = base - goods
  const goodsTax = Math.round(goods * .12)
  const servicesTax = Math.round(services * .18)
  const total = base + goodsTax + servicesTax
  const installments = paymentPlan.slice(0, -1).map(row => Math.round(total * row.percent / 100))
  installments.push(total - installments.reduce((sum, value) => sum + value, 0))
  return { goods, services, goodsTax, servicesTax, total, installments }
}
export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url; a.download = name
  document.body.append(a); a.click(); a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
export function downloadPdf(filename: string, title: string, lines: string[]) {
  const clean = (text: string) => text.replace(/₹/g, 'INR ').replace(/°/g, ' deg').replace(/[–—]/g, '-')
    .normalize('NFKD').replace(/[^\x20-\x7e]/g, ' ')
  const escape = (text: string) => text.replace(/[\\()]/g, '\\$&')
  const rows = lines.flatMap(line => clean(line).match(/.{1,83}(?:\s|$)|.{1,83}/g) ?? [''])
  const pages = Array.from({ length: Math.max(1, Math.ceil(rows.length / 41)) }, (_, i) => rows.slice(i * 41, (i + 1) * 41))
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + i * 2} 0 R`).join(' ')}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  pages.forEach((page, i) => {
    const stream = [
      '0.96 0.62 0.04 rg 44 793 507 4 re f',
      '0.06 0.09 0.16 rg BT /F1 11 Tf 44 773 Td (SURYAFLOW ERP  /  SUNRISE SOLAR EPC) Tj',
      `/F1 20 Tf 0 -30 Td (${escape(clean(title))}) Tj`,
      `/F1 11 Tf 0 -24 Td 15 TL ${page.map(row => `(${escape(row)}) Tj T*`).join('\n')} ET`,
      `BT /F1 10 Tf 44 45 Td (DEMO DOCUMENT | Page ${i + 1} of ${pages.length}) Tj ET`,
    ].join('\n')
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`)
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`)
  })
  let pdf = '%PDF-1.4\n'
  const offsets = objects.map((object, i) => {
    const offset = pdf.length
    pdf += `${i + 1} 0 obj\n${object}\nendobj\n`
    return offset
  })
  const xref = pdf.length
  pdf += `xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n${offsets.map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  downloadFile(filename, pdf, 'application/pdf')
}
