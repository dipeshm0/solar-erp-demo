import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { DAY, billFor, consumerNumber, downloadFile, downloadPdf, emptySurvey, gpsFor, inventory, longDate, milestoneNames, paymentMethods, paymentPlan, payMoney, photoTypes, timeStamp, type Operations, type PhotoType, type SitePhoto } from './operations'

const paths = {
  sun: 'M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  file: 'M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zm0 0v7h7M8 13h8m-8 4h8',
  pin: 'M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  scan: 'M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3m0 8v3a1 1 0 0 1-1 1h-3m-8 0H5a1 1 0 0 1-1-1v-3M8 8v8m4-8v8m4-8v8',
  shield: 'M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Zm-3-10 2 2 4-4',
  ledger: 'M5 3h14v19l-3-2-4 2-4-2-3 2Zm3 5h8m-8 4h8m-8 4h5',
  chevron: 'm9 18 6-6-6-6',
  down: 'm6 9 6 6 6-6',
  building: 'M3 21h18M5 21V7l8-4v18m0-12h6v12M8 9v1m2 3v1m-2 3v1m8-5v1m0 3v1',
  external: 'M13 5h6v6m0-6-9 9m8-1v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  phone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3 17h2',
  monitor: 'M3 4h18v13H3zm9 13v4m-4 0h8',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2Zm2-3v6m10-6v6M3 10h18',
  plus: 'M12 5v14M5 12h14',
  bolt: 'm13 2-9 12h7l-1 8 10-12h-7l1-8Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  rupee: 'M6 4h12M6 8h12M7 4c9 0 9 9 0 9H6l9 8',
  trend: 'm3 17 6-6 4 4 7-8m-5 0h5v5',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5',
  search: 'M17 17l4 4m-2-10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  close: 'm6 6 12 12M18 6 6 18',
  menu: 'M4 6h16M4 12h16M4 18h16',
  check: 'm5 12 4 4L19 6',
  chat: 'M20 11.5a8 8 0 0 1-8 8 8 8 0 0 1-3.3-.7L4 20l1.2-4.4a8 8 0 1 1 14.8-4.1ZM9 12h6',
  upload: 'M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4',
  info: 'M12 11v6m0-10h.01m9 5a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  print: 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zm11-3h1',
} as const
type IconName = keyof typeof paths
function Icon({ name, size = 18, className = '' }: { name: IconName; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}><path d={paths[name]} /></svg>
}

const views = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'leads', label: 'Leads & WhatsApp KYC', icon: 'users' },
  { id: 'quote', label: '60-Sec Quote Builder', icon: 'file' },
  { id: 'survey', label: 'Site Survey & Geo-Photos', icon: 'pin' },
  { id: 'stock', label: 'DCR Stock & Barcode', icon: 'scan' },
  { id: 'discom', label: 'PM Surya Ghar & DISCOM', icon: 'shield' },
  { id: 'billing', label: 'Milestone Ledger & GST', icon: 'ledger' },
] as const
type View = typeof views[number]['id']
const roleViews: Record<string, View[]> = {
  'Admin / Owner': views.map(view => view.id),
  'Sales Executive': ['dashboard', 'leads', 'quote'],
  'Site Engineer': ['dashboard', 'survey', 'stock', 'discom'],
  'Accounts': ['dashboard', 'discom', 'billing'],
}
const stages = [
  { label: 'Lead', count: 24, fill: 'bg-amber-400', text: 'text-amber-900', tone: 'bg-amber-50' },
  { label: 'Survey', count: 10, fill: 'bg-sky-500', text: 'text-sky-800', tone: 'bg-sky-50' },
  { label: 'Feasibility', count: 8, fill: 'bg-indigo-500', text: 'text-indigo-800', tone: 'bg-indigo-50' },
  { label: 'Installation', count: 6, fill: 'bg-violet-500', text: 'text-violet-800', tone: 'bg-violet-50' },
  { label: 'Net Meter', count: 4, fill: 'bg-teal-500', text: 'text-teal-800', tone: 'bg-teal-50' },
  { label: 'Subsidy Released', count: 2, fill: 'bg-emerald-500', text: 'text-emerald-800', tone: 'bg-emerald-50' },
] as const
type Stage = typeof stages[number]['label']
type LeadStatus = 'New Lead' | 'KYC Pending' | 'KYC Verified' | 'Quote Sent'
type Project = { id: string; name: string; city: string; discom: string; capacity: number; stage: Stage; subsidy: number; pending?: boolean; ops?: Operations }
type Lead = Pick<Project, 'id' | 'name' | 'city' | 'discom' | 'capacity'> & { phone: string; bill: number; status: LeadStatus }
type Quote = { customer: string; projectId?: string; capacity: number; panel: number; inverter: number; rate: number; structure: 'Standard GI' | 'Elevated'; special: boolean }
type SavedQuote = { id: string; projectId: string; amount: number; date: number; configuration?: Quote }
type ModalName = 'add' | 'lead' | 'kyc' | 'portal' | 'project' | 'share'

