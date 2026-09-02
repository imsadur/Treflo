import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import type { KycStatus } from "../auth/onboardingState";
import {
  ArrowLeft,
  BadgeIndianRupee,
  Bell,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CircleDollarSign,
  CircleUserRound,
  Code2,
  Copy,
  CreditCard,
  Download,
  Eye,
  FileCheck2,
  FlaskConical,
  Globe2,
  KeyRound,
  Landmark,
  Languages,
  MoreHorizontal,
  Moon,
  MapPin,
  Network,
  Pencil,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sun,
  UserPlus,
  Users,
  WalletCards,
  X,
} from "lucide-react";

export type SettingsView =
  | "overview"
  | "personal"
  | "communications"
  | "regional"
  | "developers"
  | "business"
  | "team"
  | "billing"
  | "profile"
  | "compliance"
  | "features"
  | "payments"
  | "tax"
  | "connections"
  | "risk";

type SettingsItem = {
  id: Exclude<SettingsView, "overview">;
  title: string;
  description: string;
  icon: LucideIcon;
  keywords: string;
};

function exportSettingsCsv(fileName: string, headings: string[], rows: Array<Array<string | number>>) {
  const csv = [headings, ...rows].map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a"); link.href = url; link.download = fileName; document.body.appendChild(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

const SETTINGS_GROUPS: Array<{ title: string; items: SettingsItem[] }> = [
  {
    title: "Personal settings",
    items: [
      { id: "personal", title: "Personal details", description: "Contact information, password, authentication methods, and active sessions.", icon: CircleUserRound, keywords: "user name email phone password passkey language session" },
      { id: "communications", title: "Communication preferences", description: "Choose which operational, security, and product notifications you receive.", icon: Bell, keywords: "email sms push notification alert digest" },
      { id: "regional", title: "Country and currency", description: "Choose your account country and the currency used across balances, reports, and amounts.", icon: CircleDollarSign, keywords: "country region currency display money locale" },
      { id: "developers", title: "Developer settings", description: "API access, webhooks, event delivery, and developer preferences.", icon: Code2, keywords: "api webhook key developer event integration" },
    ],
  },
  {
    title: "Account settings",
    items: [
      { id: "business", title: "Business", description: "Account details, business identity, settlement accounts, currencies, and payout schedule.", icon: Building2, keywords: "business bank account settlement payout currency tax branding" },
      { id: "team", title: "Team and security", description: "Members, roles, access requests, sign-in policy, and security history.", icon: Users, keywords: "member role permission access security invite" },
      { id: "billing", title: "Plans and billing", description: "Subscription, usage, invoices, billing contacts, and payment methods.", icon: CreditCard, keywords: "plan billing fee invoice subscription usage payment method" },
      { id: "profile", title: "Organisation profile", description: "Control how your organisation appears to customers and partners.", icon: Globe2, keywords: "profile public logo support website descriptor brand" },
      { id: "compliance", title: "Compliance and documents", description: "KYC status, regulatory registrations, documents, and audit exports.", icon: FileCheck2, keywords: "kyc compliance document pci soc rbi fiu audit" },
      { id: "features", title: "Account features and previews", description: "Review enabled capabilities and opt in to controlled product previews.", icon: FlaskConical, keywords: "feature preview beta capability early access" },
    ],
  },
  {
    title: "Product settings",
    items: [
      { id: "payments", title: "Payments", description: "Payment methods, checkout preferences, routing, and transaction controls.", icon: WalletCards, keywords: "payments checkout upi card netbanking routing" },
      { id: "tax", title: "Tax", description: "Business tax details, GST preferences, invoice rules, and tax registrations.", icon: BadgeIndianRupee, keywords: "tax gst gstin invoice registration" },
      { id: "connections", title: "Financial connections", description: "Connected institutions, data permissions, and account refresh controls.", icon: Network, keywords: "financial bank connection institution permission data" },
      { id: "risk", title: "Risk controls", description: "Fraud rules, velocity limits, blocklists, reviews, and dispute automation.", icon: ShieldAlert, keywords: "risk fraud radar dispute blocklist review velocity" },
    ],
  },
];

const inputClass = "h-11 w-full rounded-xl border border-border bg-muted/25 px-3 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/60 sm:h-10 sm:text-[12px]";
const labelClass = "mb-1.5 block text-[11px] font-medium text-muted-foreground";

function ActionButton({ children, variant = "secondary", onClick, disabled = false }: { children: React.ReactNode; variant?: "primary" | "secondary" | "danger"; onClick?: () => void; disabled?: boolean }) {
  const styles = variant === "primary"
    ? "border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-400"
    : variant === "danger"
      ? "border-rose-500/25 bg-rose-500/10 text-rose-500 hover:bg-rose-500/15"
      : "border-border bg-card text-foreground hover:bg-muted";
  return <button type="button" onClick={onClick} disabled={disabled} className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-[12px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 sm:h-9 sm:text-[11px] ${styles}`}>{children}</button>;
}

function SaveButton() {
  const [saved, setSaved] = useState(false);
  function save() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }
  return <ActionButton variant="primary" onClick={save}>{saved ? <><Check size={13}/>Saved</> : "Save changes"}</ActionButton>;
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors ${checked ? "border-indigo-500 bg-indigo-500" : "border-border bg-muted"}`}>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-[17px]" : "translate-x-0.5"}`}/>
    </button>
  );
}

function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "success" | "warning" | "info" }) {
  const styles = tone === "success"
    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
    : tone === "warning"
      ? "border-amber-500/20 bg-amber-500/10 text-amber-500"
      : tone === "info"
        ? "border-indigo-500/20 bg-indigo-500/10 text-indigo-500"
        : "border-border bg-muted text-muted-foreground";
  return <span className={`status-tag ${styles}`}>{children}</span>;
}