const initialLeads: Lead[] = [
  { id: 'SF-1048', name: 'Rajesh Patel', city: 'Ahmedabad, GJ', discom: 'UGVCL', capacity: 3, phone: '+91 98250 01482', bill: 2450, status: 'New Lead' },
  { id: 'SF-1047', name: 'Priya Deshmukh', city: 'Pune, MH', discom: 'MSEDCL', capacity: 5, phone: '+91 98900 01631', bill: 4120, status: 'KYC Pending' },
  { id: 'SF-1046', name: 'Amit Shah', city: 'Vadodara, GJ', discom: 'MGVCL', capacity: 3, phone: '+91 98240 01624', bill: 2790, status: 'KYC Verified' },
  { id: 'SF-1045', name: 'Neha Kulkarni', city: 'Nashik, MH', discom: 'MSEDCL', capacity: 4, phone: '+91 98810 01390', bill: 3370, status: 'Quote Sent' },
  { id: 'SF-1044', name: 'Mehul Trivedi', city: 'Surat, GJ', discom: 'DGVCL', capacity: 2, phone: '+91 98790 01479', bill: 1820, status: 'New Lead' },
]
const featured: Project[] = [
  { ...initialLeads[0], stage: 'Lead', subsidy: 0 },
  { id: 'SF-1043', name: 'Sneha Joshi', city: 'Pune, MH', discom: 'MSEDCL', capacity: 5, stage: 'Survey', subsidy: 78000 },
  { id: 'SF-1042', name: 'Vikram Mehta', city: 'Vadodara, GJ', discom: 'MGVCL', capacity: 3, stage: 'Feasibility', subsidy: 78000, pending: true },
  { id: 'SF-1041', name: 'Anjali More', city: 'Nashik, MH', discom: 'MSEDCL', capacity: 4, stage: 'Installation', subsidy: 78000 },
  { id: 'SF-1040', name: 'Dhruv Vyas', city: 'Surat, GJ', discom: 'DGVCL', capacity: 3, stage: 'Net Meter', subsidy: 78000 },
  { id: 'SF-1039', name: 'Kavita Pawar', city: 'Pune, MH', discom: 'MSEDCL', capacity: 3, stage: 'Subsidy Released', subsidy: 0 },
  ...initialLeads.slice(1).map((lead): Project => ({ ...lead, stage: 'Lead', subsidy: 0 })),
]
const firstNames = ['Hetal', 'Parth', 'Rohan', 'Smita', 'Nilesh', 'Kiran', 'Asha', 'Deepak', 'Mansi', 'Ishaan', 'Komal', 'Sanjay']
const surnames = ['Patel', 'Chavan', 'Shah', 'Jadhav', 'Dave', 'Bhosale', 'Rana', 'Shinde', 'Desai', 'Patil', 'Bhatt', 'Sawant']
const initialProjects: Project[] = [...featured, ...stages.flatMap(stage =>
  Array.from({ length: stage.count - featured.filter(p => p.stage === stage.label).length }, () => stage.label),
).map((stage, i): Project => {
  const locality = initialLeads[i % initialLeads.length]
  return { id: `SF-${1038 - i}`, name: `${firstNames[i % firstNames.length]} ${surnames[(i + Math.floor(i / firstNames.length) * 3) % surnames.length]}`, city: locality.city, discom: locality.discom, stage, capacity: 3 + i % 3, subsidy: 0, pending: stage === 'Feasibility' }
})]
let allocated = 0
for (const p of initialProjects) {
  if (p.stage !== 'Lead' && p.stage !== 'Subsidy Released') {
    p.subsidy = Math.min(78000, 1840000 - allocated)
    allocated += p.subsidy
  }
  const finished = ({ Lead: 0, Survey: 0, Feasibility: 1, Installation: 3, 'Net Meter': 4, 'Subsidy Released': 6 })[p.stage]
  if (finished) p.ops = { milestones: Array.from({ length: finished }, (_, i) => Date.now() - ((p.id === 'SF-1042' ? 19 : 2 + Number(p.id.slice(-2)) % 21) + (finished - 1 - i) * 4) * DAY) }
}
initialProjects[3].ops = { ...initialProjects[3].ops, bom: [inventory[22].code, inventory[23].code, inventory[31].code], photos: [{ type: 'Roof South View', at: Date.now() - 28 * DAY, gps: gpsFor(initialProjects[3].city) }] }
const panels = [{ name: 'Waaree 540Wp DCR', watts: 540 }, { name: 'Tata Power 550Wp DCR', watts: 550 }, { name: 'Adani 575Wp DCR', watts: 575 }]
const inverters = ['Sungrow 3kW On-Grid', 'Growatt 5kW On-Grid', 'Solis 10kW On-Grid']
const blankQuote: Quote = { customer: '', capacity: 3, panel: 0, inverter: 0, rate: 62000, structure: 'Standard GI', special: false }
const money = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`
const weekStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime() }
const seedQuotes = (): SavedQuote[] => [initialProjects[0], ...initialProjects.slice(5, 18)].map((p, i) => ({ id: `QT-${1001 + i}`, projectId: p.id, amount: 62000 * p.capacity, date: weekStart() + Math.floor(i * (Date.now() - weekStart()) / 14), configuration: { ...blankQuote, customer: p.name, projectId: p.id, capacity: p.capacity } }))
const figure = (q: Quote) => {
  const first = Math.min(q.capacity, 2) * (q.special ? 33000 : 30000)
  const third = Math.max(0, Math.min(q.capacity - 2, 1)) * (q.special ? 19800 : 18000)
  const addon = q.structure === 'Elevated' ? q.capacity * 6000 : 0
  const total = q.capacity * q.rate + addon
  const savings = q.capacity * 120 * 7.5
  const net = total - first - third
  return { first, third, addon, total, subsidy: first + third, net, savings, payback: Math.max(0, net) / (savings * 12) }
}
const card = 'rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_#0f172a06]'
const field = 'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60'
const primary = `${button} bg-amber-400 text-slate-950 hover:bg-amber-300`
const secondary = `${button} border border-slate-200 bg-white text-slate-800 hover:bg-slate-50`
const textLink = 'inline-flex min-h-11 items-center gap-1.5 rounded px-1 text-sm font-bold text-slate-700 hover:text-amber-800'

function Brand({ light = false }: { light?: boolean }) {
  return <div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-400 text-slate-950 shadow-[0_2px_6px_#f59e0b35]"><Icon name="sun" size={23} /></span><div><div className={`whitespace-nowrap font-display text-[19px] leading-tight font-extrabold tracking-tight ${light ? 'text-white' : 'text-slate-950'}`}>SuryaFlow <span className={light ? 'text-amber-400' : 'text-amber-800'}>ERP</span></div><div className={`mt-0.5 text-xs font-semibold ${light ? 'text-slate-300' : 'text-slate-600'}`}>Solar operations suite</div></div></div>
}

function SolarArt() {
  return <svg aria-hidden="true" viewBox="0 0 500 214" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-y-0 right-0 h-full w-[52%] max-md:opacity-35 max-sm:w-full max-sm:opacity-20">
    <defs>
      <radialGradient id="solar-glow"><stop stopColor="#fbbf24" stopOpacity=".22" /><stop offset="1" stopColor="#fbbf24" stopOpacity="0" /></radialGradient>
      <linearGradient id="cells" x2="0" y2="1"><stop stopColor="#36485e" /><stop offset="1" stopColor="#192b42" /></linearGradient>
      <pattern id="hero-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0v25" fill="none" stroke="#8092ae" strokeOpacity=".14" /></pattern>
      <g id="module">
        <path d="M0 0H146L112 70H-34Z" fill="url(#cells)" stroke="#a1aab3" strokeWidth="1.1" />
        <path d="M0 0H146L112 70H-34Z M-8.5 17.5h146M-17 35h146m-154.5 17.5h146M24 0-10 70M48 0 14 70M73 0 39 70M98 0 64 70M122 0 88 70" fill="none" stroke="#d4dee8" strokeOpacity=".44" strokeWidth=".8" />
        <path d="M-34 70v4h146l34-70V0l-34 70z" fill="#ad813a" />
        <path d="M-12 74v13m105-13v13" stroke="#6a7587" strokeWidth="2.5" />
      </g>
    </defs>
    <path fill="url(#hero-grid)" d="M20 0h480v214H20z" />
    <ellipse cx="340" cy="89" rx="152" ry="118" fill="url(#solar-glow)" />
    <circle cx="354" cy="61" r="36" fill="#fbbf24" fillOpacity=".16" stroke="#f8b839" strokeOpacity=".66" />
    <circle cx="354" cy="61" r="46" fill="none" stroke="#f8b839" strokeOpacity=".3" strokeDasharray="2 5" />
    <path d="M130 172h340m-371 17h345M397 51h58m-27 7h49M185 48h59m-39 8h72" stroke="#8e9db5" strokeOpacity=".25" />
    <use href="#module" x="294" y="80" />
    <use href="#module" x="181" y="109" />
    <path d="M122 83h8m-4-4v8m318 79h8m-4-4v8M264 31h6m-3-3v6" stroke="#eab052" strokeOpacity=".7" />
  </svg>
}

function Dialog({ title, close, children, drawer = false, printable = false }: { title: string; close: () => void; children: ReactNode; drawer?: boolean; printable?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const original = document.activeElement
    const el = ref.current
    el?.showModal()
    return () => {
      el?.close()
      if (original instanceof HTMLElement && original.isConnected) original.focus()
    }
  }, [])
  const content = <dialog ref={ref} data-report={printable ? '' : undefined} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); close() }} onClick={event => { if (event.target === event.currentTarget && !drawer) { const r = event.currentTarget.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close() } }} className={`fixed max-h-[100dvh] overflow-y-auto border border-slate-200 bg-white text-slate-900 shadow-2xl backdrop:bg-slate-950/55 ${drawer ? 'inset-y-0 right-0 left-auto m-0 h-dvh w-full max-w-md' : `m-auto w-[calc(100%-2rem)] rounded-2xl ${printable ? 'max-w-3xl print:static print:m-0 print:w-full print:max-w-none print:max-h-none print:overflow-visible print:border-0 print:shadow-none print:backdrop:hidden' : 'max-w-lg'}`}`}>
    <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-5 py-3 print:hidden"><h2 id="dialog-title" className="font-display text-lg font-extrabold">{title}</h2><button autoFocus type="button" aria-label="Close dialog" className={secondary} onClick={close}><Icon name="close" /></button></div>
    <div className="p-5 sm:p-6 print:p-0">{children}</div>
  </dialog>
  return printable ? createPortal(content, document.body) : content
}
function Heading({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="font-display text-[30px] leading-tight font-extrabold tracking-[-0.045em] sm:text-[34px]">{title}</h1><p className="mt-1.5 text-sm text-slate-600">{description}</p></div>{action}</div>
}
function Badge({ children, tone = 'bg-emerald-50 text-emerald-800' }: { children: ReactNode; tone?: string }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-4 font-bold whitespace-nowrap ${tone}`}><span className="size-1.5 rounded-full bg-current" />{children}</span>
}
function StageBadge({ stage }: { stage: Stage }) {
  const s = stages.find(s => s.label === stage)!
  return <Badge tone={`${s.tone} ${s.text}`}>{stage}</Badge>
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid min-w-0 gap-1.5 text-sm font-bold text-slate-800">{label}{children}</label>
}
function Table({ columns, children, min = 'min-w-[690px]' }: { columns: string[]; children: ReactNode; min?: string }) {
  return <div className="overflow-x-auto"><table className={`w-full border-collapse text-left text-sm ${min}`}><thead className="bg-slate-50 text-slate-600"><tr>{columns.map((column, i) => <th key={`${column}-${i}`} scope="col" className="px-4 py-3.5 font-bold first:pl-5 last:pr-5">{column}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{children}</tbody></table></div>
}
const td = 'px-4 py-2 text-slate-700 first:pl-5 last:pr-5'
function Empty({ label, count }: { label: string; count: number }) {
  return <tr><td colSpan={count} className="p-8 text-center text-slate-600">{label}</td></tr>
}

function Dashboard({ projects, quotes, stage, onStage, actions, openProject }: { projects: Project[]; quotes: SavedQuote[]; stage: Stage | null; onStage: (s: Stage | null) => void; actions: ReactNode; openProject: (p: Project) => void }) {
  const [expanded, setExpanded] = useState(false)
  const counts = stages.map(s => projects.filter(p => p.stage === s.label).length)
  const pipeline = projects.reduce((sum, p) => sum + p.subsidy, 0)
  const kpis: { label: string; value: string | number; note: string; icon: IconName; tone: string }[] = [
    { label: 'Active Leads', value: counts[0], note: 'In the sales pipeline', icon: 'users', tone: 'bg-amber-50 text-amber-800' },
    { label: 'Quotes Sent This Week', value: quotes.filter(q => q.date >= weekStart()).length, note: 'Since Monday', icon: 'file', tone: 'bg-sky-50 text-sky-800' },
    { label: 'Pending DISCOM Approvals', value: projects.filter(p => p.pending).length, note: 'Awaiting utility review', icon: 'shield', tone: 'bg-violet-50 text-violet-800' },
    { label: 'Total Subsidy Pipeline', value: `₹${+(pipeline / 100000).toFixed(2)}L`, note: 'PM Surya Ghar · outstanding', icon: 'rupee', tone: 'bg-emerald-50 text-emerald-800' },
  ]
  const filtered = projects.filter(p => stage === null || p.stage === stage)
  return <>
    <Heading title="Operations overview" description="Track your rooftop solar pipeline, from first lead to subsidy release." action={<span className={`${secondary} cursor-default font-semibold`}><Icon name="calendar" size={16} /> {new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date())}</span>} />
    <section className="relative isolate overflow-hidden rounded-xl bg-[#101d32] px-5 py-5.5 text-white sm:px-6.5 lg:px-7.5">
      <SolarArt />
      <div className="relative max-w-fit">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-[.15em] text-amber-300 uppercase"><Icon name="sun" size={15} /> Solar command centre</div>
        <h2 className="font-display text-[25px] leading-tight font-extrabold tracking-tight sm:text-[30px]">Powering a brighter pipeline.</h2>
        <p className="mt-2 text-sm text-slate-300">Manage leads, quotes and on-site operations in one place.</p>
        {actions && <div className="mt-4 flex flex-wrap gap-2.5">{actions}</div>}
      </div>
    </section>
    <section aria-label="Key performance indicators" className="grid grid-cols-1 gap-3 @min-[330px]:grid-cols-2 @min-[920px]:grid-cols-4">
      {kpis.map(kpi => <div key={kpi.label} className={`${card} p-4`}><div className="flex items-center gap-2.5"><span className={`grid size-9 shrink-0 place-items-center rounded-lg ${kpi.tone}`}><Icon name={kpi.icon} size={18} /></span><h2 className="text-sm leading-tight font-bold text-slate-700">{kpi.label}</h2></div><div className="mt-2.5 font-display text-[29px] leading-none font-extrabold tracking-tight">{kpi.value}</div><p className="mt-2.5 text-sm text-slate-600">{kpi.note}</p></div>)}
    </section>
    <section className={`${card} px-5 pt-4 pb-5`} aria-labelledby="funnel-heading">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 id="funnel-heading" className="font-display text-lg font-extrabold tracking-tight">PM Surya Ghar stage funnel</h2><p className="mt-1 text-sm text-slate-600">Select a stage to filter your projects.</p></div><button className={secondary} aria-pressed={stage === null} onClick={() => { onStage(null); setExpanded(false) }}><Icon name="layers" size={16} /> All stages</button></div>
      <div className="mt-4 grid grid-cols-2 gap-2 @min-[530px]:grid-cols-3 @min-[795px]:grid-cols-6">
        {stages.map((s, i) => <button key={s.label} aria-pressed={stage === s.label} onClick={() => { onStage(stage === s.label ? null : s.label); setExpanded(false) }} className={`relative min-w-0 rounded-lg border px-3 py-2.5 text-left hover:border-slate-400 ${stage === s.label ? `border-amber-500 ${s.tone}` : 'border-slate-200 bg-slate-50'}`}><span className="block text-sm font-bold text-slate-700">{s.label}</span><span className="mt-0.5 block font-display text-xl font-extrabold">{counts[i]}</span><span className="mt-2 block h-1.5 rounded-full bg-slate-200"><span className={`block h-full rounded-full ${s.fill}`} style={{ width: `${Math.max(0, counts[i] / Math.max(...counts) * 100)}%` }} /></span></button>)}
      </div>
    </section>
    <section className={`${card} overflow-hidden`} aria-labelledby="projects-heading">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3"><div><h2 id="projects-heading" className="font-display text-lg font-extrabold tracking-tight">{stage ? `${stage} projects` : 'Active projects'}</h2><p className="mt-0.5 text-sm text-slate-600">{filtered.length} rooftop {filtered.length === 1 ? 'project' : 'projects'} in {stage ? 'this stage' : 'your pipeline'}</p></div>{filtered.length > 5 && <button className={secondary} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Show fewer' : 'View all projects'} <Icon name={expanded ? 'down' : 'arrow'} size={16} /></button>}</div>
      <Table columns={['Project / Consumer', 'DISCOM', 'System size', 'Current stage', 'Subsidy balance', 'Details']}>
        {filtered.length === 0 && <Empty label="No projects in this stage." count={6} />}
        {(expanded ? filtered : filtered.slice(0, 5)).map(project => <tr key={project.id} className="hover:bg-slate-50"><td className={td}><span className="block font-bold text-slate-900">{project.name}</span><span className="text-sm text-slate-600">{project.city}</span></td><td className={td}>{project.discom}</td><td className={td}>{project.capacity} kW</td><td className={td}><StageBadge stage={project.stage} /></td><td className={`${td} font-bold`}>{project.subsidy ? money(project.subsidy) : '—'}</td><td className={td}><button className={`${textLink} min-w-11 justify-center`} aria-label={`Open ${project.name} project`} onClick={() => openProject(project)}><Icon name="chevron" size={17} /></button></td></tr>)}
      </Table>
    </section>
  </>
}

const leadTones: Record<LeadStatus, string> = { 'New Lead': 'bg-sky-50 text-sky-800', 'KYC Pending': 'bg-amber-50 text-amber-900', 'KYC Verified': 'bg-emerald-50 text-emerald-800', 'Quote Sent': 'bg-indigo-50 text-indigo-800' }
function Leads({ leads, add, open }: { leads: Lead[]; add: () => void; open: (lead: Lead) => void }) {
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')
  const shown = leads.filter(lead => (status === 'all' || lead.status === status) && `${lead.name} ${lead.phone} ${lead.discom}`.toLowerCase().includes(search.trim().toLowerCase()))
  return <>
    <Heading title="Leads & WhatsApp KYC" description="Capture rooftop enquiries and collect customer documents." action={<button className={primary} onClick={add}><Icon name="plus" /> Add Lead</button>} />
    <section className={`${card} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div><h2 className="font-display text-lg font-extrabold">Residential leads</h2><p className="mt-0.5 text-sm text-slate-600">{shown.length} of {leads.length} leads</p></div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto"><div className="relative flex-1"><Icon name="search" className="pointer-events-none absolute top-3.5 left-3 text-slate-600" size={16} /><input aria-label="Search leads" className={`${field} pl-9 sm:w-60`} placeholder="Search name, phone or DISCOM" value={search} onChange={e => setSearch(e.target.value)} /></div><select aria-label="Filter leads by status" className={`${field} w-auto`} value={status} onChange={e => setStatus(e.target.value)}><option value="all">All statuses</option>{Object.keys(leadTones).map(s => <option key={s}>{s}</option>)}</select></div>
      </div>
      <Table columns={['Consumer Name', 'Phone', 'DISCOM', 'Sanctioned Load', 'Monthly Bill', 'Status']}>
        {!shown.length && <Empty label="No leads match your filters." count={6} />}
        {shown.map(lead => <tr key={lead.id} onClick={() => open(lead)} className="cursor-pointer hover:bg-slate-50"><td className={td}><button onClick={e => { e.stopPropagation(); open(lead) }} className={`${textLink} text-left text-slate-900`}>{lead.name}<Icon name="chevron" size={14} /></button></td><td className={`${td} whitespace-nowrap`}>{lead.phone}</td><td className={td}>{lead.discom}</td><td className={td}>{lead.capacity} kW</td><td className={`${td} font-bold`}>{money(lead.bill)}</td><td className={td}><Badge tone={leadTones[lead.status]}>{lead.status}</Badge></td></tr>)}
      </Table>
    </section>
  </>
}

function AddLead({ submit }: { submit: (lead: Omit<Lead, 'id' | 'status'>) => void }) {
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fields = new FormData(e.currentTarget)
    submit({ name: String(fields.get('name')).trim(), phone: String(fields.get('phone')).trim(), city: String(fields.get('city')).trim(), capacity: Number(fields.get('capacity')), discom: String(fields.get('discom')), bill: Number(fields.get('bill')) })
  }
  return <form onSubmit={save} className="grid gap-4">
    <Field label="Consumer name"><input name="name" required pattern={'.*\\S.*'} className={field} placeholder="e.g. Aditi Patel" /></Field>
    <Field label="Mobile number"><input name="phone" type="tel" required minLength={10} className={field} placeholder="+91 98765 43210" /></Field>
    <Field label="City / State"><input name="city" required className={field} placeholder="e.g. Ahmedabad, GJ" /></Field>
    <Field label="DISCOM"><select name="discom" className={field}>{['UGVCL', 'MSEDCL', 'MGVCL', 'DGVCL', 'PGVCL', 'Torrent Power'].map(d => <option key={d}>{d}</option>)}</select></Field>
    <div className="grid grid-cols-2 gap-3"><Field label="Sanctioned load (kW)"><input type="number" name="capacity" min="0.5" max="100" step=".1" defaultValue="3" required className={field} /></Field><Field label="Monthly bill (₹)"><input type="number" name="bill" min="0" required className={field} placeholder="2,400" /></Field></div>
    <button type="submit" className={primary}><Icon name="plus" /> Add Lead</button>
  </form>
}
function Kyc({ lead, submit }: { lead: Lead; submit: () => void }) {
  const documents = ['Electricity Bill', 'PAN', 'Cancelled Cheque']
  const [files, setFiles] = useState<Record<string, string>>({})
  return <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-slate-50 p-4">
    <div className="mb-3 flex justify-center"><Badge tone="bg-sky-50 text-sky-800">Mobile simulation</Badge></div><Brand />
    <h3 className="mt-5 font-display text-xl font-extrabold">Upload your KYC</h3><p className="mt-1 text-sm text-slate-600">Hi {lead.name}, use sample documents to complete this walkthrough. No files are sent or stored.</p>
    <div className="my-4 space-y-2.5">{documents.map(doc => <div key={doc} className="rounded-lg border border-slate-200 bg-white p-2.5">
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-bold"><input type="checkbox" className="size-5 accent-emerald-600" checked={!!files[doc]} onChange={e => setFiles({ ...files, [doc]: e.target.checked ? 'Sample document' : '' })} /> {doc}</label>
      {files[doc] && <p className="mb-1 truncate text-sm font-medium text-emerald-800">{files[doc]}</p>}
      <label className={`${secondary} relative w-full cursor-pointer focus-within:outline-2 focus-within:outline-offset-2`}><Icon name="upload" size={15} /> Choose file<span className="sr-only"> for {doc}</span><input type="file" accept="image/*,.pdf" className="sr-only" onChange={e => { if (e.target.files?.[0]) setFiles({ ...files, [doc]: e.target.files[0].name }) }} /></label>
    </div>)}</div>
    <button className={`${primary} w-full`} disabled={!documents.every(doc => files[doc])} onClick={submit}><Icon name="check" /> Submit KYC</button>
  </div>
}

function QuoteBuilder({ quote, setQuote, save, linked }: { quote: Quote; setQuote: (q: Quote) => void; save: () => void; linked?: Project }) {
  const calc = figure(quote)
  const panel = panels[quote.panel]
  const rows = [
    [panel.name, `${Math.ceil(quote.capacity * 1000 / panel.watts)} modules`],
    [inverters[quote.inverter], '1 unit'],
    [`${quote.structure} mounting structure`, '1 set'],
    ['DC cabling, earthing & installation', '1 lot'],
  ]
  const change = <K extends keyof Quote,>(key: K, value: Quote[K]) => setQuote({ ...quote, [key]: value })
  return <>
    <div className="print:hidden"><Heading title="60-sec quote builder" description="Build a rooftop proposal with a live PM Surya Ghar subsidy estimate." action={<button className={secondary} onClick={() => window.print()}><Icon name="print" /> Print / Save PDF</button>} /></div>
    <div className="grid items-start gap-4 @min-[800px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] print:block">
      <div className={`${card} p-5 print:hidden`}><h2 className="font-display text-lg font-extrabold">System configuration</h2><p className="mt-1 text-sm text-slate-600">Adjust the inputs to update the proposal instantly.</p>
        <div className="mt-5 grid gap-4">
          <Field label="Customer name"><input className={field} placeholder="Enter customer name" value={quote.customer} onChange={e => setQuote({ ...quote, customer: e.target.value, projectId: undefined })} /></Field>
          {linked && <p className="-mt-2 text-sm text-slate-600">Linked to {linked.id} · {linked.discom} · {linked.city}</p>}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3"><div className="flex items-center justify-between gap-2"><label htmlFor="capacity" className="text-sm font-bold">System capacity</label><span className="flex items-center gap-1 text-sm font-bold"><input aria-label="System capacity in kilowatts" type="number" min="1" max="10" step=".1" className={`${field} w-20`} value={quote.capacity} onChange={e => { const value = e.target.valueAsNumber; if (Number.isFinite(value)) change('capacity', value) }} onBlur={() => change('capacity', Math.round(Math.min(10, Math.max(1, quote.capacity)) * 10) / 10)} /> kW</span></div><input id="capacity" aria-valuetext={`${quote.capacity} kilowatts`} type="range" min="1" max="10" step=".1" value={quote.capacity} onChange={e => change('capacity', Number(e.target.value))} className="h-11 w-full accent-amber-600" /><div className="flex justify-between text-sm text-slate-600"><span>1 kW</span><span>10 kW</span></div></div>
          <Field label="Panel brand & wattage"><select className={field} value={quote.panel} onChange={e => change('panel', Number(e.target.value))}>{panels.map((p, i) => <option key={p.name} value={i}>{p.name}</option>)}</select></Field>
          <Field label="Inverter brand"><select className={field} value={quote.inverter} onChange={e => change('inverter', Number(e.target.value))}>{inverters.map((p, i) => <option key={p} value={i}>{p}</option>)}</select></Field>
          <Field label="Price per kW (₹)"><input type="number" min="0" className={field} value={quote.rate} onChange={e => change('rate', Math.max(0, Number(e.target.value)))} /></Field>
          <Field label="Structure type"><select className={field} value={quote.structure} onChange={e => change('structure', e.target.value as Quote['structure'])}><option>Standard GI</option><option value="Elevated">Elevated (+₹6,000/kW)</option></select></Field>
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 text-sm font-bold">Special Category State<input role="switch" type="checkbox" className="size-5 shrink-0 accent-amber-600" checked={quote.special} onChange={e => change('special', e.target.checked)} /></label>
        </div>
      </div>
      <section className={`${card} overflow-hidden print:border-0 print:shadow-none`} aria-label="Live A4 proposal preview">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5 print:hidden"><span className="inline-flex items-center gap-2 text-sm font-bold"><Icon name="file" size={16} /> A4 Proposal Preview</span><Badge>Live preview</Badge></div>
        <article className="mx-auto aspect-[210/297] w-full max-w-[210mm] border-t-4 border-amber-400 p-4 sm:p-6 print:aspect-auto print:border-amber-400">
          <Brand /><div className="mt-5 text-xs font-bold tracking-widest text-amber-800 uppercase">Residential rooftop solar</div>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight">Solar installation proposal</h2>
          <p className="mt-2 text-sm text-slate-700">Prepared for <strong>{quote.customer.trim() || 'Prospective customer'}</strong> · {quote.capacity} kW</p>
          <h3 className="mt-5 mb-2 text-sm font-extrabold">Bill of materials</h3>
          <table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-2">Component</th><th className="p-2">Qty</th></tr></thead><tbody className="divide-y divide-slate-100">{rows.map(([label, quantity]) => <tr key={label}><td className="p-2">{label}</td><td className="p-2">{quantity}</td></tr>)}</tbody></table>
          <dl className="mt-4 grid gap-2 text-sm">
            {[['System cost', quote.capacity * quote.rate], ['Structure add-on', calc.addon], ['Total installed cost', calc.total], ['Subsidy · first 2 kW', calc.first], ['Subsidy · third kW', calc.third], ['Estimated central subsidy', calc.subsidy]].map(([label, amount]) => <div key={label} className="flex justify-between gap-2"><dt>{label}</dt><dd className="font-bold">{money(Number(amount))}</dd></div>)}
          </dl>
          <div className="mt-4 rounded-lg bg-amber-50 p-3"><p className="text-sm font-bold text-amber-950">Net effective customer cost</p><p className="mt-0.5 font-display text-2xl font-extrabold">{money(calc.net)}</p></div>
          <div className="mt-3 grid grid-cols-2 gap-2"><div className="rounded-lg bg-emerald-50 p-3 text-emerald-950"><p className="text-sm">Monthly savings</p><p className="font-display text-base font-extrabold">{money(calc.savings)}</p></div><div className="rounded-lg bg-slate-50 p-3"><p className="text-sm">Est. payback</p><p className="font-display text-base font-extrabold">{calc.payback.toFixed(1)} years</p></div></div>
          <p className="mt-4 text-sm leading-snug text-slate-600">Estimates use 120 units/kW per month at ₹7.50 per unit. Subsidy is subject to eligibility and DISCOM approval.</p>
          <button className={`${primary} mt-4 w-full print:hidden`} disabled={!quote.customer.trim() || quote.capacity < 1 || quote.capacity > 10 || quote.rate <= 0} onClick={save}><Icon name="chat" /> Save &amp; Share via WhatsApp</button>
        </article>
      </section>
    </div>
  </>
}

const h2 = 'font-display text-lg font-extrabold tracking-tight'
const muted = 'text-sm text-slate-600'
const warn = 'bg-amber-50 text-amber-900'
const neutral = 'bg-slate-100 text-slate-700'
const bomFor = (p: Project) => inventory.filter(item => p.ops?.bom?.includes(item.code))
function ProjectSelect({ projects, id, change }: { projects: Project[]; id: string; change: (id: string) => void }) {
  return <Field label="Select project"><select className={field} value={id} onChange={e => change(e.target.value)}>{projects.map(p => <option key={p.id} value={p.id}>{p.name} · {p.id}</option>)}</select></Field>
}
function PhotoTile({ photo }: { photo: SitePhoto }) {
  return <figure className="overflow-hidden rounded-lg border border-slate-200 bg-white break-inside-avoid">
    <svg viewBox="0 0 220 102" role="img" aria-label={`Sample illustration: ${photo.type}`} className="h-24 w-full bg-slate-100" preserveAspectRatio="xMidYMid slice">
      <path d="M0 72 70 43l150 21v38H0z" fill="#cbd5e1" /><circle cx="180" cy="18" r="10" fill="#fbbf24" />
      {photo.type === 'Roof South View' ? <><path d="m18 77 58-41 117 23-54 39z" fill="#dde5ee" /><path d="m43 71 37-27 81 16-36 27z" fill="#1e3a5f" stroke="#647d99" /><path d="m56 62 81 16m-68-25 80 16m-79 7 36-27m-9 33 36-28" stroke="#a6bcd2" /></> : <><path d="M39 13h125v80H39z" fill="#e2e8f0" /><path d="M72 26h62v46H72z" fill="#334155" /><path d="M80 34h46v18H80z" fill={photo.type === 'Meter Box' ? '#fbbf24' : '#ecfdf5'} /><path d="M84 72v16h68m-55-16v9h55" fill="none" stroke="#475569" strokeWidth="3" /></>}
    </svg><figcaption className="grid gap-1 p-3 text-sm"><strong>{photo.type}</strong><span className="font-bold text-emerald-800">4.8 MB raw → 185 KB compressed WebP</span><span className={muted}>GPS: {photo.gps}</span><span className={muted}>Timestamped · {timeStamp(photo.at)}</span></figcaption>
  </figure>
}
type OpsProps = { p: Project; update: (changes: Partial<Operations>, project?: Partial<Project>) => void; notify: (message: string) => void }
function SurveyWorkspace({ p, update, notify }: OpsProps) {
  const [picker, setPicker] = useState(false)
  const survey = p.ops?.survey ?? emptySurvey
  const photos = p.ops?.photos ?? []
  const change = (data: Partial<typeof survey>) => update({ survey: { ...survey, ...data } })
  function attach(type: PhotoType) {
    update({ photos: [...photos.filter(photo => photo.type !== type), { type, gps: gpsFor(p.city), at: Date.now() }] })
    setPicker(false); notify(`${type} added with simulated compression metadata.`)
  }
  return <div className="grid items-start gap-4 @min-[810px]:grid-cols-2">
    <form className={`${card} grid gap-4 p-5`} onSubmit={e => { e.preventDefault(); if (!survey.earth.trim()) return; const advance = p.stage === 'Lead' || p.stage === 'Survey'; update({ survey: { ...survey, completed: Date.now() } }, advance ? { stage: 'Feasibility' } : undefined); notify(advance ? 'Survey completed. Project advanced to Feasibility.' : 'Survey checklist saved.') }}>
      <div><h2 className={h2}>Site survey checklist</h2><p className={`mt-1 ${muted}`}>{survey.completed ? `Last completed ${longDate(survey.completed)}` : 'Record measurements and electrical requirements.'}</p></div>
      <Field label="Roof type"><select className={field} value={survey.roof} onChange={e => change({ roof: e.target.value as typeof survey.roof })}><option>RCC Flat</option><option>Tin Shed</option></select></Field>
      <Field label="Shadow-free area (sq.ft)"><input className={field} type="number" min="1" required placeholder="e.g. 360" value={survey.area} onChange={e => change({ area: e.target.value })} /></Field>
      <Field label="Earthing pit location"><input className={field} required pattern={'.*\\S.*'} placeholder="e.g. Ground floor near south wall" value={survey.earth} onChange={e => change({ earth: e.target.value })} /></Field>
      <Field label="AC/DC cable run (metres)"><input className={field} type="number" min="1" step=".1" required placeholder="e.g. 24" value={survey.cable} onChange={e => change({ cable: e.target.value })} /></Field>
      <label className="flex min-h-11 items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 text-sm font-bold">Sanctioned load match<input type="checkbox" role="switch" className="size-5 accent-emerald-600" checked={survey.matches} onChange={e => change({ matches: e.target.checked })} /></label>
      <button className={`${primary} justify-self-start`}><Icon name="check" />{survey.completed ? 'Save survey updates' : 'Complete Survey'}</button>
    </form>
    <section className={`${card} grid gap-3 p-5`}><div><h2 className={h2}>Geo-tagged site photos</h2><p className={`mt-1 ${muted}`}>Compression, imagery, and coordinates are simulated. Nothing is uploaded.</p></div>
      <button className="grid min-h-32 justify-items-center gap-2 rounded-xl border border-dashed border-amber-500 bg-amber-50 p-4 text-center text-sm font-bold text-amber-950 hover:bg-amber-100" onClick={() => setPicker(true)}><Icon name="upload" size={22} />Upload &amp; Auto-Compress Site Photo<span className={muted}>Select a sample site view</span></button>
      {photos.map(photo => <PhotoTile key={photo.type} photo={photo} />)}
    </section>
    {picker && <Dialog title="Choose a sample site photo" close={() => setPicker(false)}><div className="grid gap-2">{photoTypes.map(type => <button className={`${secondary} justify-between`} key={type} onClick={() => attach(type)}>{type}<Icon name="plus" size={16} /></button>)}</div></Dialog>}
  </div>
}
function StatCards({ items }: { items: [string, string | number, IconName][] }) {
  return <div className="grid gap-3 @min-[580px]:grid-cols-3">{items.map(([title, value, icon]) => <div className={`${card} p-4`} key={title}><p className="flex items-center gap-2 text-sm font-bold text-slate-700"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-800"><Icon name={icon} /></span>{title}</p><p className="mt-2 font-display text-2xl font-extrabold">{value}</p></div>)}</div>
}
function ReportHeader({ title, p }: { title: string; p: Project }) {
  return <header className="mb-4 space-y-2 border-t-4 border-amber-400 pt-4"><Brand /><h2 className={`${h2} pt-1`}>{title}</h2><p className={muted}>{p.name} · {p.id} · {p.city}<br />{p.discom} · Consumer no. {consumerNumber(p.id)} (demo) · {p.capacity} kW</p></header>
}
function Scanner({ p, projects, update, notify }: OpsProps & { projects: Project[] }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(false)
  const assigned = new Set(projects.flatMap(proj => proj.ops?.bom ?? []))
  const free = inventory.filter(item => !assigned.has(item.code))
  const bom = bomFor(p)
  const modules = bom.filter(item => item.kind === 'Panel')
  function scan(value: string) {
    const input = value.trim().toUpperCase()
    const item = inventory.find(item => item.code === input || item.serial === input)
    if (!item || assigned.has(item.code)) { setError(!item ? 'Barcode not found in the demo inventory.' : 'This serial is already assigned to a project.'); return }
    update({ bom: [...(p.ops?.bom ?? []), item.code] })
    setCode(''); setError(''); notify(`${item.kind} ${item.serial} mapped to ${p.id}.`)
  }
  const declaration = [`Consumer: ${p.name} | Consumer number: ${consumerNumber(p.id)}`, `Project: ${p.id} | DISCOM: ${p.discom} | ${p.capacity} kW`, '', 'Illustrative declaration: the modules below are mapped to the rooftop project.', ...modules.map(item => `${item.serial} | ${item.modelId} | ${item.certificate}`), '', 'Authorised signatory: __________________', 'Demo only. Not an official or signed MNRE undertaking.']
  return <>
    <StatCards items={[[ 'DCR Panels in Stock', free.filter(i => i.kind === 'Panel').length, 'layers'], ['Inverters in Stock', free.filter(i => i.kind === 'Inverter').length, 'bolt'], ['Assigned to Projects', assigned.size, 'check']]} />
    <section className={`${card} grid items-start gap-4 p-5 @min-[700px]:grid-cols-[1fr_1.3fr]`}>
      <div aria-hidden="true" className="relative grid min-h-40 place-items-center overflow-hidden rounded-xl bg-[#0f172a] text-amber-300"><Icon name="scan" size={100} /><span className="absolute inset-x-[15%] top-1/2 h-px bg-amber-300" /><span className="absolute bottom-2 left-3 text-xs font-bold tracking-widest text-white uppercase">Camera simulation</span></div>
      <div><h2 className={h2}>Simulate phone barcode scan</h2><p className={`mt-1 ${muted}`}>Add a demo module or inverter to this project’s bill of materials.</p><form className="mt-3 flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); scan(code) }}><input aria-label="Barcode or 16-digit serial" required className={`${field} flex-1 basis-48`} value={code} onChange={e => setCode(e.target.value)} placeholder={inventory[0].code} /><button className={secondary}>Add barcode</button></form>
        <div className="mt-2 flex flex-wrap gap-2">{(['Panel', 'Inverter'] as const).map(kind => { const item = free.find(item => item.kind === kind); return <button key={kind} className={kind === 'Panel' ? primary : secondary} disabled={!item} onClick={() => item && scan(item.code)}><Icon name="scan" size={16} />{kind === 'Panel' ? 'Scan Sample DCR Barcode' : 'Scan Sample Inverter'}</button> })}</div>
        {error && <p className="mt-2 text-sm font-bold text-red-800" role="alert">{error}</p>}
      </div>
    </section>
    <section className={`${card} overflow-hidden`}><div className="flex flex-wrap items-center justify-between gap-2 p-5"><div><h2 className={h2}>Project bill of materials</h2><p className={muted}>{bom.length} mapped serials</p></div><button disabled={!modules.length} className={secondary} onClick={() => setPreview(true)}><Icon name="file" />Generate 1-Click MNRE DCR Declaration PDF</button></div>
      <Table columns={['Component', 'Barcode / Serial', 'ALMM Model ID', 'DCR Certificate']} min="min-w-[640px]">{!bom.length && <Empty count={4} label="Scan an item to start this project’s BOM." />}{bom.map(item => <tr key={item.code}><td className={td}><strong>{item.model}</strong><br />{item.kind}</td><td className={td}>{item.code}<br />{item.serial}</td><td className={td}>{item.modelId}</td><td className={td}>{item.certificate}</td></tr>)}</Table>
    </section>
    {preview && <Dialog printable title="MNRE DCR declaration preview" close={() => setPreview(false)}><ReportHeader title="DCR Undertaking · Annexure" p={p} /><div className="space-y-2 text-sm">{declaration.slice(3).filter(Boolean).map(line => <p className="break-words" key={line}>{line}</p>)}</div><button className={`${primary} mt-4 print:hidden`} onClick={() => downloadPdf(`${p.id}-DCR-Undertaking.pdf`, 'DCR Undertaking', declaration)}><Icon name="file" /> Download PDF</button></Dialog>}
  </>
}
function Progress({ dates, tracking = false }: { dates: number[]; tracking?: boolean }) {
  return <><progress aria-label="Project milestone progress" max={milestoneNames.length} value={dates.length} className="block h-2.5 w-full overflow-hidden rounded-full bg-slate-100 [&::-webkit-progress-bar]:bg-slate-100 [&::-webkit-progress-value]:bg-emerald-500 [&::-moz-progress-bar]:bg-emerald-500" /><ol className={`mt-4 ${tracking ? 'grid gap-0' : 'grid gap-2 @min-[730px]:grid-cols-3 @min-[1050px]:grid-cols-6'}`}>{milestoneNames.map((name, i) => <li key={name} aria-current={i === dates.length ? 'step' : undefined} className={tracking ? 'relative flex gap-2.5 pb-3 last:pb-0' : `rounded-lg border p-3 ${i === dates.length ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-slate-50'}`}>
    {tracking && i < 5 && <span aria-hidden="true" className={`absolute top-6 bottom-0 left-3.5 w-px ${i < dates.length ? 'bg-emerald-500' : 'bg-slate-300'}`} />}
    <span className={`relative grid size-7 shrink-0 place-items-center rounded-full text-xs font-extrabold ${i < dates.length ? 'bg-emerald-100 text-emerald-900' : i === dates.length ? 'bg-amber-400 text-slate-950' : neutral}`}>{i < dates.length ? <Icon name="check" size={15} /> : i + 1}</span>
    <div className={tracking ? '' : 'mt-2'}><p className="text-sm leading-tight font-bold">{name}</p><p className={`mt-1 ${muted}`}>{dates[i] ? longDate(dates[i]) : i === dates.length ? 'In progress' : 'Upcoming'}</p></div>
  </li>)}</ol></>
}
function Discom({ p, update, notify, readOnly }: OpsProps & { readOnly: boolean }) {
  const [preview, setPreview] = useState(false)
  const dates = p.ops?.milestones ?? []
  const next = dates.length
  const age = next > 0 ? Math.floor((Date.now() - dates[next - 1]) / DAY) : 0
  const bom = bomFor(p)
  const inverter = bom.find(item => item.kind === 'Inverter')
  function advance() {
    if (next >= 6 || readOnly) return
    const mappedStages: Stage[] = ['Feasibility', 'Installation', 'Installation', 'Net Meter', 'Net Meter', 'Subsidy Released']
    update({ milestones: [...dates, Date.now()] }, { stage: mappedStages[next], pending: next === 0, ...(next === 5 ? { subsidy: 0 } : {}) })
    notify(`${milestoneNames[next]} logged.`)
  }
  return <>
    <section className={`${card} p-5`}><div className="mb-4 flex flex-wrap items-start justify-between gap-2"><div><h2 className={h2}>Commissioning milestones</h2><p className={`mt-1 ${muted}`}>{next} of 6 complete</p></div>{next < 6 && age > 15 && <Badge tone={warn}>SLA Alert · {age} days waiting</Badge>}</div><Progress dates={dates} />
      <div className="mt-5 flex flex-wrap items-center gap-3">{!readOnly && <button className={primary} disabled={next >= 6} onClick={advance}><Icon name="check" /> Mark Step Complete</button>}<p className={muted}>{next < 6 ? `Current step: ${milestoneNames[next]}` : 'All milestones complete.'}{readOnly ? ' Accounts access is read-only.' : ''}</p></div>
    </section>
    <section className={`${card} flex flex-wrap items-center justify-between gap-3 p-5`}><div><h2 className={h2}>DISCOM submission kit</h2><p className={muted}>Work Completion Report (WCR) and commissioning report.</p></div><button className={secondary} onClick={() => setPreview(true)}><Icon name="file" /> Generate DISCOM Dossier (WCR + Commissioning Report)</button></section>
    {preview && <Dialog printable title="DISCOM dossier preview" close={() => setPreview(false)}>
      <ReportHeader title="WCR + Commissioning Report" p={p} /><div className="space-y-4 text-sm"><div className="rounded-lg bg-slate-50 p-3"><strong>Inverter capacity:</strong> {inverter ? `${inverter.kw} kW · ${inverter.model}` : `${p.capacity} kW planned · inverter not yet scanned`}<br /><strong>Survey:</strong> {p.ops?.survey?.completed ? `Completed ${longDate(p.ops.survey.completed)} · ${p.ops.survey.roof} · ${p.ops.survey.area} sq.ft` : 'No completed survey logged'}</div>
      <div><h3 className="mb-2 font-bold">Geo-tagged photo thumbnails</h3>{p.ops?.photos?.length ? <div className="grid gap-2 sm:grid-cols-2">{p.ops.photos.map(photo => <PhotoTile key={photo.type} photo={photo} />)}</div> : <p className={muted}>No site photos attached.</p>}</div>
      <div><h3 className="font-bold">Scanned panel serials</h3>{bom.some(i => i.kind === 'Panel') ? <ul>{bom.filter(i => i.kind === 'Panel').map(i => <li key={i.code}>{i.serial} · {i.model}</li>)}</ul> : <p className={muted}>No panel serials mapped.</p>}</div>
      <div><h3 className="font-bold">Commissioning log</h3><ul>{milestoneNames.map((name, i) => <li key={name}>{name} — {dates[i] ? longDate(dates[i]) : 'Not recorded'}</li>)}</ul></div><p className={muted}>Demo preview only. No files are submitted to a utility.</p></div>
      <button className={`${primary} mt-4 print:hidden`} onClick={() => window.print()}><Icon name="print" /> Print / Save PDF</button>
    </Dialog>}
  </>
}

function Billing({ p, quote, update, notify }: OpsProps & { quote?: SavedQuote }) {
  const [paymentFor, setPaymentFor] = useState<number | null>(null)
  const [invoice, setInvoice] = useState(false)
  const [exportType, setExportType] = useState<'xml' | 'csv' | null>(null)
  const [error, setError] = useState('')
  const payments = p.ops?.payments ?? []
  const base = p.ops?.billingBase ?? Math.round((quote?.amount ?? p.capacity * 62000) * 100)
  const taxes = billFor(base)
  const paid = paymentPlan.map((_, i) => payments.filter(pay => pay.milestone === i).reduce((sum, pay) => sum + pay.paise, 0))
  const balance = taxes.installments.map((amount, i) => amount - paid[i])
  const totalPaid = paid.reduce((sum, amount) => sum + amount, 0)
  const taxTotal = taxes.goodsTax + taxes.servicesTax
  const invoiceNo = `DEMO-INV-${p.id.slice(3)}`
  const invoiceDate = payments[0]?.at ?? quote?.date ?? Date.now()
  const state = p.city.endsWith('GJ') ? '24-Gujarat' : p.city.endsWith('MH') ? '27-Maharashtra' : 'Not specified'
  const intra = state === '24-Gujarat'
  const centralTax = Math.floor(taxes.goodsTax / 2) + Math.floor(taxes.servicesTax / 2)
  const taxLedgers = intra ? [['Output CGST', centralTax] as const, ['Output SGST', taxTotal - centralTax] as const] : [['Output IGST', taxTotal] as const]
  const taxRows = [
    ['Solar equipment · goods', '70%', taxes.goods, '12%', taxes.goodsTax],
    ['Installation · services', '30%', taxes.services, '18%', taxes.servicesTax],
  ] as const
  const toDecimal = (value: number) => (value / 100).toFixed(2)
  const tallyDate = new Date(invoiceDate + 19_800_000).toISOString().slice(0, 10).replace(/-/g, '')
  const xmlEscape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
  const ledgerXml = (name: string, paise: number) => `        <ALLLEDGERENTRIES.LIST><LEDGERNAME>${xmlEscape(name)}</LEDGERNAME><ISDEEMEDPOSITIVE>${paise < 0 ? 'Yes' : 'No'}</ISDEEMEDPOSITIVE><AMOUNT>${toDecimal(paise)}</AMOUNT></ALLLEDGERENTRIES.LIST>`
  const tallyEntries = [[p.name, -taxes.total], ['Sales - Solar Goods', taxes.goods], ['Sales - Installation', taxes.services], ...taxLedgers] as const
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>', '<ENVELOPE>', '  <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>',
    '  <BODY><IMPORTDATA><REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC><REQUESTDATA><TALLYMESSAGE>',
    `      <VOUCHER VCHTYPE="Sales" ACTION="Create" OBJVIEW="Accounting Voucher View"><DATE>${tallyDate}</DATE><VOUCHERTYPENAME>Sales</VOUCHERTYPENAME><VOUCHERNUMBER>${invoiceNo}</VOUCHERNUMBER><PARTYLEDGERNAME>${xmlEscape(p.name)}</PARTYLEDGERNAME><PERSISTEDVIEW>Accounting Voucher View</PERSISTEDVIEW>`,
    ...tallyEntries.map(([name, value]) => ledgerXml(name, value)),
    '      </VOUCHER>', '  </TALLYMESSAGE></REQUESTDATA></IMPORTDATA></BODY>', '</ENVELOPE>',
  ].join('\n')
  const csv = ['Invoice Number,Invoice Date,Place of Supply,GST Rate (%),Taxable Value,IGST,CGST,SGST,Invoice Total',
    ...taxRows.map(([, , amount, rate, tax]) => [invoiceNo, `${tallyDate.slice(6)}-${tallyDate.slice(4, 6)}-${tallyDate.slice(0, 4)}`, state, rate.replace('%', ''), toDecimal(amount), toDecimal(intra ? 0 : tax), toDecimal(intra ? Math.floor(tax / 2) : 0), toDecimal(intra ? Math.ceil(tax / 2) : 0), toDecimal(taxes.total)].join(','))].join('\r\n')
  function record(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (paymentFor === null) return
    const fields = new FormData(e.currentTarget)
    const amount = Math.round(Number(fields.get('amount')) * 100)
    const method = String(fields.get('method')) as typeof paymentMethods[number]
    if (!Number.isFinite(amount) || amount < 1 || amount > balance[paymentFor] || !paymentMethods.includes(method)) { setError('Enter a payment greater than zero and no more than the balance.'); return }
    update({ billingBase: base, payments: [...payments, { milestone: paymentFor, paise: amount, method, at: Date.now() }] })
    setPaymentFor(null); notify(`${payMoney(amount)} payment recorded via ${method}.`)
  }
  return <>
    <StatCards items={[[ 'Contract Value incl. GST', payMoney(taxes.total), 'ledger'], ['Paid to Date', payMoney(totalPaid), 'check'], ['Balance Due', payMoney(taxes.total - totalPaid), 'rupee']]} />
    <section className={`${card} overflow-hidden`}><div className="flex flex-wrap items-center justify-between gap-3 p-5"><div><h2 className={h2}>Stage-wise payment tracker</h2><p className={`mt-1 ${muted}`}>{p.ops?.billingBase !== undefined ? 'Billing base locked to the value used for the first payment.' : quote ? `Pre-tax base from ${quote.id} · ${payMoney(base)}` : `Indicative pre-tax base · ${payMoney(base)} at ₹62,000/kW (no saved quote)`}</p></div><div className="flex flex-wrap gap-2"><button className={primary} onClick={() => setInvoice(true)}><Icon name="file" /> Generate GST Tax Invoice</button><button className={secondary} onClick={() => setExportType('xml')}><Icon name="external" /> Export Tally XML / GSTR-1 CSV</button></div></div>
      <Table columns={['Milestone', 'Amount due', 'Paid', 'Balance due', 'Payment']} min="min-w-[590px]">
        {paymentPlan.map((row, i) => <tr key={row.label}><td className={`${td} font-bold`}>{row.percent}% {row.label}</td><td className={td}>{payMoney(taxes.installments[i])}</td><td className={td}>{payMoney(paid[i])}</td><td className={td}>{payMoney(balance[i])}</td><td className={td}>{balance[i] > 0 ? <button className={secondary} aria-label={`Record Payment for ${row.label}`} onClick={() => { setError(''); setPaymentFor(i) }}>Record Payment</button> : <Badge>Paid</Badge>}</td></tr>)}
      </Table>
    </section>
    <section className={`${card} overflow-hidden`}><h2 className={`${h2} p-5`}>Payment history</h2><Table columns={['Date', 'Milestone', 'Method', 'Amount']} min="min-w-[520px]">
      {!payments.length && <Empty count={4} label="No payments recorded for this project." />}{[...payments].reverse().map((pay, i) => <tr key={`${pay.at}-${i}`}><td className={td}>{longDate(pay.at)}</td><td className={td}>{paymentPlan[pay.milestone].label}</td><td className={td}>{pay.method}</td><td className={`${td} font-bold`}>{payMoney(pay.paise)}</td></tr>)}
    </Table></section>
    {paymentFor !== null && <Dialog title={`Record payment · ${paymentPlan[paymentFor].label}`} close={() => setPaymentFor(null)}><form onSubmit={record} className="grid gap-4"><p className={muted}>Remaining balance: <strong>{payMoney(balance[paymentFor])}</strong>. This records a demo payment; no funds are transferred.</p>
      <Field label="Payment amount (₹)"><input name="amount" type="number" className={field} min=".01" step=".01" max={balance[paymentFor] / 100} defaultValue={toDecimal(balance[paymentFor])} required /></Field><Field label="Payment method"><select name="method" className={field}>{paymentMethods.map(method => <option key={method}>{method}</option>)}</select></Field>
      {error && <p role="alert" className="text-sm font-bold text-red-800">{error}</p>}<button className={primary}><Icon name="check" /> Record Payment</button></form></Dialog>}
    {invoice && <Dialog printable title="GST tax invoice preview" close={() => setInvoice(false)}><ReportHeader title="GST Tax Invoice · Demo" p={p} />
      <p className="mb-3 text-sm font-bold">{invoiceNo} · {longDate(invoiceDate)} · Place of supply: {state}</p>
      <div className="rounded-lg border border-slate-200"><Table columns={['Taxable supply', 'Split', 'Taxable value', 'GST rate', 'Tax']} min="min-w-[510px] print:min-w-0">{taxRows.map(([name, split, amount, rate, tax]) => <tr key={name}><td className={td}>{name}</td><td className={td}>{split}</td><td className={td}>{payMoney(amount)}</td><td className={td}>{rate}</td><td className={td}>{payMoney(tax)}</td></tr>)}</Table></div>
      <dl className="mt-4 space-y-1 text-sm">{([['Taxable subtotal', base], ...taxLedgers, ['Invoice total', taxes.total]] as const).map(([name, amount]) => <div key={name} className="flex justify-between gap-2"><dt>{name}</dt><dd className="font-bold">{payMoney(amount)}</dd></div>)}</dl>
      <p className={`mt-3 ${muted}`}>Uses the requested 70/30 demo split. Gujarat supply is shown with CGST/SGST; other locations use IGST in this prototype. Verify rates and applicability before issuing a real invoice.</p><button className={`${primary} mt-4 print:hidden`} onClick={() => window.print()}><Icon name="print" />Print / Save PDF</button>
    </Dialog>}
    {exportType && <Dialog title="Accounting export preview" close={() => setExportType(null)}><div className="grid gap-3"><Field label="Export format"><select className={field} value={exportType} onChange={e => setExportType(e.target.value as 'xml' | 'csv')}><option value="xml">Tally XML</option><option value="csv">GSTR-1 CSV</option></select></Field><p className={muted}>{exportType === 'xml' ? 'Sample sales voucher. Match ledger names and tax configuration in Tally before import.' : 'Sample invoice export for review. It is not an official GST portal filing template.'}</p><pre tabIndex={0} aria-label="Export file contents" className="max-h-56 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">{exportType === 'xml' ? xml : csv}</pre><button className={primary} onClick={() => downloadFile(`${invoiceNo}.${exportType}`, exportType === 'xml' ? xml : csv, exportType === 'xml' ? 'application/xml' : 'text/csv;charset=utf-8')}><Icon name="file" /> Download {exportType === 'xml' ? 'XML' : 'CSV'}</button></div></Dialog>}
  </>
}