function SectionCard({ title, description, action, children }: { title: string; description?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>
          {description && <p className="mt-0.5 max-w-2xl text-[11px] leading-relaxed text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function DetailShell({ title, description, onBack, children, badge }: { title: string; description: string; onBack: () => void; children: React.ReactNode; badge?: React.ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <div className="shrink-0 border-b border-border bg-background px-4 py-4 sm:px-6 lg:px-8">
        <button type="button" onClick={onBack} className="mb-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-500 transition-colors hover:text-indigo-400">
          <ArrowLeft size={12}/>Settings
        </button>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[20px] font-semibold text-foreground" style={{ fontFamily:"'Geist',sans-serif" }}>{title}</h1>
              {badge}
            </div>
            <p className="mt-1 text-[12px] text-muted-foreground">{description}</p>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <div className="max-w-6xl space-y-5">{children}</div>
      </div>
    </div>
  );
}

function SettingsOverview({ onOpen, isDark, onToggleTheme }: { onOpen: (id: SettingsItem["id"]) => void; isDark: boolean; onToggleTheme: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <div className="shrink-0 border-b border-border bg-background px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
        <div className="flex items-center justify-between gap-5">
          <div>
            <h1 className="text-[20px] font-semibold text-foreground" style={{ fontFamily:"'Geist',sans-serif" }}>Settings</h1>
            <p className="mt-1 text-[12px] text-muted-foreground">Configure your organisation, products, access, and operational preferences.</p>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            {isDark ? <Moon size={15} className="text-muted-foreground"/> : <Sun size={15} className="text-muted-foreground"/>}
            <span className="hidden text-[12px] font-medium text-foreground sm:inline">Theme</span>
            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
              onClick={onToggleTheme}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${isDark ? "bg-indigo-500" : "bg-muted"}`}
            >
              <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${isDark ? "translate-x-5" : "translate-x-0"}`}/>
            </button>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-9">
          {SETTINGS_GROUPS.map(group => (
            <section key={group.title}>
              <h2 className="mb-4 text-[17px] font-semibold text-foreground" style={{ fontFamily:"'Geist',sans-serif" }}>{group.title}</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {group.items.map(item => {
                  const Icon = item.icon;
                  return (
                    <button key={item.id} type="button" onClick={() => onOpen(item.id)} className="group min-h-[178px] rounded-2xl border border-border bg-card p-5 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-sm">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500 transition-colors group-hover:bg-indigo-500/15"><Icon size={19}/></span>
                      <span className="mt-5 block text-[15px] font-semibold text-foreground">{item.title}</span>
                      <span className="mt-1 block min-h-[38px] text-[12px] leading-relaxed text-muted-foreground">{item.description}</span>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-indigo-500 transition-all group-hover:gap-2.5">Manage settings <ChevronRight size={14}/></span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function PersonalDetails({ onBack }: { onBack: () => void }) {
  const [editing, setEditing] = useState(false);
  const [language, setLanguage] = useState("English (India)");
  return (
    <DetailShell title="Personal details" description="Manage your identity, sign-in methods, language, and sessions." onBack={onBack} badge={<Badge tone="info">Global setting</Badge>}>
      <SectionCard title="User" description="Your personal details are shared across every Treflo Pay organisation you can access." action={<ActionButton onClick={() => setEditing(current => !current)}><Pencil size={12}/>{editing ? "Done" : "Edit"}</ActionButton>}>
        <div className="grid gap-x-10 gap-y-4 p-5 sm:grid-cols-2">
          <div><label className={labelClass}>Full name</label><input disabled={!editing} defaultValue="Mohammad Sadur Rahman" className={`${inputClass} disabled:border-transparent disabled:bg-transparent disabled:px-0 disabled:opacity-100`}/></div>
          <div><label className={labelClass}>Email address</label><input disabled={!editing} defaultValue="rahmansaad@gmail.com" className={`${inputClass} disabled:border-transparent disabled:bg-transparent disabled:px-0 disabled:opacity-100`}/></div>
          <div><label className={labelClass}>Contact phone</label><input disabled={!editing} defaultValue="+91 98765 43210" className={`${inputClass} disabled:border-transparent disabled:bg-transparent disabled:px-0 disabled:opacity-100`}/></div>
          <div><label className={labelClass}>Backup email</label><input disabled={!editing} defaultValue="security@ardourlabs.com" className={`${inputClass} disabled:border-transparent disabled:bg-transparent disabled:px-0 disabled:opacity-100`}/></div>
        </div>
      </SectionCard>

      <SectionCard title="Password and passkeys" description="Use multiple sign-in methods to reduce account recovery risk.">
        <div className="divide-y divide-border">
          <div className="flex items-center justify-between gap-4 px-5 py-4"><div className="flex items-start gap-3"><KeyRound size={16} className="mt-0.5 text-indigo-500"/><div><p className="text-[12px] font-semibold text-foreground">Password</p><p className="mt-0.5 text-[11px] text-muted-foreground">Last changed 47 days ago</p></div></div><ActionButton>Change password</ActionButton></div>
          <div className="flex items-center justify-between gap-4 px-5 py-4"><div className="flex items-start gap-3"><ShieldCheck size={16} className="mt-0.5 text-emerald-500"/><div><div className="flex items-center gap-2"><p className="text-[12px] font-semibold text-foreground">Passkeys</p><Badge tone="success">Recommended</Badge></div><p className="mt-0.5 text-[11px] text-muted-foreground">Sign in with biometrics, a device PIN, or a hardware security key.</p></div></div><ActionButton><Plus size={12}/>Add passkey</ActionButton></div>
          <div className="flex items-center justify-between gap-4 px-5 py-4"><div className="flex items-start gap-3"><Smartphone size={16} className="mt-0.5 text-indigo-500"/><div><p className="text-[12px] font-semibold text-foreground">Two-step authentication</p><p className="mt-0.5 text-[11px] text-muted-foreground">Authenticator app ending in ••24</p></div></div><ActionButton>Manage</ActionButton></div>
        </div>
      </SectionCard>

      <SectionCard title="Language and regional format" description="Dates, numbers, and time are displayed using this preference." action={<SaveButton/>}>
        <div className="max-w-md p-5">
          <label className={labelClass}>Language</label>
          <div className="relative"><Languages size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/><select value={language} onChange={event => setLanguage(event.target.value)} className={`${inputClass} cursor-pointer pl-9`}>{["English (India)","English (United States)","हिन्दी","தமிழ்"].map(option => <option key={option}>{option}</option>)}</select></div>
        </div>
      </SectionCard>

      <SectionCard title="Active sessions" description="Devices currently signed in to your account." action={<ActionButton>Sign out other sessions</ActionButton>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-muted/35 text-[9px] font-bold uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-3">Location</th><th className="px-5 py-3">Device</th><th className="px-5 py-3">IP address</th><th className="px-5 py-3">Last active</th><th className="px-5 py-3"/></tr></thead>
            <tbody className="text-[11px]"><tr><td className="px-5 py-3 font-semibold text-foreground">Bengaluru, India</td><td className="px-5 py-3 text-muted-foreground">Chrome · macOS</td><td className="px-5 py-3 font-mono text-muted-foreground">192.168.64.164</td><td className="px-5 py-3 text-muted-foreground">Now</td><td className="px-5 py-3 text-right"><Badge tone="success">Current session</Badge></td></tr><tr className="border-t border-border"><td className="px-5 py-3 font-semibold text-foreground">Mumbai, India</td><td className="px-5 py-3 text-muted-foreground">Safari · iPhone</td><td className="px-5 py-3 font-mono text-muted-foreground">103.21.18.42</td><td className="px-5 py-3 text-muted-foreground">2 hours ago</td><td className="px-5 py-3 text-right"><button className="text-rose-500 hover:text-rose-400">Revoke</button></td></tr></tbody>
          </table>
        </div>
      </SectionCard>
    </DetailShell>
  );
}

const COMMUNICATION_GROUPS = {
  Account: ["Account status information requests", "Balance collection notices", "Fraud investigations", "Payout capability issues", "Security-related alerts"],
  "Transactions and balances": ["Payment succeeded", "Payment failed", "Refund completed", "Settlement processed", "Low wallet balance"],
  API: ["Webhook delivery failures", "API key changes", "Rate-limit warnings", "New API version available"],
  "Product updates": ["Product announcements", "Monthly platform digest", "Research and feedback invitations"],
};

function CommunicationPreferences({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<keyof typeof COMMUNICATION_GROUPS>("Account");
  const [preferences, setPreferences] = useState<Record<string, boolean>>(() => Object.fromEntries(Object.values(COMMUNICATION_GROUPS).flatMap(rows => rows.flatMap(row => [[`${row}-Email`, true], [`${row}-SMS`, false], [`${row}-Push`, row.includes("Security")]]))));
  const channels = ["Email", "SMS", "Push"];
  return (
    <DetailShell title="Communication preferences" description="Choose how Treflo Pay contacts you about account activity and product updates." onBack={onBack}>
      <div className="flex gap-1 overflow-x-auto border-b border-border">
        {(Object.keys(COMMUNICATION_GROUPS) as Array<keyof typeof COMMUNICATION_GROUPS>).map(item => <button key={item} onClick={() => setTab(item)} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-[13px] font-semibold transition-colors ${tab === item ? "border-indigo-500 text-indigo-500" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{item}</button>)}
      </div>
      <SectionCard title={tab} description="Critical compliance and security email notifications cannot be disabled.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px]">
            <thead><tr className="border-b border-border text-[10px] font-bold text-muted-foreground"><th className="px-5 py-3 text-left">Notification</th>{channels.map(channel => <th key={channel} className="w-20 px-3 py-3 text-center">{channel}</th>)}</tr></thead>
            <tbody>{COMMUNICATION_GROUPS[tab].map(row => <tr key={row} className="border-b border-border last:border-0"><td className="px-5 py-4 text-[12px] text-foreground">{row}</td>{channels.map(channel => { const key = `${row}-${channel}`; const locked = channel === "Email" && (row.includes("Security") || row.includes("status")); return <td key={channel} className="px-3 py-4 text-center"><input type="checkbox" checked={preferences[key]} disabled={locked} onChange={event => setPreferences(current => ({ ...current, [key]: event.target.checked }))} className="h-4 w-4 cursor-pointer rounded border-border accent-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"/></td>; })}</tr>)}</tbody>
          </table>
        </div>
      </SectionCard>
      <div className="flex justify-end"><SaveButton/></div>
    </DetailShell>
  );
}

const DEFAULT_REGIONAL_SETTINGS = { country:"India", currency:"INR — Indian Rupee" };

function RegionalSettings({ onBack }: { onBack: () => void }) {
  const [values, setValues] = useState(DEFAULT_REGIONAL_SETTINGS);
  const [savedValues, setSavedValues] = useState(DEFAULT_REGIONAL_SETTINGS);
  const [saved, setSaved] = useState(false);
  const hasChanges = values.country !== savedValues.country || values.currency !== savedValues.currency;

  function save() {
    if (!hasChanges) return;
    setSavedValues(values);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  }

  return (
    <DetailShell title="Country and currency" description="Manage the regional defaults used throughout your Treflo Pay account." onBack={onBack}>
      <SectionCard title="Regional preferences" description="These preferences control how countries, balances, amounts, and reports are displayed." action={<ActionButton variant="primary" onClick={save} disabled={!hasChanges}>{saved ? <><Check size={13}/>Saved</> : "Save changes"}</ActionButton>}>
        <div className="grid gap-5 p-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Country</label>
            <div className="relative">
              <MapPin size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/>
              <select value={values.country} onChange={event => setValues(current => ({...current,country:event.target.value}))} className={`${inputClass} cursor-pointer pl-9`}>
                <option>India</option>
                <option>Singapore</option>
                <option>United Arab Emirates</option>
                <option>United Kingdom</option>
                <option>United States</option>
              </select>
            </div>
            <p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">Used for regional formats and country-specific product availability.</p>
          </div>
          <div>
            <label className={labelClass}>Default currency</label>
            <div className="relative">
              <CircleDollarSign size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/>
              <select value={values.currency} onChange={event => setValues(current => ({...current,currency:event.target.value}))} className={`${inputClass} cursor-pointer pl-9`}>
                <option>INR — Indian Rupee</option>
                <option>USD — US Dollar</option>
                <option>EUR — Euro</option>
                <option>GBP — British Pound</option>
                <option>SGD — Singapore Dollar</option>
                <option>AED — UAE Dirham</option>
              </select>
            </div>
            <p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">Used as the default display currency for balances, analytics, and reports.</p>
          </div>
        </div>
        <div className="border-t border-border bg-muted/25 px-5 py-4">
          <p className="text-[11px] font-semibold text-foreground">Preview</p>
          <p className="mt-1 text-[11px] text-muted-foreground">{values.country} · {values.currency.split(" — ")[0]} · {values.currency.startsWith("INR") ? "₹1,25,000.00" : values.currency.startsWith("USD") ? "$125,000.00" : "125,000.00"}</p>
        </div>
      </SectionCard>
    </DetailShell>
  );
}

type BusinessTab = "account" | "business" | "bank" | "tax" | "branding";

const DEFAULT_ACCOUNT_DETAILS = {
  name: "Ardour Labs · Treflo Pay",
  country: "India",
  timezone: "Asia/Kolkata",
};

function BusinessAccountDetails({ kycStatus, onOpenKyc }: { kycStatus: KycStatus; onOpenKyc: () => void }) {
  const [values, setValues] = useState(DEFAULT_ACCOUNT_DETAILS);
  const [savedValues, setSavedValues] = useState(DEFAULT_ACCOUNT_DETAILS);
  const [saved, setSaved] = useState(false);
  const hasChanges = JSON.stringify(values) !== JSON.stringify(savedValues);
  const kycComplete = kycStatus === "completed";
  const kycLabel = kycStatus === "completed" ? "Verified" : kycStatus === "in_progress" ? "In progress" : kycStatus === "failed" ? "Action required" : kycStatus === "incomplete" ? "Incomplete" : "Not started";
  const verificationSteps: Array<{ name: string; description: string; status: "completed" | "in_progress" | "pending" | "action_required" }> = [
    { name:"Account created", description:"Your Treflo Pay account and workspace are active.", status:"completed" },
    { name:"Business information", description:"Legal entity and business profile details received.", status:"completed" },
    { name:"Business email", description:"Your business email address has been verified.", status:"completed" },
    { name:"Identity and business verification", description:"Verify the business and its authorised representative with Sumsub.", status:kycComplete ? "completed" : kycStatus === "in_progress" ? "in_progress" : kycStatus === "failed" ? "action_required" : "pending" },
    { name:"Bank verification", description:"Confirm the settlement bank account belongs to your business.", status:kycComplete ? "completed" : "pending" },
  ];

  function save() {
    if (!hasChanges) return;
    setSavedValues(values);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <SectionCard title="KYC status" description="Track the checks required to activate payments, payouts, settlements, and higher limits." action={<Badge tone={kycComplete ? "success" : kycStatus === "in_progress" ? "info" : "warning"}>{kycLabel}</Badge>}>
        <div className="space-y-1 p-3">
          {verificationSteps.map((step, index) => {
            const complete = step.status === "completed";
            const active = step.status === "in_progress";
            const actionRequired = step.status === "action_required";
            const statusLabel = complete ? "Done" : active ? "In progress" : actionRequired ? "Action required" : "Pending";
            return (
              <div key={step.name} className="flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted/25">
                <div className="relative flex shrink-0 flex-col items-center">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full ${complete ? "bg-emerald-500/10 text-emerald-500" : active ? "bg-indigo-500/10 text-indigo-500" : actionRequired ? "bg-rose-500/10 text-rose-500" : "bg-muted text-muted-foreground"}`}>
                    {complete ? <CheckCircle2 size={17}/> : actionRequired ? <ShieldAlert size={16}/> : <Clock size={16}/>}
                  </span>
                  {index < verificationSteps.length - 1 && <span className="absolute top-8 h-5 w-px bg-border"/>}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[12px] font-semibold text-foreground">{step.name}</p>
                    {!kycComplete && <Badge tone={complete ? "success" : active ? "info" : "warning"}>{statusLabel}</Badge>}
                  </div>
                  <p className="mt-1 text-[11px] leading-4 text-muted-foreground">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
        {!kycComplete && (
          <div className="border-t border-border bg-muted/20 p-5">
            <button type="button" onClick={onOpenKyc} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 text-[12px] font-semibold text-white transition-colors hover:bg-indigo-400">
              <ShieldCheck size={15}/>Complete business KYC
            </button>
            <p className="mt-2 text-center text-[10px] text-muted-foreground">Secure verification opens in the Sumsub business KYC dialog.</p>
          </div>
        )}
        {kycComplete && (
          <div className="border-t border-emerald-500/15 bg-emerald-500/5 p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500"><ShieldCheck size={17}/></span>
              <div><p className="text-[13px] font-semibold text-foreground">Business verification complete</p><p className="mt-1 text-[11px] leading-5 text-muted-foreground">All identity, business, email, and settlement-bank checks are approved. Payments, payouts, settlements, and higher account limits are active.</p><p className="mt-2 text-[10px] font-medium text-emerald-600">Verified on 12 August 2026</p></div>
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard title="Account details" description="Core settings used across payments, payouts, and reports." action={<ActionButton variant="primary" onClick={save} disabled={!hasChanges}>{saved ? <><Check size={13}/>Saved</> : "Save changes"}</ActionButton>}>
        <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          <div><label className={labelClass}>Account name</label><input value={values.name} onChange={event => setValues(current => ({...current,name:event.target.value}))} className={inputClass}/></div>
          <div><label className={labelClass}>Account ID</label><div className="relative"><input readOnly value="acct_TP01ARDOUR7K2" className={`${inputClass} bg-muted/50 pr-9 font-mono`}/><Copy size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"/></div></div>
          <div><label className={labelClass}>Country</label><select value={values.country} onChange={event => setValues(current => ({...current,country:event.target.value}))} className={`${inputClass} cursor-pointer`}><option>India</option><option>Singapore</option><option>United Arab Emirates</option><option>United Kingdom</option><option>United States</option></select></div>
          <div><label className={labelClass}>Time zone</label><select value={values.timezone} onChange={event => setValues(current => ({...current,timezone:event.target.value}))} className={`${inputClass} cursor-pointer`}><option>Asia/Kolkata</option><option>Asia/Singapore</option><option>Asia/Dubai</option><option>Europe/London</option><option>America/New_York</option></select></div>
        </div>
      </SectionCard>
    </div>
  );
}

function BusinessSettings({ onBack, kycStatus, onOpenKyc }: { onBack: () => void; kycStatus: KycStatus; onOpenKyc: () => void }) {
  const [tab, setTab] = useState<BusinessTab>("account");
  const tabs: Array<{ id: BusinessTab; label: string }> = [{ id:"account",label:"Account details" },{ id:"business",label:"Business details" },{ id:"bank",label:"Bank accounts and currencies" },{ id:"tax",label:"Tax details" },{ id:"branding",label:"Branding" }];
  return (
    <DetailShell title="Business" description="Manage the legal, financial, and customer-facing identity of your Treflo Pay account." onBack={onBack}>
      <div className="flex gap-1 overflow-x-auto border-b border-border" role="tablist">{tabs.map(item => <button key={item.id} onClick={() => setTab(item.id)} className={`min-h-11 whitespace-nowrap border-b-2 px-3 py-2.5 text-[13px] font-semibold ${tab === item.id ? "border-indigo-500 text-indigo-500" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{item.label}</button>)}</div>
      {tab === "account" && <BusinessAccountDetails kycStatus={kycStatus} onOpenKyc={onOpenKyc}/>}
      {tab === "business" && <SectionCard title="Registered business" description="Legal details used for compliance reviews and tax documents." action={<SaveButton/>}><div className="grid gap-4 p-5 md:grid-cols-2"><div><label className={labelClass}>Legal business name</label><input defaultValue="Ardour Labs Private Limited" className={inputClass}/></div><div><label className={labelClass}>Business type</label><select className={inputClass} defaultValue="Private limited company"><option>Private limited company</option><option>LLP</option><option>Partnership</option></select></div><div><label className={labelClass}>CIN</label><input defaultValue="U72900KA2017PTC103112" className={inputClass}/></div><div><label className={labelClass}>Registered address</label><input defaultValue="Bengaluru, Karnataka, India" className={inputClass}/></div></div></SectionCard>}
      {tab === "bank" && <BankAccounts/>}
      {tab === "tax" && <SectionCard title="Business tax information" description="Used on Treflo Pay invoices and regulatory reports." action={<SaveButton/>}><div className="grid gap-4 p-5 md:grid-cols-2"><div><label className={labelClass}>GSTIN</label><input defaultValue="29AAECA1234F1Z5" className={inputClass}/></div><div><label className={labelClass}>PAN</label><input defaultValue="AAECA1234F" className={inputClass}/></div><div><label className={labelClass}>Tax collection model</label><select className={inputClass}><option>Platform collects and remits</option><option>Merchant is responsible</option></select></div></div></SectionCard>}
      {tab === "branding" && <SectionCard title="Customer-facing branding" description="Applied to hosted payment pages, receipts, and payment links." action={<SaveButton/>}><div className="grid gap-5 p-5 md:grid-cols-[1fr_280px]"><div className="space-y-4"><div><label className={labelClass}>Display name</label><input defaultValue="Treflo Pay" className={inputClass}/></div><div><label className={labelClass}>Statement descriptor</label><input defaultValue="TREFLOPAY" className={inputClass}/></div><div><label className={labelClass}>Brand colour</label><div className="flex gap-2"><input type="color" defaultValue="#5B5CE2" className="h-10 w-12 rounded-xl border border-border bg-card p-1"/><input defaultValue="#5B5CE2" className={inputClass}/></div></div></div><div className="rounded-2xl border border-border bg-muted/30 p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Checkout preview</p><div className="mt-5 rounded-xl bg-card p-4 shadow-sm"><div className="h-2 w-20 rounded bg-indigo-500"/><p className="mt-4 text-[12px] font-bold text-foreground">Pay Ardour Labs</p><p className="mt-1 text-[18px] font-bold text-foreground">₹24,500</p><div className="mt-4 h-8 rounded-lg bg-indigo-500"/></div></div></div></SectionCard>}
    </DetailShell>
  );
}

function BankAccounts() {
  const [schedule, setSchedule] = useState("Daily");
  return (
    <div className="space-y-5">
      <SectionCard title="Settlement currencies and bank accounts" description="Attach a verified bank account for every currency you want to settle." action={<ActionButton><Plus size={12}/>Add bank account</ActionButton>}>
        <div className="overflow-x-auto"><table className="w-full min-w-[650px]"><thead className="bg-muted/35 text-[9px] font-bold uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-3 text-left">Currency</th><th className="px-5 py-3 text-left">Payout bank account</th><th className="px-5 py-3 text-left">Settlement fee</th><th/></tr></thead><tbody className="text-[11px]"><tr><td className="px-5 py-4 font-semibold text-foreground">INR <Badge tone="info">Default</Badge></td><td className="px-5 py-4 text-foreground">HDFC Bank · •••• 4821 <Badge tone="success">Verified</Badge></td><td className="px-5 py-4 text-muted-foreground">Free</td><td className="px-5 py-4 text-right"><button><MoreHorizontal size={15} className="text-muted-foreground"/></button></td></tr><tr className="border-t border-border"><td className="px-5 py-4 font-semibold text-foreground">USD</td><td className="px-5 py-4"><button className="font-semibold text-indigo-500 hover:text-indigo-400">Add a bank account</button></td><td className="px-5 py-4 text-muted-foreground">1%</td><td/></tr></tbody></table></div>
      </SectionCard>
      <SectionCard title="Payout schedule" description="Choose when available balances are automatically sent to your primary bank account." action={<SaveButton/>}><div className="flex flex-wrap gap-2 p-5">{["Daily","Weekly","Monthly","Manual"].map(option => <button key={option} onClick={() => setSchedule(option)} className={`rounded-xl border px-4 py-2 text-[11px] font-semibold transition-colors ${schedule === option ? "border-indigo-500 bg-indigo-500 text-white" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"}`}>{option}</button>)}</div></SectionCard>
      <SectionCard title="Platform balances" description="Internal financial accounts used for collections, refunds, and reserve management."><div className="px-5 py-10 text-center"><Landmark size={20} className="mx-auto text-muted-foreground"/><p className="mt-2 text-[12px] font-semibold text-foreground">No additional balances</p><p className="mt-1 text-[11px] text-muted-foreground">Balances are created when you enable a supported treasury product.</p></div></SectionCard>
    </div>
  );
}

function TeamSecurity({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState("Team");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [memberFilter, setMemberFilter] = useState<"all" | "active" | "pending" | "inactive">("all");
  const members: Array<{ name: string; email: string; role: string; lastSignIn: string; status: "active" | "pending" | "inactive" }> = [
    { name:"Mohammad Sadur Rahman", email:"rahmansaad@gmail.com", role:"Owner", lastSignIn:"Now", status:"active" as const },
    { name:"Ananya Rao", email:"ananya@ardourlabs.com", role:"Administrator", lastSignIn:"Yesterday", status:"active" as const },
    { name:"Rishi Mehta", email:"rishi@ardourlabs.com", role:"Developer", lastSignIn:"3 days ago", status:"active" as const },
    { name:"Kavya Nair", email:"kavya@ardourlabs.com", role:"Viewer", lastSignIn:"Invitation sent 2 days ago", status:"pending" as const },
  ];
  const filterCards: Array<{ id: typeof memberFilter; label: string; count: number }> = [
    { id:"all", label:"All members", count:members.length },
    { id:"active", label:"Active", count:members.filter(member => member.status === "active").length },
    { id:"pending", label:"Pending invites", count:members.filter(member => member.status === "pending").length },
    { id:"inactive", label:"Inactive", count:members.filter(member => member.status === "inactive").length },
  ];
  const visibleMembers = memberFilter === "all" ? members : members.filter(member => member.status === memberFilter);
  return (
    <DetailShell title="Team and security" description="Control who can access your organisation and how privileged actions are protected." onBack={onBack}>
      <div className="flex gap-1 border-b border-border">{["Team","Roles","Security history","Access requests"].map(item => <button key={item} onClick={() => setTab(item)} className={`border-b-2 px-3 py-2.5 text-[13px] font-semibold ${tab === item ? "border-indigo-500 text-indigo-500" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{item}</button>)}</div>
      {tab === "Team" ? (
        <>
          <div className="grid gap-2 sm:grid-cols-4">
            {filterCards.map(card => (
              <button
                key={card.id}
                type="button"
                onClick={() => setMemberFilter(card.id)}
                aria-pressed={memberFilter === card.id}
                className={`rounded-xl border p-3 text-left transition-all hover:border-indigo-500/40 hover:bg-indigo-500/5 ${memberFilter === card.id ? "border-indigo-500 bg-indigo-500/5 shadow-sm" : "border-border bg-card"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-[11px] font-medium ${memberFilter === card.id ? "text-indigo-500" : "text-muted-foreground"}`}>{card.label}</p>
                  {memberFilter === card.id && <Check size={12} className="text-indigo-500"/>}
                </div>
                <p className="mt-1 text-[18px] font-bold text-foreground">{card.count}</p>
              </button>
            ))}
          </div>
          <SectionCard title={filterCards.find(card => card.id === memberFilter)?.label || "Members"} description={`${visibleMembers.length} ${visibleMembers.length === 1 ? "member" : "members"} shown`} action={<div className="flex gap-2"><ActionButton onClick={() => exportSettingsCsv("team-members.csv", ["Name","Email","Role","Status","Last sign-in"], visibleMembers.map(member => [member.name,member.email,member.role,member.status,member.lastSignIn]))}><Download size={12}/>Export CSV</ActionButton><ActionButton variant="primary" onClick={() => setInviteOpen(true)}><UserPlus size={12}/>Add member</ActionButton></div>}>
            {visibleMembers.length ? (
              <div className="overflow-x-auto"><table className="w-full min-w-[760px]"><thead className="bg-muted/35 text-[9px] font-bold uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-3 text-left">Name</th><th className="px-5 py-3 text-left">Email</th><th className="px-5 py-3 text-left">Role</th><th className="px-5 py-3 text-left">Status</th><th className="px-5 py-3 text-left">Last sign-in</th><th/></tr></thead><tbody className="text-[11px]">{visibleMembers.map((member,index) => <tr key={member.email} className="border-t border-border first:border-0"><td className="px-5 py-4 font-semibold text-foreground">{member.name} {member.email === "rahmansaad@gmail.com" && <Badge tone="info">You</Badge>}</td><td className="px-5 py-4 text-muted-foreground">{member.email}</td><td className="px-5 py-4"><Badge>{member.role}</Badge></td><td className="px-5 py-4"><Badge tone={member.status === "active" ? "success" : "warning"}>{member.status === "active" ? "Active" : "Pending"}</Badge></td><td className="px-5 py-4 text-muted-foreground">{member.lastSignIn}</td><td className="px-5 py-4 text-right"><button aria-label={`Actions for ${member.name}`}><MoreHorizontal size={15} className="text-muted-foreground"/></button></td></tr>)}</tbody></table></div>
            ) : (
              <div className="px-5 py-12 text-left"><Users size={20} className="text-muted-foreground"/><p className="mt-3 text-[12px] font-semibold text-foreground">No inactive members</p><p className="mt-1 text-[11px] text-muted-foreground">Members who lose access or remain inactive will appear in this view.</p></div>
            )}
          </SectionCard>
        </>
      ) : (
        <GenericOperationalPanel tab={tab}/>
      )}
      {inviteOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"><div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl"><div className="flex items-start justify-between"><div><h2 className="text-[16px] font-bold text-foreground">Invite a team member</h2><p className="mt-1 text-[11px] text-muted-foreground">Invite someone and assign the minimum access they need.</p></div><button onClick={() => setInviteOpen(false)}><X size={16} className="text-muted-foreground"/></button></div><div className="mt-5 space-y-4"><div><label className={labelClass}>Work email</label><input placeholder="name@company.com" className={inputClass}/></div><div><label className={labelClass}>Role</label><select className={inputClass}><option>Viewer</option><option>Developer</option><option>Administrator</option></select></div><div className="flex justify-end gap-2"><ActionButton onClick={() => setInviteOpen(false)}>Cancel</ActionButton><ActionButton variant="primary" onClick={() => setInviteOpen(false)}>Send invitation</ActionButton></div></div></div></div>}
    </DetailShell>
  );
}

function GenericOperationalPanel({ tab }: { tab: string }) {
  const content: Record<string, Array<[string,string,string]>> = {
    Roles: [["Owner","Full access, billing ownership, and organisation deletion.","1 member"],["Administrator","Manage products, users, and operational settings.","1 member"],["Developer","API keys, webhooks, logs, and sandbox resources.","1 member"],["Viewer","Read-only access to reporting and operations.","1 member"]],
    "Security history": [["Successful sign-in","Chrome on macOS · Bengaluru","Today, 10:42"],["Role changed","Rishi Mehta changed to Developer","28 Jul, 16:20"],["API key rotated","Live secret key rotated by Mohammad","12 Jun, 09:15"]],
    "Access requests": [["No pending access requests","New requests will appear here for review.","Up to date"]],
  };
  return <SectionCard title={tab} description={tab === "Roles" ? "Reusable permission bundles make access consistent as your team grows." : "Review security-sensitive activity and pending access decisions."}>{content[tab]?.map(([title,desc,meta], index) => <div key={title} className={`flex items-center justify-between gap-4 px-5 py-4 ${index ? "border-t border-border" : ""}`}><div><p className="text-[12px] font-semibold text-foreground">{title}</p><p className="mt-0.5 text-[11px] text-muted-foreground">{desc}</p></div><span className="text-[10px] text-muted-foreground">{meta}</span></div>)}</SectionCard>;
}

function BillingPlans({ onBack }: { onBack: () => void }) {
  const invoices = [["INV-2026-007","Jul 2026","₹9,438.82"],["INV-2026-006","Jun 2026","₹9,438.82"],["INV-2026-005","May 2026","₹9,438.82"]];
  return (
    <DetailShell title="Plans and billing" description="Manage subscription costs, payment methods, invoices, and usage." onBack={onBack}>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <SectionCard title="Growth plan" description="Designed for growing payment teams with automation and API access." action={<Badge tone="success">Active</Badge>}><div className="p-5"><div className="flex items-end gap-1"><span className="text-[27px] font-bold text-foreground">₹7,999</span><span className="pb-1 text-[11px] text-muted-foreground">/ month</span></div><div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">{[["Transactions","68,421","100,000"],["Team seats","4","15"],["Webhooks","8","25"]].map(([label,value,limit]) => <div key={label}><p className="text-[10px] text-muted-foreground">{label}</p><p className="mt-1 text-[12px] font-semibold text-foreground">{value} <span className="font-normal text-muted-foreground">/ {limit}</span></p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-indigo-500" style={{ width:`${Math.min(100, Number(value.replace(",","")) / Number(limit.replace(",","")) * 100)}%` }}/></div></div>)}</div><div className="mt-5 flex gap-2"><ActionButton variant="primary">Change plan</ActionButton><ActionButton>Compare plans</ActionButton></div></div></SectionCard>
        <SectionCard title="Payment method" description="Used for recurring subscription charges."><div className="p-5"><div className="flex items-center gap-3 rounded-xl border border-border bg-muted/25 p-3"><CreditCard size={18} className="text-indigo-500"/><div className="flex-1"><p className="text-[12px] font-semibold text-foreground">Visa ending 4242</p><p className="text-[10px] text-muted-foreground">Expires 09/29</p></div><Badge tone="success">Default</Badge></div><ActionButton><Pencil size={12}/>Update method</ActionButton></div></SectionCard>
      </div>
      <SectionCard title="Invoices" description="Download tax invoices and review payment status." action={<ActionButton onClick={() => exportSettingsCsv("treflo-invoices.csv", ["Invoice","Billing period","Amount","Status"], invoices.map(row => [...row,"Paid"]))}><Download size={12}/>Export all</ActionButton>}><div className="overflow-x-auto"><table className="w-full min-w-[650px]"><thead className="bg-muted/35 text-[9px] font-bold uppercase tracking-wider text-muted-foreground"><tr><th className="px-5 py-3 text-left">Invoice</th><th className="px-5 py-3 text-left">Billing period</th><th className="px-5 py-3 text-left">Amount</th><th className="px-5 py-3 text-left">Status</th><th/></tr></thead><tbody>{invoices.map(row => <tr key={row[0]} className="border-t border-border first:border-0 text-[11px]"><td className="px-5 py-4 font-mono text-foreground">{row[0]}</td><td className="px-5 py-4 text-muted-foreground">{row[1]}</td><td className="px-5 py-4 font-semibold text-foreground">{row[2]}</td><td className="px-5 py-4"><Badge tone="success">Paid</Badge></td><td className="px-5 py-4 text-right"><button onClick={() => exportSettingsCsv(`${row[0]}.csv`, ["Invoice","Billing period","Amount","Status"], [[row[0],row[1],row[2],"Paid"]])} className="font-semibold text-indigo-500 hover:text-indigo-400">Download</button></td></tr>)}</tbody></table></div></SectionCard>
    </DetailShell>
  );
}

function DeveloperSettings({ onBack }: { onBack: () => void }) {
  const [testMode, setTestMode] = useState(true);
  return (
    <DetailShell title="Developer settings" description="Configure API access, event delivery, and integration defaults." onBack={onBack}>
      <SectionCard title="Developer environment" description="Test mode uses isolated data and never moves real funds." action={<Toggle checked={testMode} onChange={setTestMode} label="Test mode"/>}><div className="grid gap-4 p-5 md:grid-cols-2"><div><label className={labelClass}>Default API version</label><select className={inputClass}><option>2026-07-15</option><option>2026-04-01</option></select></div><div><label className={labelClass}>Request log retention</label><select className={inputClass}><option>30 days</option><option>90 days</option></select></div></div></SectionCard>
      <SectionCard title="API keys" description="Authenticate server-side requests. Never expose secret keys in client applications." action={<ActionButton variant="primary"><Plus size={12}/>Create key</ActionButton>}><div className="divide-y divide-border">{[["Publishable key","pk_live_••••••••c83a","Used in client-side payment experiences"],["Secret key","sk_live_••••••••91fd","Full server-side API access"]].map(([name,key,desc]) => <div key={name} className="flex items-center gap-4 px-5 py-4"><KeyRound size={15} className="text-indigo-500"/><div className="min-w-0 flex-1"><p className="text-[12px] font-semibold text-foreground">{name}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{desc}</p></div><code className="hidden rounded-lg bg-muted px-2 py-1 text-[10px] text-foreground sm:block">{key}</code><button><Eye size={14} className="text-muted-foreground"/></button><button><Copy size={14} className="text-muted-foreground"/></button></div>)}</div></SectionCard>
      <SectionCard title="Webhook endpoints" description="Receive signed event notifications from Treflo Pay." action={<ActionButton><Plus size={12}/>Add endpoint</ActionButton>}><div className="flex items-center gap-4 px-5 py-4"><span className="h-2 w-2 rounded-full bg-emerald-500"/><div className="min-w-0 flex-1"><p className="truncate text-[12px] font-semibold text-foreground">https://api.ardourlabs.com/webhooks/treflo</p><p className="mt-0.5 text-[10px] text-muted-foreground">12 events · Last delivery succeeded 3 minutes ago</p></div><Badge tone="success">Healthy</Badge><button><MoreHorizontal size={15} className="text-muted-foreground"/></button></div></SectionCard>
    </DetailShell>
  );
}

function ComplianceSettings({ onBack }: { onBack: () => void }) {
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
  const documents = [
    { name:"PAN card", reference:"AAECA1234F", uploaded:"12 Jan 2026", file:"ardour-labs-pan.pdf", size:"684 KB" },
    { name:"Aadhaar card", reference:"•••• •••• 4821", uploaded:"12 Jan 2026", file:"director-aadhaar.pdf", size:"1.2 MB" },
    { name:"GST registration certificate", reference:"29AAECA1234F1Z5", uploaded:"12 Jan 2026", file:"gst-registration.pdf", size:"942 KB" },
    { name:"Certificate of Incorporation", reference:"U72900KA2017PTC103112", uploaded:"12 Jan 2026", file:"certificate-of-incorporation.pdf", size:"1.8 MB" },
    { name:"Income Tax registration certificate", reference:"TAN BLRA12345B", uploaded:"18 Jan 2026", file:"tax-registration.pdf", size:"756 KB" },
    { name:"FIU-IND VDA registration", reference:"FIU-IND registered", uploaded:"04 Apr 2026", file:"fiu-ind-registration.pdf", size:"1.1 MB" },
    { name:"Bank account proof", reference:"HDFC Bank · •••• 4821", uploaded:"12 Jan 2026", file:"cancelled-cheque.pdf", size:"532 KB" },
  ];
  return (
    <DetailShell title="Compliance and documents" description="View the KYC and regulatory documents submitted during onboarding and subsequent reviews." onBack={onBack} badge={<Badge tone="success">{documents.length} documents on file</Badge>}>
      <div className="grid gap-4 md:grid-cols-3">{[["Business verification","Complete","All KYC checks passed"],["PCI DSS","Compliant","Level 1"],["SOC 2 Type II","Current","Valid until May 2027"]].map(([label,value,meta]) => <div key={label} className="rounded-2xl border border-border bg-card p-4"><div className="flex items-center justify-between"><FileCheck2 size={16} className="text-emerald-500"/><Badge tone="success">Verified</Badge></div><p className="mt-4 text-[11px] text-muted-foreground">{label}</p><p className="mt-1 text-[18px] font-bold text-foreground">{value}</p><p className="mt-1 text-[10px] text-muted-foreground">{meta}</p></div>)}</div>
      <SectionCard title="KYC document repository" description="Every document submitted during KYC is stored here. Documents are encrypted, read-only, and access is logged.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px]">
            <thead className="bg-muted/35 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
              <tr><th className="px-5 py-3 text-left">Document</th><th className="px-5 py-3 text-left">Reference</th><th className="px-5 py-3 text-left">Uploaded</th><th className="px-5 py-3 text-left">File</th><th className="px-5 py-3 text-left">Status</th><th/></tr>
            </thead>
            <tbody>
              {documents.map(document => (
                <tr key={document.name} className="border-t border-border first:border-0">
                  <td className="px-5 py-4"><div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10"><FileCheck2 size={14} className="text-indigo-500"/></span><span className="text-[12px] font-semibold text-foreground">{document.name}</span></div></td>
                  <td className="px-5 py-4 text-[11px] text-muted-foreground">{document.reference}</td>
                  <td className="px-5 py-4 text-[11px] text-muted-foreground">{document.uploaded}</td>
                  <td className="px-5 py-4"><p className="text-[11px] text-foreground">{document.file}</p><p className="mt-0.5 text-[9px] text-muted-foreground">{document.size}</p></td>
                  <td className="px-5 py-4"><Badge tone="success">Verified</Badge></td>
                  <td className="px-5 py-4"><div className="flex justify-end gap-1"><button type="button" onClick={() => setSelectedDocument(document.name)} className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[10px] font-semibold text-indigo-500 transition-colors hover:bg-indigo-500/10"><Eye size={12}/>View</button><button type="button" onClick={() => exportSettingsCsv(document.file.replace(/\.pdf$/i,".csv"), ["Document","Reference","Uploaded","File","Size","Status"], [[document.name,document.reference,document.uploaded,document.file,document.size,"Verified"]])} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" aria-label={`Download ${document.name}`}><Download size={13}/></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
      <SectionCard title="Audit exports" description="Generate an evidence package for internal review or external auditors."><div className="flex flex-wrap items-center justify-between gap-4 p-5"><div><p className="text-[12px] font-semibold text-foreground">Compliance evidence package</p><p className="mt-0.5 text-[11px] text-muted-foreground">Includes verification history, current documents, and access logs.</p></div><ActionButton onClick={() => exportSettingsCsv("compliance-evidence-package.csv", ["Document","Reference","Uploaded","File","Size","Status"], documents.map(document => [document.name,document.reference,document.uploaded,document.file,document.size,"Verified"]))}><Download size={12}/>Generate export</ActionButton></div></SectionCard>
      {selectedDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="flex h-[82vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div><h2 className="text-[15px] font-bold text-foreground">{selectedDocument}</h2><p className="mt-0.5 text-[10px] text-muted-foreground">Verified KYC document · Read-only</p></div>
              <div className="flex gap-2"><ActionButton><Download size={12}/>Download</ActionButton><button type="button" onClick={() => setSelectedDocument(null)} className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><X size={16}/></button></div>
            </div>
            <div className="flex-1 overflow-y-auto bg-muted/45 p-8">
              <div className="mx-auto min-h-full max-w-2xl rounded-sm bg-white p-10 text-slate-900 shadow-xl">
                <div className="flex items-start justify-between border-b border-slate-200 pb-6"><div><p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600">Treflo Pay KYC Record</p><h3 className="mt-2 text-[24px] font-bold">{selectedDocument}</h3></div><CheckCircle2 size={28} className="text-emerald-500"/></div>
                <div className="mt-8 grid grid-cols-2 gap-6 text-[12px]"><div><p className="text-slate-500">Legal entity</p><p className="mt-1 font-semibold">Ardour Labs Private Limited</p></div><div><p className="text-slate-500">Verification status</p><p className="mt-1 font-semibold text-emerald-600">Verified</p></div><div><p className="text-slate-500">Document type</p><p className="mt-1 font-semibold">{selectedDocument}</p></div><div><p className="text-slate-500">Account ID</p><p className="mt-1 font-mono">acct_TP01ARDOUR7K2</p></div></div>
                <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-20 text-center"><FileCheck2 size={30} className="mx-auto text-slate-400"/><p className="mt-3 text-[12px] font-semibold text-slate-600">Secure document preview</p><p className="mt-1 text-[10px] text-slate-400">Document contents are protected and access to this preview is recorded.</p></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DetailShell>
  );
}

const FEATURE_ROWS = [
  ["Smart payment routing","Automatically route transactions using success rate, cost, and availability.","Enabled"],
  ["Instant settlements","Request eligible settlements outside your regular payout schedule.","Enabled"],
  ["AI reconciliation assistant","Suggest matches for ambiguous bank transfers and ledger entries.","Preview"],
  ["Multi-entity reporting","Consolidated reporting across related legal entities.","Preview"],
];

function FeatureSettings({ onBack }: { onBack: () => void }) {
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() => Object.fromEntries(FEATURE_ROWS.map(([name,,status]) => [name,status === "Enabled"])));
  return <DetailShell title="Account features and previews" description="Review capabilities and control access to pre-release product experiences." onBack={onBack}><SectionCard title="Available capabilities" description="Preview features may change before general availability."><div className="divide-y divide-border">{FEATURE_ROWS.map(([name,desc,status]) => <div key={name} className="flex items-center justify-between gap-5 px-5 py-4"><div><div className="flex items-center gap-2"><p className="text-[12px] font-semibold text-foreground">{name}</p>{status === "Preview" && <Badge tone="info">Preview</Badge>}</div><p className="mt-0.5 text-[11px] text-muted-foreground">{desc}</p></div><Toggle checked={enabled[name]} onChange={value => setEnabled(current => ({...current,[name]:value}))} label={name}/></div>)}</div></SectionCard><div className="flex justify-end"><SaveButton/></div></DetailShell>;
}

function OrganisationProfile({ onBack }: { onBack: () => void }) {
  return <DetailShell title="Organisation profile" description="Manage the verified profile shown to customers, partners, and connected businesses." onBack={onBack}><SectionCard title="Public profile" description="Keep support and business information accurate to build customer trust." action={<SaveButton/>}><div className="grid gap-4 p-5 md:grid-cols-2"><div><label className={labelClass}>Display name</label><input defaultValue="Treflo Pay" className={inputClass}/></div><div><label className={labelClass}>Website</label><input defaultValue="https://www.ardourlabs.com" className={inputClass}/></div><div><label className={labelClass}>Support email</label><input defaultValue="support@ardourlabs.com" className={inputClass}/></div><div><label className={labelClass}>Support phone</label><input defaultValue="+91 80 4567 8900" className={inputClass}/></div><div className="md:col-span-2"><label className={labelClass}>Business description</label><textarea defaultValue="Secure payment operations for modern businesses." className="min-h-24 w-full rounded-xl border border-border bg-muted/25 p-3 text-[12px] text-foreground outline-none focus:border-foreground/60"/></div></div></SectionCard><SectionCard title="Verification signals" description="These details are shown only after verification."><div className="grid gap-3 p-5 sm:grid-cols-3">{[["Legal name","Verified"],["Website ownership","Verified"],["Support contact","Verified"]].map(([label,status]) => <div key={label} className="rounded-xl border border-border bg-muted/20 p-3"><CheckCircle2 size={15} className="text-emerald-500"/><p className="mt-3 text-[11px] font-semibold text-foreground">{label}</p><p className="mt-0.5 text-[10px] text-emerald-500">{status}</p></div>)}</div></SectionCard></DetailShell>;
}

function ProductSettings({ type, onBack }: { type: "payments" | "tax" | "connections" | "risk"; onBack: () => void }) {
  const config = {
    payments: { title:"Payments", description:"Configure payment acceptance, routing, and checkout defaults.", icon:WalletCards, sections:[["Payment methods","UPI, cards, net banking, and wallets","4 enabled"],["Smart routing","Optimise gateway selection for reliability and cost","Enabled"],["Capture behaviour","Automatically capture authorised payments","Automatic"],["Customer authentication","Apply risk-based 3DS and step-up verification","Adaptive"]] },
    tax: { title:"Tax", description:"Manage GST registrations, tax calculation, and invoice behaviour.", icon:BadgeIndianRupee, sections:[["GST registration","Karnataka · 29AAECA1234F1Z5","Verified"],["Tax calculation","Calculate GST using customer and supply location","Enabled"],["Invoice numbering","FY26-27 · Sequential numbering","Configured"],["Tax reports","Monthly GSTR-compatible export","Ready"]] },
    connections: { title:"Financial connections", description:"Manage connected institutions and the financial data they can share.", icon:Network, sections:[["HDFC Bank","Balances and transactions · •••• 4821","Healthy"],["Data refresh","Refresh balances every 6 hours","Automatic"],["Consent management","Customer financial-data permissions","Configured"],["Connection logs","Monitor refresh failures and consent events","View logs"]] },
    risk: { title:"Risk controls", description:"Set fraud controls that balance conversion, loss prevention, and review workload.", icon:ShieldAlert, sections:[["Risk evaluation","Machine-learning risk scoring on every payment","Enabled"],["Velocity limits","5 custom rules across cards and UPI","Active"],["Blocklists","42 blocked identifiers","Updated"],["Manual review","Payments above configured risk threshold","Required"]] },
  }[type];
  const [states, setStates] = useState<Record<string, boolean>>(() => Object.fromEntries(config.sections.map(section => [section[0], true])));
  const Icon = config.icon;
  return (
    <DetailShell title={config.title} description={config.description} onBack={onBack}>
      <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-5"><div className="flex items-start gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10"><Icon size={17} className="text-indigo-500"/></span><div><p className="text-[13px] font-bold text-foreground">{config.title} is configured for production</p><p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">Changes apply to new activity. Existing transactions and records keep the configuration captured when they were created.</p></div></div></div>
      <SectionCard title={`${config.title} controls`} description="Organisation-level defaults can be overridden only by users with administrator access."><div className="divide-y divide-border">{config.sections.map(([name,desc,status]) => <div key={name} className="flex items-center justify-between gap-5 px-5 py-4"><div><div className="flex items-center gap-2"><p className="text-[12px] font-semibold text-foreground">{name}</p><Badge tone="success">{status}</Badge></div><p className="mt-0.5 text-[11px] text-muted-foreground">{desc}</p></div><Toggle checked={states[name]} onChange={value => setStates(current => ({...current,[name]:value}))} label={name}/></div>)}</div></SectionCard>
      <div className="flex justify-end"><SaveButton/></div>
    </DetailShell>
  );
}

export function SettingsPage({ initialView = "overview", navigationKey = 0, kycStatus = "pending", onOpenKyc = () => {}, isDark = false, onToggleTheme = () => {} }: { initialView?: SettingsView; navigationKey?: number; kycStatus?: KycStatus; onOpenKyc?: () => void; isDark?: boolean; onToggleTheme?: () => void }) {
  const [view, setView] = useState<SettingsView>(initialView);
  useEffect(() => setView(initialView), [initialView, navigationKey]);
  if (view === "overview") return <SettingsOverview onOpen={setView} isDark={isDark} onToggleTheme={onToggleTheme}/>;
  const onBack = () => setView("overview");
  if (view === "personal") return <PersonalDetails onBack={onBack}/>;
  if (view === "communications") return <CommunicationPreferences onBack={onBack}/>;
  if (view === "regional") return <RegionalSettings onBack={onBack}/>;
  if (view === "developers") return <DeveloperSettings onBack={onBack}/>;
  if (view === "business") return <BusinessSettings onBack={onBack} kycStatus={kycStatus} onOpenKyc={onOpenKyc}/>;
  if (view === "team") return <TeamSecurity onBack={onBack}/>;
  if (view === "billing") return <BillingPlans onBack={onBack}/>;
  if (view === "profile") return <OrganisationProfile onBack={onBack}/>;
  if (view === "compliance") return <ComplianceSettings onBack={onBack}/>;
  if (view === "features") return <FeatureSettings onBack={onBack}/>;
  return <ProductSettings type={view} onBack={onBack}/>;
}