const workspaceCopy = {
  survey: ['Site survey & geo-photos', 'Document roof conditions and capture a geo-tagged survey record.'],
  stock: ['DCR panel & inverter barcode scanner', 'Map serialised equipment to a project and prepare its DCR declaration.'],
  discom: ['PM Surya Ghar & DISCOM kit', 'Track utility milestones, review SLA flags and compile commissioning documents.'],
  billing: ['Milestone ledger & Tally GST billing', 'Record stage payments, preview GST and export demo accounting files.'],
}
function Workspace({ view, projects, quotes, p, choose, setProject, notify, role }: { view: keyof typeof workspaceCopy; projects: Project[]; quotes: SavedQuote[]; p: Project; choose: (id: string) => void; setProject: (p: Project) => void; notify: (s: string) => void; role: string }) {
  const ops: OpsProps = { p, notify, update: (changes, project) => setProject({ ...p, ...project, ops: { ...p.ops, ...changes } }) }
  return <>
    <Heading title={workspaceCopy[view][0]} description={workspaceCopy[view][1]} />
    <section className={`${card} flex flex-wrap items-end justify-between gap-3 p-4`}><div className="w-full max-w-sm"><ProjectSelect projects={projects} id={p.id} change={choose} /></div><div className="flex flex-wrap items-center gap-3 text-sm font-bold text-slate-700"><span className="inline-flex items-center gap-1.5"><Icon name="pin" size={15} />{p.city}</span><span>{p.discom} · {p.capacity} kW</span><StageBadge stage={p.stage} /></div></section>
    {view === 'survey' && <SurveyWorkspace key={p.id} {...ops} />}
    {view === 'stock' && <Scanner key={p.id} {...ops} projects={projects} />}
    {view === 'discom' && <Discom key={p.id} {...ops} readOnly={role === 'Accounts'} />}
    {view === 'billing' && <Billing key={p.id} {...ops} quote={quotes.find(q => q.projectId === p.id)} />}
  </>
}

function Portal({ p, quote }: { p: Project; quote?: SavedQuote }) {
  const dates = p.ops?.milestones ?? []
  const tech = p.city.endsWith('MH') ? { name: 'Aarav Kulkarni', phone: '+91 20 4000 0102' } : { name: 'Nirav Parmar', phone: '+91 79 4000 0101' }
  const configuration = quote?.configuration
  const scanned = bomFor(p)
  const equipment = [...new Set(scanned.map(item => item.model))]
  const covered = equipment.length ? equipment : configuration ? [panels[configuration.panel].name, inverters[configuration.inverter]] : []
  const quotation = () => {
    if (!quote) return
    const facts = configuration && figure(configuration)
    downloadPdf(`${quote.id}-Quotation.pdf`, 'Rooftop Solar Quotation', [
      `${p.name} | ${p.id} | ${quote.id} | ${longDate(quote.date)}`, `${p.city} | ${p.discom} | ${configuration?.capacity ?? p.capacity} kW`,
      ...(configuration ? [panels[configuration.panel].name, inverters[configuration.inverter], `${configuration.structure} structure`] : []),
      '', `Quoted installation cost: ${money(quote.amount)}`,
      ...(facts ? [`Estimated central subsidy: ${money(facts.subsidy)}`, `Estimated net effective cost: ${money(facts.net)}`] : []),
      '', 'Subsidy and generation are estimates subject to eligibility and site conditions.',
    ])
  }
  const warranty = () => downloadPdf(`${p.id}-Warranty-Vault.pdf`, 'Warranty Vault Summary', [
    `${p.name} | Project ${p.id}`, `Prepared by SunRise Solar EPC - Ahmedabad`, '',
    ...(covered.length ? covered.map(item => `Equipment reference: ${item}`) : ['Equipment to be confirmed at installation.']),
    ...scanned.map(item => `${item.kind} serial: ${item.serial}`),
    '', `Assigned site engineer: ${tech.name} | ${tech.phone} (demo contact)`,
    'This is a demo equipment summary, not a warranty certificate. Coverage and terms come from the manufacturer.',
  ])
  return <article className="mx-auto w-full max-w-[400px] overflow-hidden rounded-[24px] border-4 border-[#0f172a] bg-slate-50 shadow-sm">
    <header className="relative isolate overflow-hidden bg-[#0f172a] p-4 text-white"><SolarArt /><div className="relative"><Brand light /><p className="mt-4 text-xs font-bold tracking-widest text-amber-300 uppercase">Your solar installation</p><h2 className="mt-1 font-display text-xl font-extrabold">{p.name}</h2><p className="mt-1 text-sm text-slate-200">{p.capacity} kW · {p.discom} · {p.id}</p></div></header>
    <div className="grid gap-3 p-3">
      <section className={`${card} p-3`}><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className={h2}>Track your project</h3><StageBadge stage={p.stage} /></div><Progress dates={dates} tracking /></section>
      <section className={`${card} grid gap-2 p-3`}><h3 className={h2}>Document vault</h3><button className={`${secondary} justify-between`} onClick={quotation} disabled={!quote}><span className="inline-flex items-center gap-2"><Icon name="file" size={15} /> Quotation PDF</span><Icon name="arrow" size={16} /></button>{!quote && <p className={muted}>Available once a quote is saved for this project.</p>}<button className={`${secondary} justify-between`} onClick={warranty}><span className="inline-flex items-center gap-2"><Icon name="shield" size={15} /> Warranty Vault PDF</span><Icon name="arrow" size={16} /></button></section>
      <section className={`${card} flex flex-wrap items-center justify-between gap-2 p-3`}><div><h3 className="text-sm font-bold">Assigned site engineer</h3><p className="mt-1 text-sm">{tech.name} · Demo contact</p></div><a href={`tel:${tech.phone.replace(/ /g, '')}`} className={secondary}><Icon name="phone" size={15} /> {tech.phone}</a></section>
    </div>
  </article>
}
function getTrackingId() {
  return /^#track=(SF-\d+)$/.exec(window.location.hash)?.[1] ?? null
}

export default function App() {
  const [view, setView] = useState<View>('dashboard')
  const [role, setRole] = useState('Admin / Owner')
  const [mobile, setMobile] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [stage, setStage] = useState<Stage | null>(null)
  const [projects, setProjects] = useState(initialProjects)
  const [leads, setLeads] = useState(initialLeads)
  const [quotes, setQuotes] = useState(seedQuotes)
  const [quote, setQuote] = useState(blankQuote)
  const [modal, setModal] = useState<ModalName | null>(null)
  const [activeId, setActiveId] = useState(initialLeads[0].id)
  const [selectedId, setSelectedId] = useState(initialProjects[0].id)
  const [trackingId, setTrackingId] = useState(getTrackingId)
  const [toast, setToast] = useState('')
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const serial = useRef(1049)
  const allowed = roleViews[role]
  const activeLead = leads.find(lead => lead.id === activeId)
  const activeProject = projects.find(project => project.id === activeId)
  const selected = projects.find(project => project.id === selectedId) ?? projects[0]
  const tracked = projects.find(project => project.id === trackingId)
  const linked = projects.find(project => project.id === quote.projectId)
  useEffect(() => {
    const sync = () => { setTrackingId(getTrackingId()); setModal(null); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const notify = (message: string) => { if (toastTimer.current) clearTimeout(toastTimer.current); setToast(message); toastTimer.current = setTimeout(() => setToast(''), 4500) }
  const goto = (target: View) => { if (allowed.includes(target)) { setView(target); setNavOpen(false); setModal(null); window.scrollTo({ top: 0 }) } }
  const newId = () => `SF-${serial.current++}`
  const setProject = (project: Project) => setProjects(prev => prev.map(p => p.id === project.id ? project : p))
  const add = (data: Omit<Lead, 'id' | 'status'>) => {
    const id = newId()
    setLeads(prev => [{ ...data, id, status: 'New Lead' }, ...prev])
    setProjects(prev => [{ ...data, id, stage: 'Lead', subsidy: 0 }, ...prev])
    setSelectedId(id)
    goto('leads'); notify(`Lead added for ${data.name}.`)
  }
  const createQuote = (lead?: Lead) => {
    if (!allowed.includes('quote')) return
    setQuote(lead ? { ...blankQuote, customer: lead.name, projectId: lead.id, capacity: Math.min(10, Math.max(1, lead.capacity)) } : blankQuote)
    goto('quote')
  }
  const saveQuote = () => {
    if (!allowed.includes('quote') || !quote.customer.trim() || quote.capacity < 1 || quote.capacity > 10 || quote.rate <= 0) return
    const calc = figure(quote)
    const name = quote.customer.trim()
    const match = linked ?? projects.find(p => p.name.toLowerCase() === name.toLowerCase())
    const id = match?.id ?? newId()
    if (!match) setProjects(prev => [{ id, name, city: 'Not specified', discom: 'Not assigned', capacity: quote.capacity, stage: 'Lead', subsidy: 0 }, ...prev])
    else setProject({ ...match, capacity: quote.capacity })
    setQuote({ ...quote, projectId: id })
    setSelectedId(id)
    setQuotes(prev => [{ id: `QT-${1001 + prev.length}`, projectId: id, amount: calc.total, date: Date.now(), configuration: { ...quote, customer: name, projectId: id } }, ...prev])
    setLeads(prev => prev.map(lead => lead.id === id && lead.status !== 'KYC Verified' ? { ...lead, status: 'Quote Sent' } : lead))
    setModal('share')
    notify(`Quote saved to project ${id}.`)
  }
  const current = views.find(v => v.id === view)!
  const compact = mobile || navOpen
  if (trackingId) return <main className="mx-auto grid max-w-xl gap-4 p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2"><a href="#" className={secondary}>Back to workspace</a><Badge tone={neutral}>No-login preview</Badge></div>
    {tracked ? <Portal p={tracked} quote={quotes.find(q => q.projectId === tracked.id)} /> : <div className={`${card} p-5`}><h1 className={h2}>Project not available in this session</h1><p className={`mt-2 ${muted}`}>Open the tracking link from the workspace where the demo project was created.</p></div>}
    <p className={`text-center ${muted}`}>This demo shows changes made in the current app session. It is not synced between devices.</p>
  </main>
  return <div className={`min-h-screen bg-slate-50 ${mobile ? 'mx-auto max-w-[440px] border-x border-slate-200 shadow-xl' : ''} print:m-0 print:max-w-none print:border-0 print:bg-white print:shadow-none`}>
    <aside id="app-navigation" className={`fixed inset-y-0 left-0 z-40 flex w-[246px] flex-col bg-[#0F172A] text-slate-300 print:hidden ${mobile ? (navOpen ? '' : 'hidden') : (navOpen ? 'flex' : 'hidden lg:flex')}`}>
      <div className="border-b border-slate-700/70 px-5 py-5"><Brand light /></div>
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-5"><p className="mb-2 px-3 text-xs font-bold tracking-[.15em] text-slate-300 uppercase">Workspace</p>
        <div className="grid gap-1">{views.filter(v => allowed.includes(v.id)).map(v => <button key={v.id} title={v.label} aria-current={view === v.id ? 'page' : undefined} onClick={() => goto(v.id)} className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-left text-sm font-semibold ${view === v.id ? 'bg-amber-400 font-bold text-slate-950' : 'hover:bg-slate-800 hover:text-white'}`}><Icon name={v.icon} size={17} /><span>{v.label}</span>{view === v.id && <Icon name="chevron" size={15} className="ml-auto" />}</button>)}</div>
      </nav>
      <div className="border-t border-slate-700/70 p-3.5"><div className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2.5"><div className="flex items-center gap-2 text-sm font-bold text-white"><span className="size-2 rounded-full bg-emerald-400" /> Demo workspace</div><p className="mt-1 text-sm text-slate-300">Changes last for this session.</p></div></div>
    </aside>
    {navOpen && <button aria-label="Close navigation" className={`fixed inset-0 z-30 bg-slate-950/50 print:hidden ${mobile ? '' : 'lg:hidden'}`} onClick={() => setNavOpen(false)} />}
    <div className={`${mobile ? '' : 'lg:pl-[246px]'} print:pl-0`}>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white print:hidden">
        <div className={`mx-auto flex min-h-[67px] max-w-[1660px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 ${mobile ? '' : 'sm:px-6 xl:px-8'}`}>
          <div className="flex min-w-0 items-center gap-2">
            <button className={`${secondary} ${mobile ? '' : 'lg:hidden'}`} aria-label="Toggle navigation" aria-controls="app-navigation" aria-expanded={navOpen} onClick={() => setNavOpen(!navOpen)}><Icon name={compact && navOpen ? 'close' : 'menu'} /></button>
            <div className="flex min-w-0 items-center gap-2 text-sm"><Icon name={current.icon} className="text-slate-600" size={17} /><span className="font-bold">{current.label}</span></div>
          </div>
          <div className={`flex max-w-full flex-wrap items-center gap-2 ${mobile ? 'w-full' : ''}`}>
            <span className={`items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm font-bold ${mobile ? 'order-last flex w-full' : 'hidden 2xl:flex max-sm:order-last max-sm:flex max-sm:w-full'}`}><Icon name="building" size={16} className="text-slate-600" /> SunRise Solar EPC — Ahmedabad</span>
            {!mobile && <span title="SunRise Solar EPC — Ahmedabad" className="hidden items-center gap-1.5 text-sm font-bold sm:flex 2xl:hidden"><Icon name="building" size={16} className="text-slate-600" /><span className="hidden min-[1260px]:inline">SunRise Solar EPC — Ahmedabad</span><span className="min-[1260px]:sr-only">SunRise Solar EPC — Ahmedabad</span></span>}
            <div className="relative">
              <Icon name="down" size={15} className="pointer-events-none absolute top-3.5 right-2.5 text-slate-600" />
              <select aria-label="Role Switcher" value={role} onChange={e => { const next = e.target.value; setRole(next); setModal(null); if (!roleViews[next].includes(view)) setView('dashboard') }} className="min-h-11 appearance-none rounded-lg border border-slate-200 bg-white py-1 pr-8 pl-2.5 text-sm font-bold">{Object.keys(roleViews).map(r => <option key={r}>{r}</option>)}</select>
            </div>
            <button className={secondary} aria-label={mobile ? 'Switch to desktop view' : 'Switch to mobile view'} aria-pressed={mobile} title={mobile ? 'Desktop view' : 'Mobile view'} onClick={() => { setMobile(!mobile); setNavOpen(false) }}><Icon name={mobile ? 'monitor' : 'phone'} size={17} /></button>
            <button className={secondary} aria-label="Preview Customer Portal" onClick={() => setModal('portal')}><Icon name="external" size={16} /><span><span className={mobile ? 'sr-only' : 'max-xl:sr-only'}>Preview </span>Customer Portal</span></button>
          </div>
        </div>
      </header>
      <main className={`@container mx-auto grid max-w-[1660px] gap-4 px-4 py-5 ${mobile ? '' : 'sm:px-6 xl:px-8'} print:block print:p-0`}>
        {view === 'dashboard' && <Dashboard projects={projects} quotes={quotes} stage={stage} onStage={setStage} openProject={project => { setActiveId(project.id); setSelectedId(project.id); setModal('project') }} actions={allowed.length > 0 && (allowed.includes('leads') || allowed.includes('quote') || allowed.includes('stock')) ? <>
          {allowed.includes('leads') && <button className={primary} onClick={() => setModal('add')}><Icon name="plus" size={17} /> New Lead</button>}
          {allowed.includes('quote') && <button className={`${button} border border-slate-500 bg-slate-800 text-white hover:bg-slate-700`} onClick={() => createQuote()}><Icon name="bolt" size={16} className="text-amber-300" /> Instant Quote</button>}
          {allowed.includes('stock') && <button className={`${button} border border-slate-500 bg-slate-800 text-white hover:bg-slate-700`} onClick={() => goto('stock')}><Icon name="scan" size={17} /> Scan DCR Panel</button>}
        </> : null} />}
        {view === 'leads' && allowed.includes('leads') && <Leads leads={leads} add={() => setModal('add')} open={lead => { setActiveId(lead.id); setModal('lead') }} />}
        {view === 'quote' && allowed.includes('quote') && <QuoteBuilder quote={quote} setQuote={setQuote} save={saveQuote} linked={linked} />}
        {(view === 'survey' || view === 'stock' || view === 'discom' || view === 'billing') && allowed.includes(view) && <Workspace key={view} view={view} projects={projects} quotes={quotes} p={selected} choose={setSelectedId} setProject={setProject} notify={notify} role={role} />}
      </main>
    </div>
    {modal === 'add' && allowed.includes('leads') && <Dialog key="add" title="Add residential lead" close={() => setModal(null)}><AddLead submit={add} /></Dialog>}
    {modal === 'lead' && activeLead && allowed.includes('leads') && <Dialog key="lead" title="Lead details" drawer close={() => setModal(null)}>
      <Badge tone={leadTones[activeLead.status]}>{activeLead.status}</Badge><h3 className="mt-3 font-display text-2xl font-extrabold">{activeLead.name}</h3><p className="mt-1 text-sm text-slate-600">{activeLead.city} · {activeLead.id}</p>
      <dl className="my-5 grid grid-cols-2 gap-3">{[['Phone', activeLead.phone], ['DISCOM', activeLead.discom], ['Sanctioned load', `${activeLead.capacity} kW`], ['Monthly bill', money(activeLead.bill)]].map(([label, value]) => <div key={label} className="rounded-lg bg-slate-50 p-3 text-sm"><dt className="text-slate-600">{label}</dt><dd className="mt-1 font-bold">{value}</dd></div>)}</dl>
      <div className="grid gap-2"><button className={primary} onClick={() => { setLeads(prev => prev.map(l => l.id === activeId && l.status !== 'KYC Verified' ? { ...l, status: 'KYC Pending' } : l)); setModal('kyc') }}><Icon name="chat" /> Send WhatsApp KYC Link</button><button className={secondary} onClick={() => createQuote(activeLead)}><Icon name="bolt" /> Create Quote for Lead</button><p className="text-sm text-slate-600">Opens a simulated customer upload screen. No WhatsApp message is sent.</p></div>
    </Dialog>}
    {modal === 'kyc' && activeLead && allowed.includes('leads') && <Dialog key="kyc" title="Customer KYC preview" close={() => setModal('lead')}><Kyc lead={activeLead} submit={() => { setLeads(prev => prev.map(l => l.id === activeId ? { ...l, status: 'KYC Verified' } : l)); setModal('lead'); notify(`KYC verified for ${activeLead.name}.`) }} /></Dialog>}
    {modal === 'portal' && <Dialog key="portal" title="Preview Customer Portal" close={() => setModal(null)}><div className="space-y-4"><ProjectSelect projects={projects} id={selected.id} change={setSelectedId} /><a className={`${secondary} w-full`} href={`#track=${selected.id}`}><Icon name="external" /> Open no-login tracking page</a><Portal p={selected} quote={quotes.find(q => q.projectId === selected.id)} /><p className={muted}>Live preview of this session’s project data. Updates are not synced to external customers.</p></div></Dialog>}
    {modal === 'project' && activeProject && <Dialog key="project" title="Project details" close={() => setModal(null)}><div className="space-y-3"><StageBadge stage={activeProject.stage} /><h3 className="font-display text-2xl font-extrabold">{activeProject.name}</h3><p className="text-sm text-slate-700">{activeProject.id} · {activeProject.city} · {activeProject.discom}</p><p className="text-sm">System capacity: <strong>{activeProject.capacity} kW</strong></p><p className="text-sm">Subsidy balance: <strong>{money(activeProject.subsidy)}</strong></p><p className="text-sm">Saved quotes: <strong>{quotes.filter(q => q.projectId === activeId).length}</strong></p>{activeLead && allowed.includes('leads') && <button className={secondary} onClick={() => setModal('lead')}>Open lead details <Icon name="arrow" size={16} /></button>}</div></Dialog>}
    {modal === 'share' && allowed.includes('quote') && <Dialog key="share" title="Quote saved" close={() => setModal(null)}><div className="space-y-4"><Badge>Added to project {quote.projectId}</Badge><p className="text-sm text-slate-700">The proposal for {quote.customer.trim()} was saved in this session. Open WhatsApp to choose a recipient and send the quote summary yourself.</p><a className={primary} target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`SunRise Solar EPC — Ahmedabad\nRooftop solar proposal for ${quote.customer.trim()}\nSystem: ${quote.capacity} kW\nInstalled cost: ${money(figure(quote).total)}\nEstimated PM Surya Ghar subsidy: ${money(figure(quote).subsidy)}\nEstimated net cost: ${money(figure(quote).net)}`)}`}><Icon name="external" /> Open WhatsApp draft</a></div></Dialog>}
    <div className="pointer-events-none fixed right-4 bottom-4 z-50 max-w-[calc(100%-2rem)] print:hidden" role="status">{toast && <div className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-xl"><Icon name="check" className="text-emerald-300" />{toast}</div>}</div>
  </div>
}
