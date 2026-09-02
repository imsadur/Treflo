import { useState, useRef, useEffect, createContext, useContext } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import {
  LayoutDashboard, CreditCard, ArrowLeftRight, Users, Link,
  QrCode, RotateCcw, Layers, ArrowDownCircle, FileText,
  BarChart2, Code2, UserPlus, Settings, ChevronDown, Search,
  Plus, Bell, HelpCircle, Wallet, TrendingUp,
  CheckCircle2, Clock, ShieldCheck, ArrowUpRight, ArrowDownRight,
  MoreHorizontal, LogOut, ChevronRight, IndianRupee, BarChart3,
  MessageSquare, SlidersHorizontal, Download, Filter,
  CircleUserRound, Building2, BadgeCheck, AlertTriangle,
  X, Copy, Eye, EyeOff, Globe, Key, Terminal, ExternalLink,
  Smartphone, FileBarChart, PieChart as PieChartIcon,
  CheckSquare, Banknote, Activity, Shield, Mail, Phone,
  MapPin, Calendar, RefreshCw, QrCode as QrCodeIcon,
  Zap, Package, Star, Archive, WalletCards,
  ArrowDownToLine, Bot, Send, Trash2, Upload, Server,
  Network, Webhook, AlertCircle, Check, ArrowLeft, ArrowUpDown,
  Menu, PanelRightOpen, Sun, Moon,
} from "lucide-react";
import trefloPayDarkLogo from "../../trefloPayLogo.svg";
import trefloPayLightLogo from "../../trefloPayLogo_LM.svg";
import trefloIcon from "../assets/treflo_icon.svg";
import { SettingsPage as SettingsExperiencePage, type SettingsView } from "./settings/SettingsPage";
import { OnOffRampPage } from "./onramp/OnOffRampPage";
import { QRCodeSVG } from "qrcode.react";
import {
  type KycStatus,
  type OnboardingState,
  DEFAULT_ONBOARDING_STATE,
  ONBOARDING_STORAGE_KEY,
  normalizeKycStatus,
  readOnboardingState,
  updateStoredOnboardingState,
  writeOnboardingState,
} from "./auth/onboardingState";

// ─────────────────────────────────────────────────────────────────────────────
// THEME CONTEXT
// ─────────────────────────────────────────────────────────────────────────────

const ThemeCtx = createContext({ isDark: true });
const useTheme = () => useContext(ThemeCtx);
const THEME_STORAGE_KEY = "treflopay_theme";

const LIGHT_VARS: Record<string, string> = {
  "--background":            "#F7F8FA",
  "--foreground":            "#171A21",
  "--card":                  "#FFFFFF",
  "--card-foreground":       "#171A21",
  "--popover":               "#FFFFFF",
  "--popover-foreground":    "#171A21",
  "--primary":               "#5B5CE2",
  "--primary-foreground":    "#FFFFFF",
  "--secondary":             "#F1F3F6",
  "--secondary-foreground":  "#171A21",
  "--muted":                 "#F1F3F6",
  "--muted-foreground":      "#667085",
  "--accent":                "#5B5CE2",
  "--accent-foreground":     "#FFFFFF",
  "--destructive":           "#EF4444",
  "--destructive-foreground":"#FFFFFF",
  "--border":                "#E1E5EA",
  "--ring":                  "#5B5CE2",
  "--brand":                 "#5B5CE2",
  "--brand-hover":           "#7677EB",
  "--brand-strong":          "#494AC8",
  "--link":                  "#4F5BD5",
  "--table-header":          "#F7F8FA",
  "--row-hover":             "rgba(23,26,33,0.025)",
  "--input":                 "#C9D0D8",
  "--input-background":      "#FFFFFF",
  "--sidebar":               "#FFFFFF",
  "--sidebar-foreground":    "#171A21",
  "--sidebar-primary":       "#5B5CE2",
  "--sidebar-accent":        "rgba(91,92,226,0.08)",
  "--sidebar-accent-foreground":"#494AC8",
  "--sidebar-border":        "#E1E5EA",
  "--sidebar-ring":          "#5B5CE2",
};

// ─────────────────────────────────────────────────────────────────────────────
// NAVIGATION CONFIG
// ─────────────────────────────────────────────────────────────────────────────

type PageId =
  | "dashboard" | "wallet" | "wallet-add-money" | "on-off-ramp" | "payin" | "payments" | "transactions" | "customers"
  | "payment-links" | "qr-payments" | "bulk-payout" | "bulk-payout-new" | "bulk-payout-detail" | "refunds"
  | "settlements" | "payouts" | "reports" | "report-detail" | "analytics"
  | "api-keys" | "webhooks-ip" | "developers"
  | "team" | "settings" | "help";

type NavLeaf = {
  id: PageId;
  label: string;
  Icon: typeof LayoutDashboard;
  badge?: number;
};

type NavParent = {
  id: "payments-menu";
  label: string;
  Icon: typeof LayoutDashboard;
  children: NavLeaf[];
};

const NAV_GROUPS: Array<{ label?: string; items: Array<NavLeaf | NavParent> }> = [
  {
    items: [
      { id: "dashboard"    as PageId, label: "Dashboard",      Icon: LayoutDashboard },
      { id: "wallet"       as PageId, label: "Wallet",          Icon: Wallet          },
      { id: "on-off-ramp"  as PageId, label: "On / Off Ramp",  Icon: ArrowLeftRight  },
      { id: "bulk-payout"  as PageId, label: "Bulk Payout",    Icon: Banknote        },
      { id: "payin"        as PageId, label: "Payin",           Icon: ArrowDownToLine },
      { id: "payouts"      as PageId, label: "Payouts",         Icon: ArrowDownCircle },
      {
        id: "payments-menu",
        label: "Payments",
        Icon: CreditCard,
        children: [
          { id: "payments", label: "Payment", Icon: CreditCard, badge: 4 },
          { id: "payment-links", label: "Payment Links", Icon: Link },
          { id: "refunds", label: "Refunds", Icon: RotateCcw, badge: 2 },
          { id: "settlements", label: "Settlements", Icon: Layers },
          { id: "qr-payments", label: "QR Payments", Icon: QrCode },
        ],
      },
      { id: "customers"    as PageId, label: "Customers",       Icon: Users },
    ],
  },
  {
    label: "Reports & Settings",
    items: [
      { id: "transactions" as PageId, label: "Transactions", Icon: ArrowLeftRight },
      { id: "reports"      as PageId, label: "Reports",      Icon: FileText       },
      { id: "analytics"    as PageId, label: "Analytics",    Icon: BarChart2      },
      { id: "settings" as PageId, label: "Settings", Icon: Settings },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// MOCK DATA
// ─────────────────────────────────────────────────────────────────────────────

type OverviewRange = "Daily" | "Weekly" | "Monthly";
type ComparisonRange = "Last week" | "Last month" | "Last year";
type OverviewMetric = {
  id: string;
  label: string;
  Icon: typeof BarChart3;
  format: "currencyCr" | "count" | "percent";
  changeMode: "percent" | "points";
  favorable: "higher" | "lower";
  values: Record<OverviewRange, number | null>;
  changes: Record<ComparisonRange, number>;
};

const OVERVIEW_METRICS: OverviewMetric[] = [
  { id:"gpv", label:"Gross payment volume", Icon:BarChart3, format:"currencyCr", changeMode:"percent", favorable:"higher", values:{Daily:8.2,Weekly:49.8,Monthly:211.4}, changes:{"Last week":11.2,"Last month":14.6,"Last year":32.4} },
  { id:"transactions", label:"Payment transactions", Icon:ArrowLeftRight, format:"count", changeMode:"percent", favorable:"higher", values:{Daily:24682,Weekly:151406,Monthly:628940}, changes:{"Last week":7.6,"Last month":12.3,"Last year":28.7} },
  { id:"success", label:"Successful payments", Icon:ShieldCheck, format:"percent", changeMode:"points", favorable:"higher", values:{Daily:98.8,Weekly:98.6,Monthly:98.4}, changes:{"Last week":0.4,"Last month":0.6,"Last year":1.2} },
  { id:"refund-rate", label:"Refund rate", Icon:RotateCcw, format:"percent", changeMode:"points", favorable:"lower", values:{Daily:1.6,Weekly:1.7,Monthly:1.8}, changes:{"Last week":-0.3,"Last month":-0.5,"Last year":-0.8} },
  { id:"settled", label:"Settled amount", Icon:CheckCircle2, format:"currencyCr", changeMode:"percent", favorable:"higher", values:{Daily:7.8,Weekly:46.3,Monthly:196.8}, changes:{"Last week":9.3,"Last month":12.8,"Last year":29.6} },
  { id:"pending-settlements", label:"Pending settlements", Icon:Clock, format:"currencyCr", changeMode:"percent", favorable:"lower", values:{Daily:0.22,Weekly:0.64,Monthly:1.18}, changes:{"Last week":-4.1,"Last month":-8.6,"Last year":-18.2} },
];

const WALLET_METRIC_CARDS = [
  { id: "wallet-loaded", label: "This month loaded", value: 1850000 as number | null, badge: "12.4%", direction: "up", tone: "success", Icon: ArrowDownToLine, comparison: "vs ₹16,45,000 last month" },
  { id: "wallet-spent", label: "This month spent", value: 416300 as number | null, badge: "8.1%", direction: "down", tone: "info", Icon: WalletCards, comparison: "vs ₹4,53,000 last month" },
  { id: "wallet-settlement", label: "Next settlement", value: 84392 as number | null, badge: "Scheduled", direction: "none", tone: "info", Icon: Clock, comparison: "Expected 1 Sep · HDFC •••• 4821" },
];

const REVENUE_DATA = [
  { date: "Jun 10", revenue: 38200, txns: 142 }, { date: "Jun 14", revenue: 44200, txns: 167 },
  { date: "Jun 18", revenue: 52300, txns: 198 }, { date: "Jun 22", revenue: 58400, txns: 221 },
  { date: "Jun 26", revenue: 72100, txns: 273 }, { date: "Jun 30", revenue: 53400, txns: 202 },
  { date: "Jul 3",  revenue: 69400, txns: 263 }, { date: "Jul 6",  revenue: 78200, txns: 296 },
  { date: "Jul 9",  revenue: 41200, txns: 156 },
];

const METHOD_PIE = [
  { name: "UPI",         value: 42, color: "#8B5CF6" },
  { name: "Credit Card", value: 28, color: "#6366F1" },
  { name: "Debit Card",  value: 16, color: "#3B82F6" },
  { name: "Net Banking", value: 9,  color: "#10B981" },
  { name: "Wallet",      value: 5,  color: "#F59E0B" },
];

const TRANSACTIONS = [
  { id: "TXN240709001234", customer: "Rajesh Kumar",    email: "rajesh.k@gmail.com",     amount: 25000,  method: "UPI",         status: "success",  date: "Today, 14:23", gateway: "Razorpay", settlement: "Settled"    },
  { id: "TXN240709001235", customer: "Priya Sharma",    email: "priya.s@outlook.com",    amount: 8500,   method: "Credit Card", status: "success",  date: "Today, 13:51", gateway: "Stripe",   settlement: "Pending"    },
  { id: "TXN240709001236", customer: "Aditya Mehta",    email: "aditya@acmeltd.in",      amount: 142000, method: "Net Banking", status: "success",  date: "Today, 13:12", gateway: "PayU",     settlement: "Settled"    },
  { id: "TXN240709001237", customer: "Sunita Patel",    email: "sunita.p@yahoo.in",      amount: 1499,   method: "Wallet",      status: "pending",  date: "Today, 12:44", gateway: "Cashfree", settlement: "Pending"    },
  { id: "TXN240709001238", customer: "Vikram Nair",     email: "vikram@techstarts.io",   amount: 54999,  method: "Debit Card",  status: "success",  date: "Today, 12:08", gateway: "Razorpay", settlement: "Processing" },
  { id: "TXN240709001239", customer: "Ananya Krishnan", email: "ananya.k@infosys.com",   amount: 3200,   method: "UPI",         status: "failed",   date: "Today, 11:33", gateway: "Paytm PG", settlement: "Failed"     },
  { id: "TXN240709001240", customer: "Rohan Gupta",     email: "rohan.g@flipkart.in",    amount: 89500,  method: "EMI",         status: "success",  date: "Today, 11:05", gateway: "Razorpay", settlement: "Pending"    },
  { id: "TXN240709001241", customer: "Meera Iyer",      email: "meera.iyer@tcs.com",     amount: 2100,   method: "UPI",         status: "refunded", date: "Today, 10:28", gateway: "PayU",     settlement: "Refunded"   },
  { id: "TXN240709001242", customer: "Karthik Rajan",   email: "karthik@wafflehouse.co", amount: 17600,  method: "Credit Card", status: "success",  date: "Today, 09:55", gateway: "CCAvenue", settlement: "Settled"    },
  { id: "TXN240709001243", customer: "Deepika Sinha",   email: "deepika@zomato.com",     amount: 4799,   method: "Net Banking", status: "success",  date: "Today, 09:17", gateway: "Cashfree", settlement: "Pending"    },
  { id: "TXN240709001244", customer: "Arjun Malhotra",  email: "arjun@myntra.in",        amount: 33000,  method: "Credit Card", status: "success",  date: "Today, 08:42", gateway: "Stripe",   settlement: "Settled"    },
  { id: "TXN240709001245", customer: "Kavya Reddy",     email: "kavya.r@byju.com",       amount: 12000,  method: "UPI",         status: "pending",  date: "Today, 08:09", gateway: "Razorpay", settlement: "Pending"    },
];

const CUSTOMERS = [
  { id: "CUS001", name: "Rajesh Kumar",    email: "rajesh.k@gmail.com",     phone: "+91 98765 43210", city: "Mumbai",    spend: 182400,  txns: 28, status: "active",   since: "Jan 2024" },
  { id: "CUS002", name: "Priya Sharma",    email: "priya.s@outlook.com",    phone: "+91 98765 43211", city: "Delhi",     spend: 94500,   txns: 14, status: "active",   since: "Feb 2024" },
  { id: "CUS003", name: "Aditya Mehta",    email: "aditya@acmeltd.in",      phone: "+91 98765 43212", city: "Bangalore", spend: 541000,  txns: 6,  status: "active",   since: "Mar 2024" },
  { id: "CUS004", name: "Sunita Patel",    email: "sunita.p@yahoo.in",      phone: "+91 98765 43213", city: "Ahmedabad", spend: 28900,   txns: 19, status: "inactive", since: "Apr 2024" },
  { id: "CUS005", name: "Vikram Nair",     email: "vikram@techstarts.io",   phone: "+91 98765 43214", city: "Hyderabad", spend: 378200,  txns: 11, status: "active",   since: "Jan 2024" },
  { id: "CUS006", name: "Ananya Krishnan", email: "ananya.k@infosys.com",   phone: "+91 98765 43215", city: "Chennai",   spend: 62100,   txns: 22, status: "blocked",  since: "May 2024" },
  { id: "CUS007", name: "Rohan Gupta",     email: "rohan.g@flipkart.in",    phone: "+91 98765 43216", city: "Pune",      spend: 246800,  txns: 9,  status: "active",   since: "Feb 2024" },
  { id: "CUS008", name: "Meera Iyer",      email: "meera.iyer@tcs.com",     phone: "+91 98765 43217", city: "Mumbai",    spend: 89200,   txns: 17, status: "active",   since: "Jun 2024" },
];

const PAYOUTS_DATA = [
  { id: "PO240708001", amount: 4823450, status: "paid",       date: "Jul 8, 2026", bank: "HDFC •••• 4821", txns: 342 },
  { id: "PO240707001", amount: 3187620, status: "in_transit", date: "Jul 7, 2026", bank: "HDFC •••• 4821", txns: 218 },
  { id: "PO240706001", amount: 5234100, status: "paid",       date: "Jul 6, 2026", bank: "HDFC •••• 4821", txns: 401 },
  { id: "PO240705001", amount: 2910475, status: "paid",       date: "Jul 5, 2026", bank: "HDFC •••• 4821", txns: 197 },
  { id: "PO240704001", amount: 4489230, status: "paid",       date: "Jul 4, 2026", bank: "HDFC •••• 4821", txns: 315 },
];

const TEAM_MEMBERS = [
  { name: "Alex Kim",      email: "alex@ardourlabs.io",   role: "Owner",     avatar: "AK", since: "Jan 2025", lastActive: "Just now",    status: "active"   },
  { name: "Rachel Torres", email: "rachel@ardourlabs.io", role: "Admin",     avatar: "RT", since: "Mar 2025", lastActive: "2 hours ago", status: "active"   },
  { name: "Dev Singh",     email: "dev@ardourlabs.io",    role: "Developer", avatar: "DS", since: "Apr 2025", lastActive: "Yesterday",   status: "active"   },
  { name: "Nina Park",     email: "nina@ardourlabs.io",   role: "Viewer",    avatar: "NP", since: "Jun 2025", lastActive: "3 days ago",  status: "inactive" },
  { name: "Arjun Patel",   email: "arjun@ardourlabs.io",  role: "Developer", avatar: "AP", since: "Jul 2025", lastActive: "Just now",    status: "active"   },
];

const PAYMENT_LINKS = [
  { id: "pl_001", title: "Pro Plan Annual",   url: "treflopay.link/acme/pro-annual",   amount: 89900, status: "active",  paid: 47,  views: 312 },
  { id: "pl_002", title: "Starter Onboarding",url: "treflopay.link/acme/starter",      amount: 14900, status: "active",  paid: 132, views: 891 },
  { id: "pl_003", title: "Custom Integration", url: "treflopay.link/acme/enterprise",  amount: null,  status: "active",  paid: 8,   views: 94  },
  { id: "pl_004", title: "Workshop Dec 2025",  url: "treflopay.link/acme/workshop-dec",amount: 4999,  status: "expired", paid: 28,  views: 210 },
  { id: "pl_005", title: "Consultation Call",  url: "treflopay.link/acme/consult",     amount: 2500,  status: "paused",  paid: 12,  views: 78  },
];

const WEBHOOK_EVENTS = [
  { id: "evt_AA1", type: "payment.succeeded", status: "delivered", timestamp: "14:23:41", latency: "142ms" },
  { id: "evt_BB2", type: "payment.failed",    status: "delivered", timestamp: "12:44:18", latency: "98ms"  },
  { id: "evt_CC3", type: "payout.created",    status: "failed",    timestamp: "12:00:05", latency: "—"     },
  { id: "evt_DD4", type: "payment.refunded",  status: "delivered", timestamp: "10:28:33", latency: "201ms" },
  { id: "evt_EE5", type: "payment.pending",   status: "pending",   timestamp: "09:55:12", latency: "—"     },
];

const PAYIN_TRANSACTIONS = [
  { id: "PIN240709001", sender: "HDFC Bank Ltd",       utr: "240709141523",  amount: 125000, method: "NEFT",  status: "success", date: "Today, 14:15", va: "VA00012341" },
  { id: "PIN240709002", sender: "Axis Bank",            utr: "240709131022",  amount: 35000,  method: "IMPS",  status: "success", date: "Today, 13:10", va: "VA00012341" },
  { id: "PIN240709003", sender: "SBI YONO",             utr: "240709122410",  amount: 8400,   method: "UPI",   status: "success", date: "Today, 12:24", va: "VA00012342" },
  { id: "PIN240709004", sender: "ICICI Bank",           utr: "240709113305",  amount: 250000, method: "RTGS",  status: "pending", date: "Today, 11:33", va: "VA00012341" },
  { id: "PIN240709005", sender: "Kotak Bank",           utr: "240709094512",  amount: 12000,  method: "IMPS",  status: "success", date: "Today, 09:45", va: "VA00012342" },
  { id: "PIN240709006", sender: "IndusInd Bank",        utr: "240709082233",  amount: 75500,  method: "NEFT",  status: "success", date: "Today, 08:22", va: "VA00012341" },
];

const BULK_BATCHES = [
  { id: "BLK240709001", name: "July Salaries",    recipients: 142, amount: 12450000, status: "completed", date: "Jul 9, 2026",  progress: 100 },
  { id: "BLK240708001", name: "Vendor Payments",  recipients: 23,  amount: 1875000,  status: "processing", date: "Jul 8, 2026", progress: 68  },
  { id: "BLK240707001", name: "Freelancer Batch", recipients: 8,   amount: 340000,   status: "completed", date: "Jul 7, 2026",  progress: 100 },
  { id: "BLK240705001", name: "Q2 Settlements",   recipients: 56,  amount: 4320000,  status: "completed", date: "Jul 5, 2026",  progress: 100 },
  { id: "BLK240703001", name: "Refund Batch",      recipients: 12,  amount: 185000,   status: "failed",    date: "Jul 3, 2026",  progress: 45  },
];

const WEBHOOK_ENDPOINTS = [
  { id: "wh_001", url: "https://api.ardourlabs.io/webhooks/treflopay", events: ["payment.succeeded","payment.failed","payout.created"], status: "active",   successRate: 99.2, lastDelivery: "14:23:41" },
  { id: "wh_002", url: "https://hooks.slack.com/services/T02KK/B04ML/xyz", events: ["payment.failed","dispute.opened"], status: "active", successRate: 97.8, lastDelivery: "12:44:18" },
  { id: "wh_003", url: "https://staging.ardourlabs.io/webhook-test", events: ["*"], status: "inactive", successRate: 82.4, lastDelivery: "Jul 8, 12:01" },
];

const IP_WHITELIST = [
  { id: "ip_001", ip: "103.21.244.0/24", label: "Cloudflare Range 1",  addedBy: "Alex Kim",  date: "Jun 12, 2026" },
  { id: "ip_002", ip: "192.168.1.100",   label: "Office Network",       addedBy: "Rachel T.", date: "May 28, 2026" },
  { id: "ip_003", ip: "54.240.197.0/24", label: "AWS Mumbai Region",    addedBy: "Dev Singh", date: "Apr 10, 2026" },
  { id: "ip_004", ip: "203.0.113.42",    label: "Production Server",    addedBy: "Alex Kim",  date: "Mar 3, 2026"  },
];

const API_KEYS_DATA = [
  { id: "key_001", name: "Production App",  env: "live", prefix: "pk_live_3Kx9mN2v", created: "Jan 15, 2026", lastUsed: "Just now",    status: "active",   permissions: ["read","write","payout"] },
  { id: "key_002", name: "Mobile SDK",      env: "live", prefix: "pk_live_7Rz2bP1w", created: "Mar 3, 2026",  lastUsed: "2 hours ago", status: "active",   permissions: ["read","write"] },
  { id: "key_003", name: "Analytics Bot",   env: "live", prefix: "pk_live_9Qm4tX6y", created: "Apr 22, 2026", lastUsed: "Yesterday",   status: "active",   permissions: ["read"] },
  { id: "key_004", name: "Deprecated Key",  env: "live", prefix: "pk_live_2Jn8hK3z", created: "Nov 1, 2025",  lastUsed: "42 days ago", status: "revoked",  permissions: [] },
  { id: "key_005", name: "Test Integration",env: "test", prefix: "pk_test_5Am1cF7e", created: "Feb 8, 2026",  lastUsed: "Today",       status: "active",   permissions: ["read","write"] },
  { id: "key_006", name: "CI Pipeline",     env: "test", prefix: "pk_test_8Bx3gL9r", created: "May 12, 2026", lastUsed: "1 hour ago",  status: "active",   permissions: ["read"] },
];

// ─────────────────────────────────────────────────────────────────────────────
// ASK DEX AI BRAIN
// ─────────────────────────────────────────────────────────────────────────────

function askDexAI(query: string): string {
  const q = query.toLowerCase();
  if (q.includes("today") || (q.includes("summary") && !q.includes("report"))) {
    return "📊 Today's Summary — July 9, 2026\n\nCollected ₹4,56,000 across 234 transactions\n✅ 98.8% success rate (↑0.4% vs yesterday)\n⏳ 18 pending settlements worth ₹22L\n❌ 3 failed transactions\n💳 Top method: UPI at 42% share\n⚡ Best gateway: Razorpay (98.9% uptime)";
  }
  if (q.includes("balance") || q.includes("available")) {
    return "💰 Current Balance Status\n\n₹12,45,250 — available for withdrawal\n₹22,00,000 — pending settlements (clears in 2 days)\n₹12,500 — held in dispute reserve\n\n📤 Next payout: ₹84,392 tomorrow (Jul 10, HDFC •••• 4821)\nYour balance is up 8.4% vs yesterday.";
  }
  if (q.includes("pending")) {
    return "⏳ Pending Items\n\n2 pending transactions (₹13,499 total):\n• TXN001237 — Sunita Patel (₹1,499, Wallet)\n• TXN001245 — Kavya Reddy (₹12,000, UPI)\n\n18 settlements awaiting clearance — expected Jul 11\n1 bulk payout batch processing (68% complete)";
  }
  if (q.includes("fail") || q.includes("error")) {
    return "❌ Failed Payments Analysis\n\n1 failure today:\n• TXN001239 — Ananya Krishnan (₹3,200, UPI)\n  Reason: Insufficient balance\n\nThis month: 34 failures total\nSuccess rate: 98.8% (above industry avg of 96.5%)\n\nCommon failure reasons:\n1. Insufficient balance — 41%\n2. Network timeout — 28%\n3. Bank server error — 19%\n\nRecommendation: Enable retry logic for timeouts.";
  }
  if (q.includes("revenue") || q.includes("profit") || q.includes("earn")) {
    return "📈 Revenue Overview (MTD — Jul 1–9)\n\nGross Payment Volume: ₹8.2 Cr (+11.2%)\nNet Revenue: ₹12.4L (+6.8% vs Jun)\nPlatform fees collected: ₹18,600\n\nBy payment method:\n💜 UPI — ₹3.1L (24%)\n💳 Credit Card — ₹3.2L (28%)\n🏦 Net Banking — ₹2.9L (23%)\n\nNet margin after gateway fees: ~2.8%\nProjected month-end: ₹45L+";
  }
  if (q.includes("loss") || q.includes("refund") || q.includes("chargeback")) {
    return "🔄 Refunds & Loss Summary\n\nRefund amount MTD: ₹3.2L (-12.5% — improving!)\n1 refund today: Meera Iyer (₹2,100, UPI)\n\nChargeback rate: 0.12%\nIndustry threshold: <1.0% (you're well within)\nDispute reserve: ₹12,500\n\nRefunds trending DOWN 12.5% month-over-month — good sign!";
  }
  if (q.includes("settlement")) {
    return "🏦 Settlement Status\n\nNext settlement: ₹84,392 → tomorrow Jul 10\nPending: ₹31,876 (clears in 2 days)\nIn reserve: ₹12,500\n\nRecent settlements:\n✅ Jul 8 — ₹48,23,450 (342 txns)\n🔄 Jul 7 — ₹31,87,620 (218 txns, in transit)\n✅ Jul 6 — ₹52,34,100 (401 txns)\n\nSchedule: Daily payouts to HDFC •••• 4821";
  }
  if (q.includes("customer") || q.includes("top")) {
    return "👥 Top Customers (MTD)\n\n1. Aditya Mehta — ₹5,41,000 (6 txns)\n2. Vikram Nair — ₹3,78,200 (11 txns)\n3. Rohan Gupta — ₹2,46,800 (9 txns)\n4. Arjun Malhotra — ₹1,82,400 (28 txns)\n5. Meera Iyer — ₹89,200 (17 txns)\n\nTotal active customers: 8\nRetention rate: 87.5%\n1 blocked account (Ananya Krishnan — review recommended)";
  }
  if (q.includes("report") || q.includes("generate") || q.includes("export")) {
    return "📄 Report Generated ✅\n\nTransaction Report — July 2026 (MTD)\n• Period: Jul 1–9, 2026\n• Total transactions: 1,247\n• Total volume: ₹8.2 Cr\n• Success rate: 98.8%\n• Net revenue: ₹12.4L\n\nFormats: CSV + PDF ready\n📥 Download link has been queued — check your email at alex@ardourlabs.io.\n\nNeed a specific date range or custom report?";
  }
  if (q.includes("gateway") || q.includes("performance")) {
    return "⚡ Gateway Performance (Last 30 days)\n\nRazorpay:  98.9% ✅ (primary, recommended)\nStripe:    97.8% ✅ (good for international)\nCashfree:  97.1% ✅\nPayU:      96.4% ✅\nCCAvenue:  95.8% ⚠️\nPaytm PG:  94.2% ❌ (underperforming)\n\nRecommendation: Reduce Paytm PG traffic — it's 4.7% below your primary gateway. Consider disabling for high-value transactions.";
  }
  if (q.includes("payin") || q.includes("incom") || q.includes("collect")) {
    return "🏦 Payin (Incoming Collections)\n\nToday: ₹5,05,900 across 6 NEFT/IMPS/UPI transfers\nMTD: ₹2.1 Cr collected via virtual accounts\n\nVirtual Accounts Active: 2\n• VA00012341 — Primary (HDFC)\n• VA00012342 — Secondary (ICICI)\n\n1 pending RTGS transfer: ₹2,50,000 (ICICI Bank, expected clearance by 17:00)";
  }
  if (q.includes("bulk") || q.includes("payout batch") || q.includes("salary")) {
    return "📦 Bulk Payout Status\n\n1 batch currently processing:\n• BLK240708001 — Vendor Payments\n  23 recipients · ₹18,75,000 · 68% complete\n\nRecent completed batches:\n✅ BLK240709001 — July Salaries (142 recipients, ₹1.24 Cr)\n✅ BLK240707001 — Freelancer Batch (8 recipients, ₹3.4L)\n\n1 failed batch (Jul 3) — needs attention: BLK240703001";
  }
  if (q.includes("api") || q.includes("key") || q.includes("webhook")) {
    return "🔑 API & Integration Health\n\nActive API keys: 5 (1 revoked)\nLast key rotation: 47 days ago (rotation recommended >30 days)\n\nWebhook endpoints: 3 active\n• api.ardourlabs.io — 99.2% delivery rate ✅\n• Slack notification hook — 97.8% ✅\n• Staging endpoint — 82.4% (inactive) ⚠️\n\nNo critical errors in last 24 hours.";
  }
  return "I can help you with:\n\n• \"Today's summary\" — live overview\n• \"Show my balance\" — balance & payouts\n• \"Pending transactions\" — pending items\n• \"Failed payments\" — failure analysis\n• \"Revenue this month\" — P&L overview\n• \"Top customers\" — customer insights\n• \"Gateway performance\" — gateway stats\n• \"Generate report\" — export data\n• \"Payin status\" — incoming collections\n• \"Bulk payout status\" — batch payouts\n\nWhat would you like to know?";
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function fmtINR(n: number) { return "₹" + n.toLocaleString("en-IN"); }

// ─────────────────────────────────────────────────────────────────────────────
// SHARED MICRO-COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

function TxStatus({ status }: { status: string }) {
  const m: Record<string, string> = {
    success:  "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    pending:  "text-amber-500 bg-amber-500/10 border-amber-500/20",
    failed:   "text-rose-500 bg-rose-500/10 border-rose-500/20",
    refunded: "text-sky-500 bg-sky-500/10 border-sky-500/20",
  };
  const l: Record<string, string> = { success: "Success", pending: "Pending", failed: "Failed", refunded: "Refunded" };
  return (
    <span className={`status-tag ${m[status] ?? m.pending}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {l[status] ?? status}
    </span>
  );
}

function SettleStatus({ status }: { status: string }) {
  const m: Record<string, string> = {
    Settled:    "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    Pending:    "text-amber-500 bg-amber-500/10 border-amber-500/20",
    Processing: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
    Failed:     "text-rose-500 bg-rose-500/10 border-rose-500/20",
    Refunded:   "text-sky-500 bg-sky-500/10 border-sky-500/20",
    paid:       "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    in_transit: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
    delivered:  "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    failed:     "text-rose-500 bg-rose-500/10 border-rose-500/20",
    pending:    "text-amber-500 bg-amber-500/10 border-amber-500/20",
    active:     "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    inactive:   "text-muted-foreground bg-muted border-border",
    completed:  "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    processing: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
    revoked:    "text-rose-500 bg-rose-500/10 border-rose-500/20",
  };
  const l: Record<string, string> = { paid: "Paid", in_transit: "In Transit" };
  return (
    <span className={`status-tag ${m[status] ?? "text-muted-foreground bg-muted border-border"}`}>
      {l[status] ?? status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function MethodTag({ method }: { method: string }) {
  return (
    <span className="status-tag border-indigo-500/20 bg-indigo-500/10 text-indigo-500">
      {method}
    </span>
  );
}

function AvatarBadge({ initials, seed }: { initials: string; seed: number }) {
  const hue = (seed * 37) % 360;
  return (
    <div
      className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
      style={{ background: `hsl(${hue},50%,45%)` }}
    >
      {initials}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE LAYOUT WRAPPER
// ─────────────────────────────────────────────────────────────────────────────

function PageLayout({ title, subtitle, actions, children, onBack }: {
  title: string; subtitle?: string; actions?: React.ReactNode; children: React.ReactNode; onBack?: () => void;
}) {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex flex-col items-start justify-between gap-3 border-b border-border bg-background px-4 py-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          {onBack && <button onClick={onBack} aria-label="Back to reports" className="w-8 h-8 -ml-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center transition-colors"><ArrowLeft size={18}/></button>}
          <div><h1 className="text-[20px] font-semibold leading-tight text-foreground" style={{ fontFamily: "'Geist',sans-serif" }}>{title}</h1>
          {subtitle && <p className="mt-1 text-[12px] text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex w-full items-center gap-2 overflow-x-auto pb-0.5 sm:w-auto sm:overflow-visible sm:pb-0">{actions}</div>}
      </div>
      <div className="app-page-content flex-1 space-y-4 overflow-y-auto bg-background p-4 sm:space-y-5 sm:p-6 lg:space-y-6 lg:p-8" style={{ scrollbarWidth: "thin" }}>
        {children}
      </div>
    </div>
  );
}

function PageDataSkeleton() {
  return <div className="flex min-h-0 flex-1 flex-col overflow-hidden" aria-label="Loading page data" aria-busy="true">
    <div className="flex min-h-[76px] items-center justify-between gap-4 border-b border-border bg-background px-4 py-4 sm:px-6 lg:px-8">
      <div className="space-y-2"><span className="data-skeleton block h-5 w-40 rounded-lg"/><span className="data-skeleton block h-3 w-64 max-w-[60vw] rounded-md"/></div>
      <span className="data-skeleton hidden h-9 w-28 rounded-xl sm:block"/>
    </div>
    <div className="flex-1 overflow-hidden bg-background p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({length:4},(_,index) => <div key={index} className="rounded-2xl border border-border bg-card p-5"><div className="flex items-start justify-between"><span className="data-skeleton h-9 w-9 rounded-xl"/><span className="data-skeleton h-5 w-16 rounded-lg"/></div><span className="data-skeleton mt-5 block h-7 w-28 rounded-lg"/><span className="data-skeleton mt-3 block h-3 w-36 rounded-md"/><span className="data-skeleton mt-5 block h-2 w-full rounded-full"/></div>)}
      </div>
      <div className="mt-5 grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-5"><div className="flex justify-between"><div className="space-y-2"><span className="data-skeleton block h-4 w-36 rounded-md"/><span className="data-skeleton block h-3 w-48 rounded-md"/></div><span className="data-skeleton h-8 w-24 rounded-xl"/></div><div className="mt-7 flex h-52 items-end gap-3">{[45,64,54,78,58,88,72,94,76].map((height,index) => <span key={index} className="data-skeleton flex-1 rounded-t-lg" style={{height:`${height}%`}}/>)}</div></div>
        <div className="rounded-2xl border border-border bg-card p-5"><span className="data-skeleton block h-4 w-32 rounded-md"/><div className="mt-6 space-y-5">{Array.from({length:5},(_,index) => <div key={index} className="flex items-center gap-3"><span className="data-skeleton h-9 w-9 rounded-xl"/><div className="flex-1 space-y-2"><span className="data-skeleton block h-3 w-3/4 rounded-md"/><span className="data-skeleton block h-2 w-full rounded-full"/></div></div>)}</div></div>
      </div>
    </div>
  </div>;
}

function PageMotion({ motionKey, children }: { motionKey: string; children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animations: number[] = [];
    const values = Array.from(root.querySelectorAll<HTMLElement>("p, span")).filter(element => {
      const className = element.className;
      const text = element.textContent?.trim() || "";
      return typeof className === "string" && className.includes("font-bold") && /\d/.test(text) && text.length <= 24 && !element.closest("table, button, [role='dialog'], .status-tag");
    });
    values.forEach((element,index) => {
      const original = element.textContent || "";
      const match = original.match(/-?\d[\d,]*(?:\.\d+)?/);
      if (!match) return;
      const numericText = match[0];
      const target = Number(numericText.replaceAll(",", ""));
      if (!Number.isFinite(target) || Math.abs(target) > 1000000000) return;
      const decimals = numericText.includes(".") ? numericText.split(".")[1].length : 0;
      const prefix = original.slice(0, match.index);
      const suffix = original.slice((match.index || 0) + numericText.length);
      const start = performance.now() + index * 35;
      const duration = 720;
      const format = (value: number) => value.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: numericText.includes(",") || Math.abs(target) >= 1000 });
      const tick = (now: number) => {
        const progress = Math.max(0, Math.min(1, (now - start) / duration));
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = `${prefix}${format(target * eased)}${suffix}`;
        if (progress < 1) animations.push(requestAnimationFrame(tick)); else element.textContent = original;
      };
      animations.push(requestAnimationFrame(tick));
    });
    return () => animations.forEach(cancelAnimationFrame);
  }, [motionKey]);
  return <div ref={rootRef} className="page-motion-root flex min-h-0 flex-1 overflow-hidden">{children}</div>;
}

function Btn({ children, variant = "primary", onClick, size = "md", disabled }: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  onClick?: () => void;
  size?: "sm" | "md";
  disabled?: boolean;
}) {
  const base = "inline-flex items-center justify-center gap-1.5 rounded-xl font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
  const sz = size === "sm" ? "h-11 px-3 text-[12px] sm:h-8 sm:text-[11px]" : "h-11 px-4 text-[12px] sm:h-9";
  const v = {
    primary:   "bg-indigo-500 text-white hover:bg-indigo-400 shadow-sm",
    secondary: "bg-card text-foreground border border-border hover:border-border/80",
    ghost:     "text-muted-foreground hover:text-foreground hover:bg-muted",
    danger:    "bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500/20",
  }[variant];
  return <button onClick={onClick} disabled={disabled} className={`${base} ${sz} ${v}`}>{children}</button>;
}

function MobileBottomSheet({ open, title, onClose, children }: {
  open: boolean; title: string; onClose: () => void; children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] sm:hidden" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"/>
      <div className="absolute inset-x-0 bottom-0 max-h-[86dvh] overflow-y-auto rounded-t-[24px] border border-border bg-card shadow-2xl">
        <div className="sticky top-0 z-10 border-b border-border bg-card px-4 pb-3 pt-2">
          <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-muted-foreground/30"/>
          <div className="flex min-h-11 items-center justify-between">
            <p className="text-[16px] font-semibold text-foreground">{title}</p>
            <button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={`Close ${title}`}><X size={18}/></button>
          </div>
        </div>
        <div className="p-4 pb-[max(20px,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}

function MobileTableHint() {
  return <p className="border-b border-border bg-muted/20 px-4 py-2 text-[11px] text-muted-foreground sm:hidden">Swipe horizontally to view all columns</p>;
}

type DateRangeValue = { from: string; to: string };

function downloadCsvFile(fileName: string, headings: Array<string | number>, rows: Array<Array<string | number>>) {
  const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const csv = [headings, ...rows].map(row => row.map(escape).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDisplayDate(value: string) {
  const normalized = value.split(",").slice(0, value.startsWith("Today") || value.startsWith("Yesterday") ? 1 : 3).join(",");
  const today = new Date();
  if (normalized === "Today") return toDateKey(today);
  if (normalized === "Yesterday") { const date = new Date(today); date.setDate(date.getDate() - 1); return toDateKey(date); }
  const parsed = new Date(/\d{4}/.test(normalized) ? normalized : `${normalized}, ${today.getFullYear()}`);
  return Number.isNaN(parsed.getTime()) ? "" : toDateKey(parsed);
}

function DateRangePicker({ value, onChange, label = "Date range" }: { value: DateRangeValue; onChange: (value: DateRangeValue) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [cursor, setCursor] = useState(() => {
    const base = value.from ? new Date(`${value.from}T00:00:00`) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const years = Array.from({ length: 9 }, (_, index) => new Date().getFullYear() - 4 + index);
  const pick = (key: string) => setDraft(current => !current.from || current.to ? { from: key, to: "" } : key < current.from ? { from: key, to: current.from } : { from: current.from, to: key });
  const setPreset = (days: number) => { const to = new Date(); const from = new Date(); from.setDate(to.getDate() - days + 1); setDraft({ from: toDateKey(from), to: toDateKey(to) }); setCursor(new Date(from.getFullYear(), from.getMonth(), 1)); };
  const calendar = (month: Date) => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const start = new Date(first); start.setDate(1 - first.getDay());
    return <div className="min-w-[280px] flex-1">
      <p className="mb-3 text-center text-[13px] font-semibold text-foreground">{monthNames[month.getMonth()]} {month.getFullYear()}</p>
      <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-muted-foreground">{["Su","Mo","Tu","We","Th","Fr","Sa"].map(day => <span key={day} className="py-1">{day}</span>)}</div>
      <div className="grid grid-cols-7">{Array.from({ length: 42 }, (_, index) => { const date = new Date(start); date.setDate(start.getDate() + index); const key = toDateKey(date); const muted = date.getMonth() !== month.getMonth(); const selected = key === draft.from || key === draft.to; const inRange = Boolean(draft.from && draft.to && key > draft.from && key < draft.to); return <button key={key} type="button" onClick={() => pick(key)} className={`h-9 text-[12px] transition-colors ${selected ? "rounded-lg bg-indigo-500 font-semibold text-white" : inRange ? "bg-indigo-500/10 text-indigo-600" : muted ? "text-muted-foreground/40 hover:bg-muted" : "text-foreground hover:rounded-lg hover:bg-muted"}`}>{date.getDate()}</button>; })}</div>
    </div>;
  };
  const display = value.from ? `${value.from}${value.to ? ` – ${value.to}` : ""}` : label;
  return <>
    <button type="button" onClick={() => { setDraft(value); setOpen(true); }} className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-3 text-[12px] font-medium text-foreground hover:bg-muted"><Calendar size={13}/><span className="max-w-[180px] truncate">{display}</span><ChevronDown size={12} className="text-muted-foreground"/></button>
    {open && <div className="fixed inset-0 z-[120] flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-label="Choose date range">
      <button type="button" className="absolute inset-0" aria-label="Close calendar" onClick={() => setOpen(false)}/>
      <div className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-border bg-card shadow-2xl sm:max-w-[720px] sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4"><div><p className="text-[15px] font-semibold text-foreground">Choose a date range</p><p className="mt-0.5 text-[11px] text-muted-foreground">Select a start date, then an end date.</p></div><button type="button" onClick={() => setOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted"><X size={17}/></button></div>
        <div className="flex flex-wrap gap-2 border-b border-border px-5 py-3">{[[1,"Today"],[7,"Last 7 days"],[30,"Last 30 days"],[90,"Last 90 days"]].map(([days,text]) => <button key={text} type="button" onClick={() => setPreset(days as number)} className="rounded-lg border border-border px-3 py-1.5 text-[11px] font-medium text-foreground hover:border-indigo-500/40 hover:bg-indigo-500/5">{text}</button>)}</div>
        <div className="flex items-center justify-between gap-3 px-5 pt-4"><button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth()-1, 1))} className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-foreground hover:bg-muted"><ChevronRight size={16} className="rotate-180"/></button><div className="flex gap-2"><select aria-label="Month" value={cursor.getMonth()} onChange={event => setCursor(new Date(cursor.getFullYear(), Number(event.target.value), 1))} className="h-9 rounded-xl border border-border bg-card px-3 text-[12px] text-foreground">{monthNames.map((month,index) => <option key={month} value={index}>{month}</option>)}</select><select aria-label="Year" value={cursor.getFullYear()} onChange={event => setCursor(new Date(Number(event.target.value), cursor.getMonth(), 1))} className="h-9 rounded-xl border border-border bg-card px-3 text-[12px] text-foreground">{years.map(year => <option key={year}>{year}</option>)}</select></div><button type="button" aria-label="Next month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth()+1, 1))} className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-foreground hover:bg-muted"><ChevronRight size={16}/></button></div>
        <div className="flex gap-5 overflow-x-auto p-5">{calendar(cursor)}{calendar(new Date(cursor.getFullYear(), cursor.getMonth()+1, 1))}</div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4"><p className="text-[12px] text-muted-foreground">{draft.from || "Start date"} <span className="mx-1">→</span> {draft.to || "End date"}</p><div className="flex gap-2"><button type="button" onClick={() => setDraft({from:"",to:""})} className="h-9 rounded-xl px-3 text-[12px] font-medium text-muted-foreground hover:bg-muted">Clear</button><button type="button" disabled={!draft.from || !draft.to} onClick={() => { onChange(draft); setOpen(false); }} className="h-9 rounded-xl bg-indigo-500 px-4 text-[12px] font-semibold text-white disabled:opacity-40">Apply range</button></div></div>
      </div>
    </div>}
  </>;
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA TABLE (reusable)
// ─────────────────────────────────────────────────────────────────────────────

function DataTable({ cols, rows }: { cols: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <MobileTableHint />
        <table className="w-full min-w-[680px]">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {cols.map(c => (
                <th key={c} className="text-left">{c}</th>
              ))}
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors group">
                {row.map((cell, j) => (
                  <td key={j}>{cell}</td>
                ))}
                <td className="px-3 py-3.5">
                  <button className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground">
                    <MoreHorizontal size={13} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CHART TOOLTIP
// ─────────────────────────────────────────────────────────────────────────────

function ChartTip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-xl text-[12px]">
      <p className="text-muted-foreground mb-1">{label}</p>
      <p className="font-bold text-foreground">{fmtINR(payload[0].value)}</p>
      {payload[1] && <p className="text-muted-foreground">{payload[1].value} txns</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// KPI CARD
// ─────────────────────────────────────────────────────────────────────────────

function formatOverviewMetric(metric: OverviewMetric, value: number) {
  if (metric.format === "count") return Math.round(value).toLocaleString("en-IN");
  if (metric.format === "percent") return `${value.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  return `₹${value.toLocaleString("en-IN", { minimumFractionDigits: value % 1 ? 1 : 0, maximumFractionDigits: 2 })} Cr`;
}

function KPICard({ metric, range, comparisonRange }: { metric: OverviewMetric; range: OverviewRange; comparisonRange: ComparisonRange }) {
  const current = metric.values[range];
  const change = metric.changes[comparisonRange];
  const unavailable = current === null;
  const empty = current === 0;
  const baseline = unavailable || empty ? null : metric.changeMode === "points" ? current - change : current / (1 + change / 100);
  const favorable = metric.favorable === "higher" ? change >= 0 : change <= 0;
  const Icon = metric.Icon;
  return (
    <div className="group flex min-h-[168px] cursor-default flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 transition-transform group-hover:scale-105">
          <Icon size={16} className="text-violet-500" />
        </div>
        {unavailable ? <div className="flex items-center gap-1 rounded-lg bg-muted px-2 py-0.5 text-[12px] font-medium text-muted-foreground"><AlertCircle size={12}/>Unavailable</div> : empty ? <div className="rounded-lg bg-muted px-2 py-0.5 text-[12px] font-medium text-muted-foreground">No change</div> : <div className={`flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-[12px] font-semibold ${favorable ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"}`}>
          {change >= 0 ? <ArrowUpRight size={12}/> : <ArrowDownRight size={12}/>} {Math.abs(change)}{metric.changeMode === "points" ? " pp" : "%"}
        </div>}
      </div>
      <div>
        <p className={`mb-1.5 text-[22px] font-bold leading-none ${unavailable ? "text-muted-foreground" : "text-foreground"}`} style={{ fontFamily: "'Geist',sans-serif" }}>{unavailable ? "—" : formatOverviewMetric(metric, current)}</p>
        <p className="text-[13px] font-medium text-foreground">{metric.label}</p>
      </div>
      <p className="mt-auto border-t border-border pt-2.5 text-[12px] text-muted-foreground">{unavailable ? "Data is temporarily unavailable" : empty ? "No activity in this period" : `vs ${formatOverviewMetric(metric, baseline)} ${comparisonRange.toLowerCase()}`}</p>
    </div>
  );
}

function EmptyMetricCard({ label, value, Icon, unavailable = false }: { label: string; value: string; Icon: typeof BarChart3; unavailable?: boolean }) {
  return <div className="flex min-h-[156px] flex-col gap-3 rounded-2xl border border-border bg-card p-5">
    <div className="flex items-start justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500"><Icon size={16}/></span><span className="rounded-lg bg-muted px-2 py-0.5 text-[12px] font-medium text-muted-foreground">{unavailable ? "Unavailable" : "No activity"}</span></div>
    <div><p className={`text-[22px] font-bold leading-none ${unavailable ? "text-muted-foreground" : "text-foreground"}`}>{value}</p><p className="mt-1.5 text-[13px] font-medium text-foreground">{label}</p></div>
    <p className="mt-auto border-t border-border pt-2.5 text-[12px] text-muted-foreground">{unavailable ? "Available after your first payment" : "No activity in this period"}</p>
  </div>;
}

function MiniVolumeBars({ current, previous, accent }: { current: number; previous: number; accent: "emerald" | "violet" }) {
  const [entered, setEntered] = useState(false);
  const maximum = Math.max(current, previous, 1);
  const heightFor = (value: number) => value === 0 ? 0 : Math.max(12, Math.round((value / maximum) * 52));
  const formatValue = (value: number) => `₹${value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const bars = [
    { label: "Previous month", value: previous, className: "bg-muted-foreground/20" },
    { label: "Current period", value: current, className: accent === "emerald" ? "bg-emerald-500" : "bg-violet-600" },
  ];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setEntered(true); return; }
    setEntered(false);
    const timer = window.setTimeout(() => setEntered(true), 90);
    return () => window.clearTimeout(timer);
  }, [current, previous]);

  return (
    <div className="flex h-[58px] shrink-0 items-end gap-1.5" role="img" aria-label={`Current volume ${formatValue(current)}, previous month ${formatValue(previous)}`}>
      {bars.map((bar, index) => (
        <span key={bar.label} title={`${bar.label}: ${formatValue(bar.value)}`} className="group/volume relative flex h-[58px] w-6 items-end">
          <span className="pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-[10px] font-medium text-background shadow-lg group-hover/volume:block">{bar.label}: {formatValue(bar.value)}</span>
          <span className={`dashboard-volume-bar block w-6 origin-bottom rounded-[4px] transition-[height,transform,opacity] duration-1000 ease-out group-hover/volume:scale-x-105 ${bar.className}`} style={{ height: entered ? `${heightFor(bar.value)}px` : "0px", transitionDelay: entered ? `${index * 110}ms` : "0ms" }}/>
        </span>
      ))}
    </div>
  );
}

function DaypartIllustration() {
  const [hour, setHour] = useState(() => new Date().getHours());

  useEffect(() => {
    const timer = window.setInterval(() => setHour(new Date().getHours()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const evening = hour >= 18 || hour < 6;
  return (
    <span className={`dashboard-daypart ${evening ? "dashboard-daypart--moon" : "dashboard-daypart--sun"}`} role="img" aria-label={evening ? "Evening" : "Daytime"}>
      <span className="dashboard-daypart__halo"/>
      {evening ? <Moon size={27} strokeWidth={1.8}/> : <Sun size={29} strokeWidth={1.7}/>}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TRANSACTION TABLE WIDGET
// ─────────────────────────────────────────────────────────────────────────────

const PAYOUT_TXN = [
  { id:"PO-8841", customer:"Riya Sharma",     email:"riya@corp.in",     amount:18500,  method:"NEFT",  status:"success", date:"Today, 09:14",   gateway:"Axis Bank",  settlement:"settled"  },
  { id:"PO-8840", customer:"Karan Mehta",     email:"karan@biz.co",     amount:42000,  method:"IMPS",  status:"success", date:"Today, 08:55",   gateway:"HDFC Bank",  settlement:"settled"  },
  { id:"PO-8839", customer:"Priya Nair",      email:"priya@vendors.io", amount:9800,   method:"UPI",   status:"pending", date:"Yesterday",      gateway:"Razorpay",   settlement:"pending"  },
  { id:"PO-8838", customer:"Deepak Iyer",     email:"d.iyer@pay.in",    amount:75000,  method:"RTGS",  status:"success", date:"Yesterday",      gateway:"ICICI Bank", settlement:"settled"  },
  { id:"PO-8837", customer:"Ananya Singh",    email:"a.singh@fin.co",   amount:5200,   method:"UPI",   status:"failed",  date:"Jul 12",         gateway:"PayU",       settlement:"failed"   },
];

type DashboardTransactionTab = "payin" | "payout";

function DashboardTransactionWidget({ onViewAll }: { onViewAll?: (tab: DashboardTransactionTab) => void }) {
  const [tab, setTab] = useState<"payin"|"payout">("payin");
  const rows = tab === "payin" ? TRANSACTIONS.slice(0,5) : PAYOUT_TXN.slice(0,5);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between px-0.5">
        <p className="text-[22px] font-semibold leading-7 text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>Recent Transactions</p>
        <button
          onClick={() => onViewAll?.(tab)}
          className="text-[12px] font-semibold text-indigo-500 hover:text-indigo-400 flex items-center gap-1 transition-colors"
        >
          View all <ChevronRight size={13}/>
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {/* Tabs */}
        <div className="px-5 flex items-center gap-1 border-b border-border" role="tablist" aria-label="Recent transaction type">
          {(["payin","payout"] as const).map(t => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-[13px] font-semibold transition-colors -mb-px ${
                tab === t
                  ? "border-indigo-500 text-indigo-500"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "payin" ? "Payin" : "Payouts"}
            </button>
          ))}
        </div>

        {/* Table */}
        <MobileTableHint />
        <div className="overflow-x-auto">
          <table className="w-full" style={{minWidth:780}}>
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Transaction ID","Customer","Amount","Method","Status","Date","Gateway"].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(tx => (
                <tr key={tx.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors group">
                  <td className="px-5 py-3.5">
                    <span className="text-[11px] text-indigo-500 font-medium" style={{fontFamily:"'Geist Mono',monospace"}}>{tx.id}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <AvatarBadge initials={tx.customer.split(" ").map((n:string) => n[0]).join("").slice(0,2)} seed={tx.customer.charCodeAt(0)} />
                      <div>
                        <p className="text-[12.5px] font-medium text-foreground">{tx.customer}</p>
                        <p className="text-[10px] text-muted-foreground">{tx.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[13px] font-bold text-foreground tabular-nums" style={{fontFamily:"'Geist Mono',monospace"}}>{fmtINR(tx.amount)}</td>
                  <td className="px-5 py-3.5"><MethodTag method={tx.method} /></td>
                  <td className="px-5 py-3.5"><TxStatus status={tx.status} /></td>
                  <td className="px-5 py-3.5 text-[12px] text-muted-foreground whitespace-nowrap">{tx.date}</td>
                  <td className="px-5 py-3.5 text-[12px] text-foreground/70 font-medium">{tx.gateway}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function TransactionTableWidget({ limit }: { limit?: number }) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState<"newest" | "amount-high" | "amount-low">("newest");
  const { isDark } = useTheme();

  const filtered = [...TRANSACTIONS]
    .filter(t => statusFilter === "all" || t.status === statusFilter)
    .filter(t => { const key = parseDisplayDate(t.date); return (!dateRange.from || key >= dateRange.from) && (!dateRange.to || key <= dateRange.to); })
    .filter(t => !search || `${t.id} ${t.customer} ${t.email} ${t.method} ${t.status} ${t.gateway} ${t.settlement}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortOrder === "amount-high" ? b.amount - a.amount : sortOrder === "amount-low" ? a.amount - b.amount : 0)
    .slice(0, limit);

  const counts = { all: TRANSACTIONS.length, success: 8, pending: 2, failed: 1, refunded: 1 };

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-[15px] font-bold text-foreground" style={{ fontFamily: "'Geist',sans-serif" }}>Recent Transactions</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Showing {filtered.length} of {TRANSACTIONS.length} · Updated just now</p>
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          {!limit && (
            <div className="relative min-w-0 flex-1 sm:w-44 sm:flex-none">
              <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search…"
                className="h-11 w-full rounded-xl border border-border bg-muted pl-9 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-foreground/60 focus:outline-none sm:h-8 sm:w-44 sm:text-[12px]"
              />
            </div>
          )}
          <button type="button" onClick={() => setMobileFiltersOpen(true)} className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-border bg-card px-3 text-[12px] font-medium text-foreground sm:hidden"><SlidersHorizontal size={15}/>Filter & sort</button>
          {!limit && <div className="hidden items-center gap-2 sm:flex">
            <DateRangePicker value={dateRange} onChange={setDateRange}/>
            <select aria-label="Filter transaction status" value={statusFilter} onChange={event => setStatusFilter(event.target.value)} className={`h-9 rounded-xl border border-border px-3 text-[12px] capitalize text-foreground outline-none focus:border-foreground/60 ${isDark ? "bg-white/[0.03]" : "bg-card"}`}>
              {(["all","success","pending","failed","refunded"] as const).map(status => <option key={status} value={status}>{status === "all" ? `All statuses (${counts.all})` : `${status[0].toUpperCase()+status.slice(1)} (${counts[status]})`}</option>)}
            </select>
            <select aria-label="Sort transactions" value={sortOrder} onChange={event => setSortOrder(event.target.value as typeof sortOrder)} className="h-9 rounded-xl border border-border bg-card px-3 text-[12px] text-foreground outline-none focus:border-foreground/60"><option value="newest">Newest first</option><option value="amount-high">Amount: high to low</option><option value="amount-low">Amount: low to high</option></select>
          </div>}
          <span className="hidden sm:inline-flex"><Btn variant="secondary" size="sm" onClick={() => downloadCsvFile(`${limit ? "recent-" : ""}transactions.csv`, ["Transaction ID","Customer","Email","Amount","Method","Status","Date","Gateway","Settlement"], filtered.map(tx => [tx.id,tx.customer,tx.email,tx.amount,tx.method,tx.status,tx.date,tx.gateway,tx.settlement]))}><Download size={12} />Export CSV</Btn></span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <MobileTableHint />
        <table className="w-full" style={{ minWidth: 960 }}>
          <thead>
            <tr className="border-b border-border bg-muted/30">
              {["Transaction ID","Customer","Amount","Method","Status","Date","Gateway","Settlement"].map(h => (
                <th key={h} className="text-left text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground px-5 py-3">{h}</th>
              ))}
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {filtered.map(tx => (
              <tr key={tx.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors group">
                <td className="px-5 py-3.5">
                  <span className="text-[11px] text-indigo-500 font-medium" style={{ fontFamily: "'Geist Mono',monospace" }}>{tx.id}</span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <AvatarBadge initials={tx.customer.split(" ").map(n => n[0]).join("").slice(0,2)} seed={tx.customer.charCodeAt(0)} />
                    <div>
                      <p className="text-[13px] font-medium text-foreground">{tx.customer}</p>
                      <p className="text-[10px] text-muted-foreground">{tx.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-[13px] font-bold text-foreground tabular-nums" style={{ fontFamily: "'Geist Mono',monospace" }}>{fmtINR(tx.amount)}</td>
                <td className="px-5 py-3.5"><MethodTag method={tx.method} /></td>
                <td className="px-5 py-3.5"><TxStatus status={tx.status} /></td>
                <td className="px-5 py-3.5 text-[12px] text-muted-foreground whitespace-nowrap">{tx.date}</td>
                <td className="px-5 py-3.5 text-[12px] text-foreground/70 font-medium">{tx.gateway}</td>
                <td className="px-5 py-3.5"><SettleStatus status={tx.settlement} /></td>
                <td className="px-3 py-3.5">
                  <button className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground">
                    <MoreHorizontal size={13} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/20 px-4 py-3.5 sm:px-6">
        <p className="text-[12px] text-muted-foreground">Showing <span className="text-foreground font-medium">{filtered.length}</span> of <span className="text-foreground font-medium">1,247</span> transactions</p>
        {limit && <button className="text-[12px] text-indigo-500 hover:text-indigo-400 font-semibold flex items-center gap-1">View all <ChevronRight size={12} /></button>}
      </div>
      <MobileBottomSheet open={mobileFiltersOpen} title="Filter and sort" onClose={() => setMobileFiltersOpen(false)}>
        <div className="mb-5"><p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Date range</p><DateRangePicker value={dateRange} onChange={setDateRange}/></div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Status</p>
          <div className="mt-2 space-y-1">
            {(["all","success","pending","failed","refunded"] as const).map(option => <button key={option} type="button" onClick={() => setStatusFilter(option)} className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-[14px] capitalize ${statusFilter === option ? "bg-indigo-500/10 font-semibold text-indigo-500" : "text-foreground hover:bg-muted"}`}><span>{option === "all" ? "All transactions" : option}</span><span className="text-[12px] text-muted-foreground">{counts[option]}</span></button>)}
          </div>
        </div>
        <div className="mt-5 border-t border-border pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Sort by</p>
          <div className="mt-2 space-y-1">
            {([['newest','Newest first'],['amount-high','Amount: high to low'],['amount-low','Amount: low to high']] as const).map(([value,label]) => <button key={value} type="button" onClick={() => setSortOrder(value)} className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-[14px] ${sortOrder === value ? "bg-indigo-500/10 font-semibold text-indigo-500" : "text-foreground hover:bg-muted"}`}>{label}{sortOrder === value && <Check size={16}/>}</button>)}
          </div>
        </div>
        <button type="button" onClick={() => { downloadCsvFile("transactions.csv", ["Transaction ID","Customer","Email","Amount","Method","Status","Date","Gateway","Settlement"], filtered.map(tx => [tx.id,tx.customer,tx.email,tx.amount,tx.method,tx.status,tx.date,tx.gateway,tx.settlement])); setMobileFiltersOpen(false); }} className="mt-6 h-11 w-full rounded-xl border border-border text-[13px] font-semibold text-foreground"><Download size={14} className="mr-2 inline"/>Export {filtered.length} rows</button>
        <button type="button" onClick={() => setMobileFiltersOpen(false)} className="mt-2 h-12 w-full rounded-xl bg-indigo-500 text-[14px] font-semibold text-white">Show {filtered.length} results</button>
      </MobileBottomSheet>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: WALLET
// ─────────────────────────────────────────────────────────────────────────────

const WALLET_TXN = [
  { id:"WTX-9001", date:"Jul 15, 2026",  time:"14:32",  type:"load",    desc:"NEFT from HDFC Bank ••4821",          amount:+200000, balance:1245250 },
  { id:"WTX-9002", date:"Jul 15, 2026",  time:"13:18",  type:"spend",   desc:"Bulk Payout — Vendor Batch #BLK9041", amount:-187500, balance:1045250 },
  { id:"WTX-9003", date:"Jul 15, 2026",  time:"11:05",  type:"spend",   desc:"Payout to Suresh Menon",              amount:-45000,  balance:1232750 },
  { id:"WTX-9004", date:"Jul 14, 2026",  time:"17:44",  type:"load",    desc:"IMPS from Axis Bank ••3312",          amount:+500000, balance:1277750 },
  { id:"WTX-9005", date:"Jul 14, 2026",  time:"15:30",  type:"refund",  desc:"Refund — TXN240709001241",            amount:+2100,   balance:777750  },
  { id:"WTX-9006", date:"Jul 14, 2026",  time:"10:22",  type:"spend",   desc:"Payout to Priya Nair",                amount:-9800,   balance:775650  },
  { id:"WTX-9007", date:"Jul 13, 2026",  time:"16:55",  type:"load",    desc:"RTGS from ICICI Bank ••7890",         amount:+750000, balance:785450  },
  { id:"WTX-9008", date:"Jul 13, 2026",  time:"09:10",  type:"spend",   desc:"Bulk Payout — Salary July #BLK9039",  amount:-124000, balance:35450   },
  { id:"WTX-9009", date:"Jul 12, 2026",  time:"18:03",  type:"transfer",desc:"Internal transfer to Settlement A/C", amount:-50000,  balance:159450  },
  { id:"WTX-9010", date:"Jul 12, 2026",  time:"11:30",  type:"load",    desc:"NEFT from SBI ••2201",                amount:+100000, balance:209450  },
];

const LOAD_REQUESTS = [
  { id:"LR-441", bank:"HDFC Bank ••4821",  amount:500000,  method:"NEFT",  status:"processing", initiated:"Jul 15, 2026 · 13:00", eta:"2–4 hours"  },
  { id:"LR-440", bank:"Axis Bank ••3312",  amount:250000,  method:"IMPS",  status:"pending",    initiated:"Jul 15, 2026 · 10:30", eta:"Instant"     },
  { id:"LR-439", bank:"ICICI Bank ••7890", amount:1000000, method:"RTGS",  status:"completed",  initiated:"Jul 14, 2026 · 09:00", eta:"Completed"   },
  { id:"LR-438", bank:"SBI ••2201",        amount:100000,  method:"NEFT",  status:"completed",  initiated:"Jul 12, 2026 · 11:15", eta:"Completed"   },
  { id:"LR-437", bank:"HDFC Bank ••4821",  amount:200000,  method:"IMPS",  status:"failed",     initiated:"Jul 11, 2026 · 16:45", eta:"—"           },
];

function LegacyWalletPage() {
  const { isDark } = useTheme();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const filtered = WALLET_TXN.filter(t => {
    const matchType = typeFilter === "all" || t.type === typeFilter;
    const matchSearch = !search || t.desc.toLowerCase().includes(search.toLowerCase()) || t.id.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  function exportCSV() {
    const rows = [
      ["Date","Time","ID","Type","Description","Amount","Balance"],
      ...filtered.map(t => [t.date, t.time, t.id, t.type, t.desc, t.amount.toString(), t.balance.toString()])
    ];
    const csv = rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type:"text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "wallet-transactions.csv"; a.click();
  }

  const loadStatusStyle: Record<string, string> = {
    processing: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
    pending:    "bg-amber-500/10  text-amber-500  border-amber-500/20",
    completed:  "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    failed:     "bg-rose-500/10   text-rose-500   border-rose-500/20",
  };
  const txTypeStyle: Record<string, { dot: string; label: string }> = {
    load:     { dot: "bg-emerald-500", label: "Load"     },
    spend:    { dot: "bg-rose-500",    label: "Spend"    },
    refund:   { dot: "bg-indigo-500",  label: "Refund"   },
    transfer: { dot: "bg-amber-500",   label: "Transfer" },
  };

  return (
    <PageLayout title="Wallet" subtitle="Manage your balance and transactions">
      <div className="space-y-6">

        {/* ── 1. HERO BALANCE CARD ── */}
        <div className="rounded-2xl overflow-hidden relative" style={{ background:"linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)" }}>
          {/* bg orbs */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div style={{ position:"absolute", width:300, height:300, borderRadius:"50%", top:-80, right:-60, background:"radial-gradient(circle, rgba(139,92,246,0.35) 0%, transparent 70%)" }}/>
            <div style={{ position:"absolute", width:200, height:200, borderRadius:"50%", bottom:-60, left:40, background:"radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)" }}/>
          </div>
          <div className="relative p-7 flex items-start justify-between gap-6">
            <div>
              <p className="text-indigo-200 text-[11px] font-semibold uppercase tracking-[0.12em] mb-2">Available Balance</p>
              <p className="text-white text-[44px] font-black leading-none mb-1" style={{ fontFamily:"'Geist',sans-serif" }}>₹12,45,250</p>
              <div className="flex items-center gap-4 mt-3">
                <div className="bg-white/10 border border-white/20 rounded-xl px-3.5 py-2">
                  <p className="text-indigo-200 text-[10px] uppercase tracking-wider mb-0.5">Daily Limit</p>
                  <p className="text-white text-[14px] font-bold">₹10,00,000</p>
                </div>
                <div className="bg-white/10 border border-white/20 rounded-xl px-3.5 py-2">
                  <p className="text-indigo-200 text-[10px] uppercase tracking-wider mb-0.5">Used Today</p>
                  <p className="text-white text-[14px] font-bold">₹2,32,500</p>
                  <p className="text-indigo-300 text-[10px] mt-0.5">23.2% of limit</p>
                </div>
                {/* Daily limit bar */}
                <div className="flex-1 max-w-[160px]">
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="text-indigo-200 text-[10px]">Limit used</p>
                    <p className="text-white text-[10px] font-bold">23.2%</p>
                  </div>
                  <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-300 to-violet-300" style={{ width:"23.2%" }}/>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2.5 flex-shrink-0">
              <button
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-bold text-indigo-700 transition-all hover:bg-indigo-50 active:scale-95"
                style={{ background:"rgba(255,255,255,0.95)", boxShadow:"0 4px 16px rgba(0,0,0,0.15)" }}
              >
                <Plus size={14}/> Add Money
              </button>
              <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-semibold text-white border border-white/30 hover:bg-white/10 transition-all">
                <ArrowDownCircle size={14}/> Withdraw
              </button>
            </div>
          </div>
        </div>

        {/* ── 2. KEY METRICS — designer hierarchy ── */}
        {/*
          Priority reasoning:
          - Total Spent (this month): most actionable — tells you burn rate RIGHT NOW
          - Total Loaded: confirms inflows match expectations
          - Pending Loads: requires attention — money in transit
          - This Month net: derived insight — highlighted inline in spent card
        */}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {/* Total Spent — PRIMARY, most actionable */}
          <div className="col-span-1 bg-card border border-border rounded-2xl p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10" style={{ background:"radial-gradient(circle, #ef4444, transparent)", transform:"translate(30%,-30%)" }}/>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">Total Spent</p>
              <span className="status-tag border-rose-500/20 bg-rose-500/10 text-rose-500">This Month</span>
            </div>
            <p className="text-[28px] font-black text-foreground mb-1" style={{ fontFamily:"'Geist',sans-serif" }}>₹4,16,300</p>
            <div className="flex items-center gap-1.5 text-[11px]">
              <ArrowUpRight size={12} className="text-rose-500"/>
              <span className="text-rose-500 font-semibold">+18.4%</span>
              <span className="text-muted-foreground">vs last month</span>
            </div>
            <div className="mt-3 pt-3 border-t border-border flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">68 transactions</span>
              <span className="text-foreground font-medium">Avg ₹6,122 / txn</span>
            </div>
          </div>

          {/* Total Loaded — SECONDARY */}
          <div className="col-span-1 bg-card border border-border rounded-2xl p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10" style={{ background:"radial-gradient(circle, #10b981, transparent)", transform:"translate(30%,-30%)" }}/>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">Total Loaded</p>
              <span className="status-tag border-emerald-500/20 bg-emerald-500/10 text-emerald-600">This Month</span>
            </div>
            <p className="text-[28px] font-black text-foreground mb-1" style={{ fontFamily:"'Geist',sans-serif" }}>₹18,50,000</p>
            <div className="flex items-center gap-1.5 text-[11px]">
              <ArrowUpRight size={12} className="text-emerald-500"/>
              <span className="text-emerald-500 font-semibold">+32.1%</span>
              <span className="text-muted-foreground">vs last month</span>
            </div>
            <div className="mt-3 pt-3 border-t border-border flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">12 load requests</span>
              <span className="text-emerald-600 font-semibold">Net +₹14,33,700</span>
            </div>
          </div>

          {/* Pending Loads — ATTENTION REQUIRED */}
          <div className={`col-span-1 bg-card border rounded-2xl p-5 relative overflow-hidden ${LOAD_REQUESTS.filter(r=>r.status==="processing"||r.status==="pending").length > 0 ? "border-amber-500/30" : "border-border"}`}>
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10" style={{ background:"radial-gradient(circle, #f59e0b, transparent)", transform:"translate(30%,-30%)" }}/>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">Pending Loads</p>
              {LOAD_REQUESTS.filter(r=>r.status==="processing"||r.status==="pending").length > 0 && (
                <span className="status-tag border-amber-500/20 bg-amber-500/10 text-amber-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse inline-block"/>
                  In Transit
                </span>
              )}
            </div>
            <p className="text-[28px] font-black text-foreground mb-1" style={{ fontFamily:"'Geist',sans-serif" }}>₹7,50,000</p>
            <div className="flex items-center gap-1.5 text-[11px]">
              <Clock size={12} className="text-amber-500"/>
              <span className="text-amber-500 font-semibold">2 requests</span>
              <span className="text-muted-foreground">awaiting credit</span>
            </div>
            <div className="mt-3 pt-3 border-t border-border text-[11px]">
              <span className="text-muted-foreground">Expected within </span>
              <span className="text-foreground font-medium">2–4 hours</span>
            </div>
          </div>
        </div>

        {/* ── 3. LOAD REQUESTS ── */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div>
              <p className="text-[14px] font-bold text-foreground" style={{ fontFamily:"'Geist',sans-serif" }}>Load Requests</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Recent money load history</p>
            </div>
            <button className="flex items-center gap-1.5 text-[12px] font-semibold text-indigo-500 hover:text-indigo-400 transition-colors">
              <Plus size={13}/> New Load
            </button>
          </div>
          <div className="divide-y divide-border">
            {LOAD_REQUESTS.map(req => (
              <div key={req.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-muted/20 transition-colors">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  req.status === "completed" ? "bg-emerald-500/10" :
                  req.status === "failed"    ? "bg-rose-500/10"    :
                  req.status === "processing"? "bg-indigo-500/10"  : "bg-amber-500/10"
                }`}>
                  {req.status === "completed" ? <CheckCircle2 size={15} className="text-emerald-500"/> :
                   req.status === "failed"    ? <AlertTriangle size={15} className="text-rose-500"/>   :
                   req.status === "processing"? <RefreshCw size={15} className="text-indigo-500"/>     :
                   <Clock size={15} className="text-amber-500"/>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-semibold text-foreground">{req.bank}</p>
                    <span className="status-tag border-border bg-muted text-muted-foreground">{req.method}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{req.initiated} · ETA: {req.eta}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-[14px] font-bold text-foreground" style={{ fontFamily:"'Geist Mono',monospace" }}>+{fmtINR(req.amount)}</p>
                  <span className={`status-tag capitalize ${loadStatusStyle[req.status]}`}>{req.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── 4. TRANSACTION HISTORY ── */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div>
              <p className="text-[14px] font-bold text-foreground" style={{ fontFamily:"'Geist',sans-serif" }}>Transaction History</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{filtered.length} transactions</p>
            </div>
            <div className="flex items-center gap-2">
              {/* Search */}
              <div className="relative">
                <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"/>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search transactions…"
                  className="pl-8 pr-3 py-1.5 bg-muted border border-border rounded-lg text-[12px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/60 w-48"
                />
              </div>
              {/* Type filter */}
              <div className={`flex items-center gap-0.5 p-1 rounded-xl border border-border ${isDark?"bg-white/[0.03]":"bg-muted/40"}`}>
                {(["all","load","spend","refund","transfer"] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTypeFilter(t)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition-colors ${typeFilter === t ? "bg-indigo-500 text-white" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    {t === "all" ? "All" : t}
                  </button>
                ))}
              </div>
              {/* Export */}
              <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-muted hover:bg-muted/80 text-[12px] font-semibold text-foreground transition-colors">
                <Download size={12}/> Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full" style={{ minWidth: 820 }}>
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {["Date & Time","ID","Type","Description","Amount","Balance"].map(h => (
                    <th key={h} className="text-left text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(tx => {
                  const isCredit = tx.amount > 0;
                  const ts = txTypeStyle[tx.type];
                  return (
                    <tr key={tx.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="text-[12.5px] text-foreground font-medium">{tx.date}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{tx.time}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[11px] text-indigo-500 font-medium" style={{ fontFamily:"'Geist Mono',monospace" }}>{tx.id}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                          <span className={`w-2 h-2 rounded-full ${ts.dot} flex-shrink-0`}/>
                          {ts.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 max-w-[240px]">
                        <p className="text-[12.5px] text-foreground truncate">{tx.desc}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[13px] font-bold tabular-nums ${isCredit ? "text-emerald-500" : "text-rose-500"}`} style={{ fontFamily:"'Geist Mono',monospace" }}>
                          {isCredit ? "+" : ""}{fmtINR(tx.amount)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[12.5px] font-semibold text-foreground tabular-nums" style={{ fontFamily:"'Geist Mono',monospace" }}>{fmtINR(tx.balance)}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Wallet size={28} className="mx-auto mb-3 opacity-30"/>
              <p className="text-[13px]">No transactions match your filters</p>
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}

function DashboardPage({ onViewAllTransactions, isInitialAccount = false, kycStatus = "pending", onCompleteKyc }: { onViewAllTransactions: (tab: DashboardTransactionTab) => void; isInitialAccount?: boolean; kycStatus?: KycStatus; onCompleteKyc?: () => void }) {
  const [overviewRange, setOverviewRange] = useState<OverviewRange>("Daily");
  const [comparisonRange, setComparisonRange] = useState<ComparisonRange>("Last month");
  if (isInitialAccount) {
    const showKycNudge = kycStatus !== "completed";
    return (
      <div className="dashboard-borderless flex-1 overflow-y-auto bg-background px-5 py-7 sm:px-8">
        <div className="mx-auto max-w-[1180px] space-y-6">
          <div><h2 className="text-[22px] font-bold text-foreground">Welcome to Treflo Pay</h2><p className="mt-1 text-[12px] text-muted-foreground">Your workspace is ready. Start by completing account setup.</p></div>
          {showKycNudge && <div className={`flex flex-col gap-5 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between ${kycStatus === "failed" ? "border-rose-500/25 bg-rose-500/5" : "border-amber-500/25 bg-amber-500/5"}`}>
            <div className="flex items-start gap-3"><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${kycStatus === "failed" ? "bg-rose-500/10 text-rose-500" : "bg-amber-500/10 text-amber-500"}`}><ShieldCheck size={18}/></span><div><h3 className="text-[15px] font-bold text-foreground">Complete your KYC verification</h3><p className="mt-1 text-[12px] leading-5 text-muted-foreground">Complete your KYC verification to finish setting up your business account.</p>{kycStatus !== "pending" && <span className="mt-2 inline-flex rounded-lg bg-background/80 px-2 py-1 text-[10px] font-semibold capitalize text-muted-foreground">{kycStatus.replace("_", " ")}</span>}</div></div>
            <button type="button" onClick={onCompleteKyc} className="h-10 shrink-0 rounded-xl bg-indigo-500 px-5 text-[12px] font-bold text-white hover:bg-indigo-400">Complete KYC</button>
          </div>}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <EmptyMetricCard label="Total collections" value="₹0" Icon={ArrowDownCircle}/>
            <EmptyMetricCard label="Available balance" value="₹0" Icon={Wallet}/>
            <EmptyMetricCard label="Transactions" value="0" Icon={ArrowLeftRight}/>
            <EmptyMetricCard label="Settlements" value="—" Icon={Clock} unavailable/>
          </div>
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 text-center"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-muted-foreground"><Activity size={18}/></span><h3 className="mt-4 text-[14px] font-bold text-foreground">Your dashboard is ready</h3><p className="mt-1 max-w-sm text-[11px] leading-5 text-muted-foreground">Payment, payout, settlement, and wallet activity will appear here after your first transaction.</p></div>
        </div>
      </div>
    );
  }
  return (
    <div className="dashboard-ambient dashboard-borderless flex flex-1 flex-col overflow-hidden bg-background">
      <div className="dashboard-ambient__content flex-1 space-y-12 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7" style={{ scrollbarWidth: "thin" }}>
        <section aria-labelledby="dashboard-today-heading">
          <div className="flex items-center justify-between gap-5 border-b border-border pb-3">
            <div>
              <h2 id="dashboard-today-heading" className="text-[22px] font-semibold leading-7 text-foreground">Today</h2>
              <p className="mt-0.5 text-[13px] text-muted-foreground">Welcome back, Ardour</p>
            </div>
            <DaypartIllustration/>
          </div>

          <div className="grid gap-8 pt-7 lg:grid-cols-[minmax(0,2fr)_minmax(240px,1fr)] lg:gap-12">
            <div className="space-y-8">
              <div>
                <p className="text-[13px] text-foreground">Available Balance</p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <p className="text-[26px] font-bold leading-8 text-foreground tabular-nums">₹24,340<span className="font-normal">.00</span></p>
                  <span className="inline-flex items-center gap-0.5 rounded-lg bg-emerald-500/10 px-2 py-0.5 text-[12px] font-bold text-emerald-500"><ArrowUpRight size={12}/>11.2%</span>
                </div>
                <p className="mt-0.5 text-[13px] text-muted-foreground">12:34 PM</p>
              </div>

              <div>
                <p className="text-[13px] text-muted-foreground">Daily limit</p>
                <p className="mt-1 text-[16px] font-semibold text-foreground tabular-nums">₹10,000.00</p>
                <div className="mt-3 h-0.5 overflow-hidden rounded-full bg-border"><div className="h-full w-[33.4%] rounded-full bg-indigo-500"/></div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px]"><span className="text-muted-foreground">Limit used:</span><span className="text-foreground">₹3,000.00</span><span className="rounded bg-emerald-500/10 px-1 py-0.5 font-medium text-emerald-500">33.4%</span></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5 sm:gap-8 lg:grid-cols-1 lg:gap-8">
              {([
                { label: "Payin", value: "₹550.00", current: 550, previous: 345, comparison: "vs ₹345.0 last month", tab: "payin" as const, accent: "emerald" as const },
                { label: "Payouts", value: "₹0.00", current: 0, previous: 0, comparison: "vs ₹0.0 last month", tab: "payout" as const, accent: "violet" as const },
              ]).map(item => <button type="button" key={item.label} onClick={() => onViewAllTransactions(item.tab)} className="group flex min-w-0 items-end gap-4 rounded-lg text-left outline-none transition-colors hover:bg-muted/30 focus-visible:ring-2 focus-visible:ring-indigo-500/40 sm:px-2 sm:py-1">
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-medium text-foreground">{item.label}</span>
                  <span className="mt-2 block text-[22px] font-semibold leading-7 text-foreground tabular-nums">{item.value}</span>
                  <span className="mt-1 block truncate text-[13px] text-muted-foreground">{item.comparison}</span>
                </span>
                <MiniVolumeBars current={item.current} previous={item.previous} accent={item.accent}/>
              </button>)}
            </div>
          </div>
        </section>

        <section className="space-y-4" aria-labelledby="dashboard-overview-heading">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="dashboard-overview-heading" className="text-[22px] font-semibold leading-7 text-foreground">Your overview</h2>
              <p className="mt-2 text-[12px] text-muted-foreground">Updated a few moments ago</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="mr-1 text-muted-foreground">Date range</span>
              <label className="relative">
                <span className="sr-only">Overview date range</span>
                <select value={overviewRange} onChange={event => setOverviewRange(event.target.value as OverviewRange)} className="h-9 appearance-none rounded-full border border-indigo-500/20 bg-transparent py-0 pl-3 pr-8 text-[12px] text-muted-foreground outline-none focus:border-foreground/50">
                  <option>Daily</option><option>Weekly</option><option>Monthly</option>
                </select>
                <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-indigo-500"/>
              </label>
              <span className="ml-1 text-muted-foreground">Compare</span>
              <label className="relative">
                <span className="sr-only">Comparison period</span>
                <select value={comparisonRange} onChange={event => setComparisonRange(event.target.value as ComparisonRange)} className="h-9 appearance-none rounded-full border border-indigo-500/20 bg-transparent py-0 pl-3 pr-8 text-[12px] text-muted-foreground outline-none focus:border-foreground/50">
                  <option>Last week</option><option>Last month</option><option>Last year</option>
                </select>
                <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-indigo-500"/>
              </label>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {OVERVIEW_METRICS.map(metric => <KPICard key={metric.id} metric={metric} range={overviewRange} comparisonRange={comparisonRange}/>) }
          </div>
        </section>

        <DashboardTransactionWidget onViewAll={onViewAllTransactions}/>
        <div className="h-2"/>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAYIN TABLE WIDGET
// ─────────────────────────────────────────────────────────────────────────────

function WalletPage({ onAddMoney, balance }: { onAddMoney: () => void; balance: number }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const dailyLimit = 1000000; const usedToday = 232500; const usage = Math.round((usedToday / dailyLimit) * 100);
  const rows = WALLET_TXN.filter(row => (filter === "all" || row.type === filter) && `${row.id} ${row.desc}`.toLowerCase().includes(query.toLowerCase()));
  return <PageLayout title="Wallet" subtitle="Balance, limits, and wallet activity">
    <div className="space-y-4 sm:space-y-5">
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-10">
          <div className="min-w-0">
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-foreground">Total balance</p>
                <p className="mt-2 truncate text-[28px] font-bold leading-none text-foreground sm:text-[32px]" style={{fontFamily:"'Geist',sans-serif"}}>{fmtINR(balance)}</p>
              </div>
              <Btn variant="primary" onClick={onAddMoney}><Plus size={14}/>Add money</Btn>
            </div>
            <p className="mt-2 text-[12px] text-muted-foreground">Available for payouts and transfers</p>
            <div className="mt-7 w-full">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]"><span className="font-medium text-foreground">Daily payout limit</span><span className="text-muted-foreground">{fmtINR(usedToday)} of {fmtINR(dailyLimit)}</span></div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-violet-600 transition-[width] duration-500 ease-out" style={{width:`${usage}%`}}/></div>
              <div className="mt-2 flex justify-between gap-3 text-[11px] text-muted-foreground"><span>{usage}% used today</span><span>{fmtINR(dailyLimit - usedToday)} remaining</span></div>
            </div>
          </div>
          <div className="border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0"><p className="text-[13px] font-medium text-foreground">Pending credits</p><p className="mt-2 text-[22px] font-bold leading-none text-foreground">₹7,50,000</p><p className="mt-2 text-[12px] text-muted-foreground">2 loads processing</p></div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{WALLET_METRIC_CARDS.map(card => {
        const unavailable = card.value === null;
        const empty = card.value === 0;
        return <div key={card.id} className="group flex min-h-[168px] flex-col gap-3 rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"><div className="flex items-start justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 transition-transform group-hover:scale-105"><card.Icon size={16} className="text-violet-500"/></span>{unavailable ? <span className="inline-flex items-center gap-1 rounded-lg bg-muted px-2 py-0.5 text-[12px] font-medium text-muted-foreground"><AlertCircle size={12}/>Unavailable</span> : empty ? <span className="rounded-lg bg-muted px-2 py-0.5 text-[12px] font-medium text-muted-foreground">No activity</span> : <span className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-[12px] font-semibold ${card.tone === "success" ? "bg-emerald-500/10 text-emerald-500" : "bg-indigo-500/10 text-indigo-500"}`}>{card.direction === "up" ? <ArrowUpRight size={12}/> : card.direction === "down" ? <ArrowDownRight size={12}/> : null} {card.badge}</span>}</div><div><p className={`mb-1.5 text-[22px] font-bold leading-none ${unavailable ? "text-muted-foreground" : "text-foreground"}`}>{unavailable ? "—" : fmtINR(card.value)}</p><p className="text-[13px] font-medium text-foreground">{card.label}</p></div><p className="mt-auto border-t border-border pt-2.5 text-[12px] text-muted-foreground">{unavailable ? "Data is temporarily unavailable" : empty ? "No activity in this period" : card.comparison}</p></div>;
      })}</div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-5"><div><p className="text-[15px] font-semibold text-foreground">Wallet activity</p><p className="mt-0.5 text-[11px] text-muted-foreground">Loads, payouts, refunds, and transfers</p></div><div className="flex w-full gap-2 sm:w-auto"><div className="relative min-w-0 flex-1 sm:w-40 sm:flex-none"><Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search activity" className="h-11 w-full rounded-xl border border-border bg-muted/30 pl-9 pr-3 text-[13px] sm:h-9 sm:text-[12px]"/></div><button type="button" onClick={() => setMobileFiltersOpen(true)} className="flex h-11 items-center gap-2 rounded-xl border border-border px-3 text-[12px] font-medium text-foreground sm:hidden"><SlidersHorizontal size={15}/>Filter</button><select value={filter} onChange={event => setFilter(event.target.value)} className="hidden h-9 rounded-xl border border-border bg-muted/30 px-3 text-[12px] text-foreground sm:block"><option value="all">All activity</option><option value="load">Loads</option><option value="spend">Payouts</option><option value="refund">Refunds</option><option value="transfer">Transfers</option></select></div></div>
        <MobileTableHint/>
        <div className="overflow-x-auto"><table className="w-full min-w-[680px]"><thead><tr className="border-b border-border bg-muted/30">{["Date", "Reference", "Activity", "Amount", "Balance"].map(header => <th key={header} className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{header}</th>)}</tr></thead><tbody>{rows.slice(0, 6).map(row => <tr key={row.id} className="border-b border-border last:border-0"><td className="px-5 py-3 text-[11px] text-muted-foreground">{row.date} · {row.time}</td><td className="px-5 py-3 text-[11px] text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{row.id}</td><td className="px-5 py-3 text-[12px] text-foreground">{row.desc}</td><td className="px-5 py-3 text-[12px] font-bold text-foreground">{row.amount > 0 ? "+" : "−"}{fmtINR(Math.abs(row.amount))}</td><td className="px-5 py-3 text-[12px] font-medium text-foreground">{fmtINR(row.balance)}</td></tr>)}</tbody></table></div>
        {rows.length === 0 && <div className="p-8 text-center text-[12px] text-muted-foreground">No activity matches this filter.</div>}
      </div>
    </div>
    <MobileBottomSheet open={mobileFiltersOpen} title="Filter activity" onClose={() => setMobileFiltersOpen(false)}><div className="space-y-1">{[["all","All activity"],["load","Loads"],["spend","Payouts"],["refund","Refunds"],["transfer","Transfers"]].map(([value,label]) => <button key={value} type="button" onClick={() => setFilter(value)} className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-[14px] ${filter === value ? "bg-indigo-500/10 font-semibold text-indigo-500" : "text-foreground hover:bg-muted"}`}>{label}{filter === value && <Check size={16}/>}</button>)}</div><button type="button" onClick={() => setMobileFiltersOpen(false)} className="mt-6 h-12 w-full rounded-xl bg-indigo-500 text-[14px] font-semibold text-white">Show {rows.length} results</button></MobileBottomSheet>
  </PageLayout>;
}

type AddMoneyMethod = "upi" | "qr" | "bank";
type AddMoneyStage = "amount" | "method" | "processing" | "success" | "failure";

const flowPrimaryClass = "flex h-[52px] w-full items-center justify-center gap-2 rounded-xl px-5 text-[14px] font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/20 active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none";
const flowPrimaryStyle = { background:"linear-gradient(135deg,#6366F1,#8B5CF6)" };

function FlowPrimaryButton({ children, onClick, disabled = false, type = "button" }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; type?: "button" | "submit" }) {
  return <button type={type} onClick={onClick} disabled={disabled} className={flowPrimaryClass} style={flowPrimaryStyle}>{children}</button>;
}

function AddMoneyPage({ onBack, currentBalance, onComplete }: { onBack: () => void; currentBalance: number; onComplete: (amount: number) => void }) {
  const [stage, setStage] = useState<AddMoneyStage>("amount");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<AddMoneyMethod>("upi");
  const [bankRail, setBankRail] = useState("IMPS");
  const [selectedApp, setSelectedApp] = useState("Google Pay");
  const [error, setError] = useState("");
  const [qrSeconds, setQrSeconds] = useState(300);
  const creditedRef = useRef(false);
  const numericAmount = Number(amount);
  const maximum = method === "bank" ? 1000000 : 100000;
  const reference = "LOAD-260901-841";
  const qrExpired = qrSeconds <= 0;
  const qrValue = `upi://pay?pa=wallet@treflo&pn=Treflo%20Pay&am=${numericAmount.toFixed(2)}&cu=INR&tr=${reference}`;

  useEffect(() => {
    if (stage !== "method" || method !== "qr" || qrExpired) return;
    const timer = window.setInterval(() => setQrSeconds(seconds => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [stage, method, qrExpired]);

  useEffect(() => {
    if (stage !== "processing") return;
    const timer = window.setTimeout(() => {
      if (!creditedRef.current) { creditedRef.current = true; onComplete(numericAmount); }
      setStage("success");
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [stage, numericAmount, onComplete]);

  function validateAmount(enforceMethodLimit = true) {
    if (!numericAmount) return "Enter an amount to continue.";
    if (numericAmount < 100) return "Minimum add-money amount is ₹100.";
    const limit = enforceMethodLimit ? maximum : 1000000;
    if (numericAmount > limit) return `Maximum for this method is ${fmtINR(limit)}.`;
    return "";
  }

  function continueToMethod() {
    const message = validateAmount(false);
    setError(message);
    if (!message) { if (numericAmount > 100000) setMethod("bank"); setStage("method"); }
  }

  function startPayment() {
    const message = validateAmount();
    if (method === "qr" && qrExpired) { setError("This QR code has expired. Generate a new code to continue."); return; }
    setError(message);
    if (!message) setStage("processing");
  }

  function restart() {
    creditedRef.current = false; setStage("amount"); setAmount(""); setMethod("upi"); setError(""); setQrSeconds(300);
  }

  const step = stage === "amount" ? 1 : stage === "method" ? 2 : 3;
  const methodCopy: Record<AddMoneyMethod, { title: string; description: string; Icon: typeof Smartphone }> = {
    upi: { title:"UPI apps", description:"Open a supported UPI app and approve securely.", Icon:Smartphone },
    qr: { title:"Scan QR code", description:"Scan a one-time QR with any UPI app.", Icon:QrCode },
    bank: { title:"Bank transfer", description:"Transfer using IMPS, NEFT, or RTGS.", Icon:Banknote },
  };

  return <PageLayout title="Add money" subtitle="Add funds securely to your Treflo Pay wallet" onBack={onBack}>
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-5 flex items-center gap-2" aria-label={`Step ${step} of 3`}>
        {["Amount","Payment method","Confirmation"].map((label,index) => <div key={label} className="flex min-w-0 flex-1 items-center gap-2"><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${step > index + 1 ? "bg-emerald-500 text-white" : step === index + 1 ? "bg-indigo-500 text-white" : "bg-muted text-muted-foreground"}`}>{step > index + 1 ? <Check size={13}/> : index + 1}</span><span className={`hidden truncate text-[12px] sm:block ${step === index + 1 ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{label}</span>{index < 2 && <span className="h-px min-w-3 flex-1 bg-border"/>}</div>)}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          {stage === "amount" && <div className="p-5 sm:p-7">
            <p className="text-[18px] font-semibold text-foreground">How much would you like to add?</p>
            <p className="mt-1 text-[12px] text-muted-foreground">Available balance updates after payment confirmation.</p>
            <div className={`mt-7 flex items-center rounded-2xl border bg-background px-4 transition-colors ${error ? "border-rose-500" : "border-border focus-within:border-foreground/60"}`}><span className="text-[24px] font-medium text-muted-foreground">₹</span><input autoFocus value={amount} onChange={event => { setAmount(event.target.value.replace(/\D/g, "")); setError(""); }} onKeyDown={event => { if (event.key === "Enter") continueToMethod(); }} placeholder="0" inputMode="numeric" aria-label="Amount to add" className="h-[72px] min-w-0 flex-1 bg-transparent px-3 text-[28px] font-semibold text-foreground outline-none placeholder:text-muted-foreground/40"/></div>
            {error ? <p className="mt-2 flex items-center gap-1.5 text-[12px] text-rose-500"><AlertCircle size={13}/>{error}</p> : <p className="mt-2 text-[11px] text-muted-foreground">Minimum ₹100 · UPI limit ₹1,00,000 per transaction</p>}
            <div className="mt-5 grid grid-cols-4 gap-2">{[500,1000,5000,10000].map(value => <button type="button" key={value} onClick={() => { setAmount(String(value)); setError(""); }} className="min-h-10 rounded-xl border border-border bg-muted/20 text-[12px] font-medium text-foreground hover:border-indigo-500/30 hover:bg-indigo-500/5">+{fmtINR(value)}</button>)}</div>
            <div className="mt-7"><FlowPrimaryButton onClick={continueToMethod} disabled={!amount}>Continue <ChevronRight size={15}/></FlowPrimaryButton></div>
          </div>}

          {stage === "method" && <div>
            <div className="border-b border-border p-5 sm:p-7"><div className="flex items-center justify-between gap-4"><div><p className="text-[18px] font-semibold text-foreground">Choose how to pay</p><p className="mt-1 text-[12px] text-muted-foreground">Use UPI or transfer directly from your bank.</p></div><button type="button" onClick={() => { setStage("amount"); setError(""); }} className="text-[12px] font-semibold text-indigo-500 hover:text-indigo-400">Edit amount</button></div><div className="mt-5 grid gap-2 sm:grid-cols-3">{(Object.entries(methodCopy) as Array<[AddMoneyMethod, typeof methodCopy[AddMoneyMethod]]>).map(([id,item]) => <button key={id} type="button" onClick={() => { setMethod(id); setError(""); }} className={`flex min-h-[76px] items-start gap-3 rounded-xl border p-3 text-left transition-colors ${method === id ? "border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500/20" : "border-border hover:bg-muted/35"}`}><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${method === id ? "bg-indigo-500 text-white" : "bg-muted text-muted-foreground"}`}><item.Icon size={17}/></span><span><span className="block text-[12px] font-semibold text-foreground">{item.title}</span><span className="mt-0.5 block text-[10px] leading-4 text-muted-foreground">{item.description}</span></span></button>)}</div></div>

            <div className="p-5 sm:p-7">
              {method === "upi" && <div><p className="text-[13px] font-semibold text-foreground">Select a UPI app</p><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{["Google Pay","PhonePe","Paytm","BHIM"].map(app => <button type="button" key={app} onClick={() => setSelectedApp(app)} className={`min-h-12 rounded-xl border px-3 text-[12px] font-medium ${selectedApp === app ? "border-indigo-500 bg-indigo-500/5 text-indigo-500" : "border-border text-foreground hover:bg-muted"}`}>{app}</button>)}</div><div className="mt-4 flex items-start gap-2 rounded-xl bg-muted/35 p-3 text-[11px] leading-5 text-muted-foreground"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-500"/>You will approve {fmtINR(numericAmount)} inside {selectedApp}. Never enter your UPI PIN on Treflo Pay.</div></div>}

              {method === "qr" && <div className="flex flex-col items-center text-center"><div className={`rounded-2xl border bg-white p-4 ${qrExpired ? "border-rose-200 opacity-45" : "border-gray-200"}`}><QRCodeSVG value={qrValue} size={188} level="M" marginSize={1}/></div><p className="mt-4 text-[13px] font-semibold text-foreground">Scan and pay {fmtINR(numericAmount)}</p><p className={`mt-1 text-[11px] ${qrExpired ? "text-rose-500" : "text-muted-foreground"}`}>{qrExpired ? "QR code expired" : `Expires in ${Math.floor(qrSeconds / 60)}:${String(qrSeconds % 60).padStart(2,"0")}`}</p>{qrExpired && <button type="button" onClick={() => { setQrSeconds(300); setError(""); }} className="mt-3 text-[12px] font-semibold text-indigo-500">Generate new QR code</button>}<p className="mt-3 max-w-sm text-[11px] leading-5 text-muted-foreground">Open any UPI app, scan this one-time code, and pay the exact amount. Duplicate payments are automatically flagged for review.</p></div>}

              {method === "bank" && <div><div className="grid grid-cols-3 gap-2">{["IMPS","NEFT","RTGS"].map(rail => <button type="button" key={rail} onClick={() => setBankRail(rail)} disabled={rail === "RTGS" && numericAmount < 200000} className={`min-h-11 rounded-xl border text-[12px] font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${bankRail === rail ? "border-indigo-500 bg-indigo-500/5 text-indigo-500" : "border-border text-foreground"}`}>{rail}</button>)}</div><div className="mt-4 divide-y divide-border rounded-xl border border-border bg-muted/20 px-4">{[["Beneficiary","Treflo Pay Wallet"],["Account number","04321987654321"],["IFSC","HDFC0000001"],["Reference",reference]].map(([label,value]) => <div key={label} className="flex items-center justify-between gap-4 py-3"><span className="text-[11px] text-muted-foreground">{label}</span><span className="text-right text-[12px] font-semibold text-foreground">{value}</span></div>)}</div><p className="mt-3 text-[11px] leading-5 text-muted-foreground">Include the reference exactly. {bankRail === "IMPS" ? "IMPS is usually credited within minutes." : bankRail === "NEFT" ? "NEFT is credited after bank confirmation." : "RTGS is available for transfers of ₹2,00,000 or more."}</p></div>}

              {error && <p className="mt-4 flex items-center gap-1.5 text-[12px] text-rose-500"><AlertCircle size={13}/>{error}</p>}
              <div className="mt-6"><FlowPrimaryButton onClick={startPayment} disabled={method === "qr" && qrExpired}>{method === "upi" ? `Continue with ${selectedApp}` : method === "qr" ? "I’ve completed the payment" : "I’ve made the bank transfer"}<ChevronRight size={15}/></FlowPrimaryButton></div>
            </div>
          </div>}

          {stage === "processing" && <div className="flex min-h-[430px] flex-col items-center justify-center p-7 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10"><RefreshCw size={25} className="animate-spin text-indigo-500"/></span><h2 className="mt-5 text-[20px] font-semibold text-foreground">Confirming your payment</h2><p className="mt-2 max-w-sm text-[12px] leading-5 text-muted-foreground">Please wait while we confirm {fmtINR(numericAmount)} with the payment network. Do not close this page.</p><button type="button" onClick={() => setStage("failure")} className="mt-8 text-[12px] font-semibold text-muted-foreground hover:text-rose-500">Cancel payment</button></div>}

          {stage === "success" && <div className="flex min-h-[430px] flex-col items-center justify-center p-7 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10"><CheckCircle2 size={28} className="text-emerald-500"/></span><h2 className="mt-5 text-[20px] font-semibold text-foreground">Money added successfully</h2><p className="mt-2 max-w-sm text-[12px] leading-5 text-muted-foreground">{fmtINR(numericAmount)} is now available in your Treflo Pay wallet.</p><div className="mt-5 w-full max-w-sm divide-y divide-border rounded-xl border border-border bg-muted/20 px-4 text-left">{[["Reference",reference],["Method",method === "upi" ? selectedApp : method === "qr" ? "UPI QR" : bankRail],["Status","Completed"]].map(([label,value]) => <div key={label} className="flex justify-between gap-4 py-3 text-[11px]"><span className="text-muted-foreground">{label}</span><span className="font-semibold text-foreground">{value}</span></div>)}</div><div className="mt-6 w-full max-w-sm"><FlowPrimaryButton onClick={onBack}>Back to wallet</FlowPrimaryButton><button type="button" onClick={restart} className="mt-3 h-10 w-full text-[12px] font-semibold text-indigo-500">Add more money</button></div></div>}

          {stage === "failure" && <div className="flex min-h-[430px] flex-col items-center justify-center p-7 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10"><AlertCircle size={27} className="text-rose-500"/></span><h2 className="mt-5 text-[20px] font-semibold text-foreground">Payment not completed</h2><p className="mt-2 max-w-sm text-[12px] leading-5 text-muted-foreground">No money was added or debited by Treflo Pay. If your bank shows a debit, it will be reconciled automatically.</p><div className="mt-6 w-full max-w-sm"><FlowPrimaryButton onClick={() => setStage("method")}>Try another method</FlowPrimaryButton><button type="button" onClick={onBack} className="mt-3 h-10 w-full text-[12px] font-semibold text-muted-foreground">Back to wallet</button></div></div>}
        </section>

        <aside className="h-fit rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-4"><p className="text-[13px] font-semibold text-foreground">Wallet summary</p><div className="mt-4 space-y-3">{[["Current balance",fmtINR(stage === "success" ? Math.max(0, currentBalance - numericAmount) : currentBalance)],["Adding",numericAmount ? fmtINR(numericAmount) : "—"],["Balance after payment",numericAmount ? fmtINR(stage === "success" ? currentBalance : currentBalance + numericAmount) : "—"]].map(([label,value]) => <div key={label} className="flex items-center justify-between gap-3 text-[12px]"><span className="text-muted-foreground">{label}</span><span className="font-semibold text-foreground">{value}</span></div>)}</div><div className="mt-5 border-t border-border pt-4"><p className="flex items-center gap-2 text-[11px] font-medium text-foreground"><ShieldCheck size={14} className="text-emerald-500"/>Secure and encrypted</p><p className="mt-2 text-[10px] leading-4 text-muted-foreground">Payments are verified before your wallet balance changes. Treflo Pay never asks for your UPI PIN.</p></div></aside>
      </div>
    </div>
  </PageLayout>;
}

const PAYOUT_TRANSACTIONS = [
  { id: "POT240709001", recipient: "Suresh Menon",   utr: "240709151234", amount: 45000,  method: "NEFT", status: "success", date: "Today, 15:12", bank: "HDFC •••• 1234" },
  { id: "POT240709002", recipient: "Priti Agarwal",  utr: "240709143301", amount: 62000,  method: "IMPS", status: "success", date: "Today, 14:33", bank: "ICICI •••• 5678" },
  { id: "POT240709003", recipient: "Karan Mehta",    utr: "240709130022", amount: 38000,  method: "NEFT", status: "pending", date: "Today, 13:00", bank: "SBI •••• 9012"   },
  { id: "POT240709004", recipient: "Deepa Sharma",   utr: "240709121145", amount: 91500,  method: "RTGS", status: "success", date: "Today, 12:11", bank: "Axis •••• 3456"  },
  { id: "POT240709005", recipient: "Vijay Kulkarni", utr: "240709110933", amount: 17800,  method: "IMPS", status: "failed",  date: "Today, 11:09", bank: "Kotak •••• 7890" },
];

function PayinTable() {
  const [tab, setTab] = useState<"payin"|"payout">("payin");
  const { isDark } = useTheme();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    setScrollable(el.scrollWidth > el.clientWidth);
    const obs = new ResizeObserver(() => setScrollable(el.scrollWidth > el.clientWidth));
    obs.observe(el);
    return () => obs.disconnect();
  }, [tab]);

  const rows = tab === "payin" ? PAYIN_TRANSACTIONS.slice(0, 5) : PAYOUT_TRANSACTIONS.slice(0, 5);

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className={`flex items-center gap-0.5 p-1 rounded-xl border border-border ${isDark?"bg-white/[0.03]":"bg-muted/40"}`}>
          {(["payin","payout"] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${tab===t?"bg-indigo-500 text-white":"text-muted-foreground hover:text-foreground"}`}
            >
              {t === "payin" ? "Pay In" : "Pay Out"}
            </button>
          ))}
        </div>
        <button className="text-[12px] text-indigo-500 hover:text-indigo-400 font-semibold flex items-center gap-1 transition-colors">
          View all <ChevronRight size={12}/>
        </button>
      </div>

      {/* Scroll hint bar */}
      {scrollable && (
        <div className="h-0.5 mx-6 mt-3 mb-0 rounded-full bg-muted overflow-hidden">
          <div className="h-full w-1/3 bg-indigo-500/30 rounded-full animate-pulse"/>
        </div>
      )}

      {/* Table */}
      <MobileTableHint />
      <div
        ref={scrollRef}
        className="overflow-x-auto"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(99,102,241,0.25) transparent",
        }}
      >
        {tab === "payin" ? (
          <table className="w-full" style={{minWidth:680}}>
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Payin ID","Sender","UTR / Ref","Amount","Method","Status","Date"].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground px-5 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((t: typeof PAYIN_TRANSACTIONS[number]) => (
                <tr key={t.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-3.5"><span className="text-[11px] text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{t.id}</span></td>
                  <td className="px-5 py-3.5 text-[13px] font-medium text-foreground whitespace-nowrap">{t.sender}</td>
                  <td className="px-5 py-3.5"><span className="text-[11px] text-muted-foreground" style={{fontFamily:"'Geist Mono',monospace"}}>{t.utr}</span></td>
                  <td className="px-5 py-3.5 text-[13px] font-bold text-foreground whitespace-nowrap" style={{fontFamily:"'Geist Mono',monospace"}}>{fmtINR(t.amount)}</td>
                  <td className="px-5 py-3.5"><MethodTag method={t.method}/></td>
                  <td className="px-5 py-3.5"><TxStatus status={t.status}/></td>
                  <td className="px-5 py-3.5 text-[12px] text-muted-foreground whitespace-nowrap">{t.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full" style={{minWidth:680}}>
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Payout ID","Recipient","UTR / Ref","Amount","Method","Status","Date"].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground px-5 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PAYOUT_TRANSACTIONS.slice(0,5).map(t => (
                <tr key={t.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-3.5"><span className="text-[11px] text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{t.id}</span></td>
                  <td className="px-5 py-3.5 text-[13px] font-medium text-foreground whitespace-nowrap">{t.recipient}</td>
                  <td className="px-5 py-3.5"><span className="text-[11px] text-muted-foreground" style={{fontFamily:"'Geist Mono',monospace"}}>{t.utr}</span></td>
                  <td className="px-5 py-3.5 text-[13px] font-bold text-foreground whitespace-nowrap" style={{fontFamily:"'Geist Mono',monospace"}}>{fmtINR(t.amount)}</td>
                  <td className="px-5 py-3.5"><MethodTag method={t.method}/></td>
                  <td className="px-5 py-3.5"><TxStatus status={t.status}/></td>
                  <td className="px-5 py-3.5 text-[12px] text-muted-foreground whitespace-nowrap">{t.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-6 py-3 border-t border-border bg-muted/20">
        <p className="text-[11px] text-muted-foreground">Showing 5 of {tab==="payin"?PAYIN_TRANSACTIONS.length:PAYOUT_TRANSACTIONS.length} {tab==="payin"?"incoming":"outgoing"} transfers</p>
        <button className="text-[12px] text-indigo-500 hover:text-indigo-400 font-semibold flex items-center gap-1 transition-colors">
          View all <ChevronRight size={12}/>
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: PAYIN
// ─────────────────────────────────────────────────────────────────────────────

function PayinTransactionsTable() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [fromDate, setFromDate] = useState("2026-07-01");
  const [toDate, setToDate] = useState("2026-07-09");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sort, setSort] = useState<{ column: number; direction: "asc" | "desc" }>({ column: 7, direction: "desc" });
  const rows = PAYIN_TRANSACTIONS.map((row, index) => ({ ...row, dateKey: `2026-07-${String(9 - index).padStart(2, "0")}` })).filter(row => (status === "All" || row.status === status.toLowerCase()) && (!fromDate || row.dateKey >= fromDate) && (!toDate || row.dateKey <= toDate) && `${row.id} ${row.sender} ${row.utr} ${row.va}`.toLowerCase().includes(query.toLowerCase()));
  const sortedRows = [...rows].sort((a, b) => { const values = (row: typeof a) => [row.id, row.sender, row.utr, row.va, row.amount, row.method, row.status, row.dateKey]; const result = String(values(a)[sort.column]).localeCompare(String(values(b)[sort.column]), undefined, { numeric: true }); return sort.direction === "asc" ? result : -result; });
  const toggleSort = (column: number) => setSort(current => current.column === column ? { column, direction: current.direction === "asc" ? "desc" : "asc" } : { column, direction: "asc" });
  function downloadCsv() {
    downloadCsvFile("payin-transactions.csv", ["Payin ID", "Sender", "UTR / Ref", "Virtual account", "Amount", "Method", "Status", "Date"], rows.map(row => [row.id, row.sender, row.utr, row.va, row.amount, row.method, row.status, row.date]));
  }
  return <div className="bg-card border border-border rounded-2xl overflow-hidden">
    <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-5"><div><p className="text-[14px] font-bold text-foreground">Payin transactions</p><p className="text-[11px] text-muted-foreground mt-0.5">Incoming transfers received into your virtual accounts</p></div><div className="flex w-full gap-2 sm:w-auto"><div className="relative min-w-0 flex-1 sm:w-44 sm:flex-none"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search ID, sender or UTR" className="h-11 w-full rounded-xl border border-border bg-muted/30 pl-9 pr-3 text-[13px] outline-none focus:border-foreground/60 sm:h-9 sm:text-[12px]"/></div><button type="button" onClick={() => setMobileFiltersOpen(true)} className="flex h-11 items-center gap-2 rounded-xl border border-border px-3 text-[12px] font-medium text-foreground sm:hidden"><SlidersHorizontal size={15}/>Filter & sort</button><div className="hidden gap-2 sm:flex"><DateRangePicker value={{from:fromDate,to:toDate}} onChange={range => { setFromDate(range.from); setToDate(range.to); }}/><select value={status} onChange={event => setStatus(event.target.value)} className="h-9 rounded-xl border border-border bg-card px-3 text-[12px] text-foreground"><option>All</option><option>Success</option><option>Pending</option><option>Failed</option></select><Btn variant="secondary" size="sm" onClick={downloadCsv}><Download size={12}/>CSV</Btn></div></div></div>
    <MobileTableHint/>
    <div className="overflow-x-auto"><table className="w-full min-w-[800px]"><thead><tr className="border-b border-border bg-muted/30">{["Payin ID", "Sender", "UTR / Ref", "Virtual account", "Amount", "Method", "Status", "Date"].map((header, index) => <th key={header} className="text-left px-5 py-3 whitespace-nowrap"><button onClick={() => toggleSort(index)} className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground hover:text-foreground">{header}<ArrowUpDown size={11} className={sort.column === index ? "text-indigo-500" : "text-muted-foreground/60"}/></button></th>)}</tr></thead><tbody>{sortedRows.map(row => <tr key={row.id} className="border-b border-border last:border-0 hover:bg-muted/20"><td className="px-5 py-3.5 text-[11px] font-medium text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{row.id}</td><td className="px-5 py-3.5 text-[12px] font-medium text-foreground">{row.sender}</td><td className="px-5 py-3.5 text-[11px] text-muted-foreground" style={{fontFamily:"'Geist Mono',monospace"}}>{row.utr}</td><td className="px-5 py-3.5 text-[11px] text-muted-foreground">{row.va}</td><td className="px-5 py-3.5 text-[12px] font-bold text-foreground" style={{fontFamily:"'Geist Mono',monospace"}}>{fmtINR(row.amount)}</td><td className="px-5 py-3.5"><MethodTag method={row.method}/></td><td className="px-5 py-3.5"><TxStatus status={row.status}/></td><td className="px-5 py-3.5 text-[11px] text-muted-foreground">{row.date}</td></tr>)}</tbody></table></div>
    {rows.length === 0 && <div className="p-10 text-center"><p className="text-[13px] font-semibold text-foreground">No payin transactions found</p><button onClick={() => { setQuery(""); setStatus("All"); setFromDate("2026-07-01"); setToDate("2026-07-09"); }} className="mt-2 text-[12px] font-semibold text-indigo-500">Clear filters</button></div>}
    <MobileBottomSheet open={mobileFiltersOpen} title="Filter and sort payins" onClose={() => setMobileFiltersOpen(false)}><p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Status</p><div className="mt-2 space-y-1">{["All","Success","Pending","Failed"].map(option => <button key={option} type="button" onClick={() => setStatus(option)} className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-[14px] ${status === option ? "bg-indigo-500/10 font-semibold text-indigo-500" : "text-foreground"}`}>{option}{status === option && <Check size={16}/>}</button>)}</div><div className="mt-5 grid grid-cols-2 gap-3"><label className="text-[11px] text-muted-foreground">From<input type="date" value={fromDate} max={toDate} onChange={event => setFromDate(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border bg-muted/30 px-2 text-[13px] text-foreground"/></label><label className="text-[11px] text-muted-foreground">To<input type="date" value={toDate} min={fromDate} onChange={event => setToDate(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border bg-muted/30 px-2 text-[13px] text-foreground"/></label></div><p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Sort by column</p><div className="mt-2 grid grid-cols-2 gap-2">{["ID","Sender","UTR","Account","Amount","Method","Status","Date"].map((label,index) => <button key={label} type="button" onClick={() => toggleSort(index)} className={`min-h-11 rounded-xl border px-3 text-left text-[13px] ${sort.column === index ? "border-indigo-500 bg-indigo-500/10 font-semibold text-indigo-500" : "border-border text-foreground"}`}>{label}</button>)}</div><button type="button" onClick={() => setMobileFiltersOpen(false)} className="mt-6 h-12 w-full rounded-xl bg-indigo-500 text-[14px] font-semibold text-white">Show {sortedRows.length} results</button></MobileBottomSheet>
  </div>;
}

function LegacyPayinPage() {
  const [copied, setCopied] = useState<string | null>(null);
  function cp(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1800);
  }

  const VA_DETAILS = [
    { label: "Virtual Account Number", value: "04321987654321",  key: "va"   },
    { label: "IFSC Code",              value: "HDFC0000001",     key: "ifsc" },
    { label: "Bank Name",              value: "HDFC Bank Ltd",   key: "bank" },
    { label: "Beneficiary Name",       value: "Ardour Labs",key: "name" },
    { label: "UPI Handle",             value: "ardour@treflopay",    key: "upi"  },
  ];

  return (
    <PageLayout
      title="Payin"
      subtitle="Incoming payment collections via virtual accounts"
      actions={undefined}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
        <div className="col-span-1 space-y-4">
          <div className="bg-card border border-border rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center"><ArrowDownToLine size={15} className="text-indigo-500" /></div>
              <div>
                <p className="text-[13px] font-bold text-foreground">Virtual Account Details</p>
                <p className="text-[10px] text-muted-foreground">VA00012341 · Primary</p>
              </div>
            </div>
            <div className="space-y-3">
              {VA_DETAILS.map(d => (
                <div key={d.key} className="flex items-center justify-between p-3 bg-muted/40 border border-border rounded-xl">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">{d.label}</p>
                    <p className="text-[13px] font-medium text-foreground" style={d.key === "va" || d.key === "ifsc" || d.key === "upi" ? { fontFamily: "'Geist Mono',monospace" } : {}}>{d.value}</p>
                  </div>
                  <button onClick={() => cp(d.value, d.key)} className="w-7 h-7 rounded-lg bg-background border border-border flex items-center justify-center text-muted-foreground hover:text-foreground flex-shrink-0 ml-3">
                    {copied === d.key ? <CheckCircle2 size={12} className="text-emerald-500" /> : <Copy size={12} />}
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-[12px] font-bold text-foreground mb-3">Secondary Virtual A/C</p>
            <div className="space-y-2">
              {[["VA Number","07654321987654"],["Bank","ICICI Bank"],["UPI","acme-2@treflopay"]].map(([l,v]) => (
                <div key={l} className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">{l}</span>
                  <span className="text-[11px] font-medium text-foreground" style={{ fontFamily: "'Geist Mono',monospace" }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-2 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              ["Today's Payin", "₹5,05,900", "+18.2%", true],
              ["MTD Total",     "₹2.1 Cr",   "+22.4%", true],
              ["Avg. Transfer", "₹84,317",   "+5.1%",  true],
            ].map(([l,v,t,p]) => (
              <div key={l as string} className="bg-card border border-border rounded-xl p-4">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">{l}</p>
                <p className="text-xl font-bold text-foreground" style={{ fontFamily: "'Geist',sans-serif" }}>{v}</p>
                <p className={`text-[12px] font-semibold mt-1 flex items-center gap-0.5 ${p ? "text-emerald-500" : "text-rose-500"}`}>
                  {p ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{t}
                </p>
              </div>
            ))}
          </div>

          <PayinTransactionsTable />
        </div>
      </div>
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: PAYMENTS
// ─────────────────────────────────────────────────────────────────────────────

function PayinPage() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (value: string, key: string) => { navigator.clipboard.writeText(value); setCopied(key); setTimeout(() => setCopied(null), 1600); };
  const accountCards = [
    { title: "Virtual Account Details", meta: "VA00012341 · Primary · HDFC Bank", disabled:false, fields: [["Account number", "04321987654321"], ["IFSC code", "HDFC0000001"], ["UPI handle", "ardour@treflopay"]] },
    { title: "Secondary Virtual A/C", meta: "Secondary virtual accounts are not available for this account.", disabled:true, fields: [] },
  ];
  return <PageLayout title="Payin" subtitle="Incoming payment collections via virtual accounts"><div className="space-y-5">
    <div className="rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-500/10 via-card to-card p-6"><div className="flex flex-wrap items-start justify-between gap-5"><div><div className="flex items-center gap-2"><div className="w-9 h-9 rounded-xl bg-indigo-500 text-white flex items-center justify-center"><ArrowDownToLine size={17}/></div><div><p className="text-[14px] font-bold text-foreground">Incoming collections</p><p className="text-[11px] text-muted-foreground">Today · Jul 9, 2026</p></div></div><p className="mt-5 text-[30px] font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>₹5,05,900</p><p className="mt-1 text-[12px] text-emerald-600">↑ 18.2% compared with yesterday</p></div><div className="grid grid-cols-2 gap-4 border-t border-border pt-5 sm:gap-x-8 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0"><div><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">MTD collection</p><p className="mt-1 text-[18px] font-bold text-foreground">₹2.1 Cr</p></div><div><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Successful transfers</p><p className="mt-1 text-[18px] font-bold text-foreground">5 of 6</p></div><div><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Average transfer</p><p className="mt-1 text-[18px] font-bold text-foreground">₹84,317</p></div><div><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Awaiting clearance</p><p className="mt-1 text-[18px] font-bold text-amber-500">₹2.5 L</p></div></div></div></div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:gap-5">{accountCards.map((account, index) => <div key={account.title} aria-disabled={account.disabled} className={`rounded-2xl border border-border bg-card p-5 ${account.disabled ? "opacity-60" : ""}`}><div className="flex items-start justify-between gap-4"><div><p className="text-[14px] font-bold text-foreground">{account.title}</p><p className="mt-1 text-[11px] text-muted-foreground">{account.meta}</p></div><span className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold ${account.disabled ? "bg-muted text-muted-foreground" : "bg-indigo-500/10 text-indigo-500"}`}>{account.disabled ? "UNAVAILABLE" : "PRIMARY"}</span></div>{account.disabled ? <div className="mt-5 flex min-h-[58px] items-center rounded-xl border border-dashed border-border bg-muted/25 px-4"><p className="text-[11px] leading-5 text-muted-foreground">Only your primary virtual account can receive payins right now.</p></div> : <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">{account.fields.map(([label, value]) => <div key={label} className="rounded-xl border border-border bg-muted/35 px-3 py-2.5"><p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p><div className="mt-1 flex items-center gap-1"><p className="min-w-0 truncate text-[11px] font-medium text-foreground" style={{fontFamily:"'Geist Mono',monospace"}}>{value}</p><button onClick={() => copy(value, `${index}-${label}`)} className="text-muted-foreground hover:text-foreground">{copied === `${index}-${label}` ? <Check size={12} className="text-emerald-500"/> : <Copy size={12}/>}</button></div></div>)}</div>}</div>)}</div>
    <PayinTransactionsTable />
  </div></PageLayout>;
}

function PaymentsPage() {
  return (
    <PageLayout title="Payments" subtitle="Manage payment requests and intents" actions={<><Btn variant="secondary" size="sm"><Filter size={12} />Filter</Btn><Btn variant="primary" size="sm"><Plus size={13} />New Payment</Btn></>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[["Total Volume","₹8.2 Cr","+11.2%",true],["Today","₹4,56,000","+23.1%",true],["Success Rate","98.8%","+0.4%",true],["Failures","34","-8.2%",false]].map(([l,v,t,p]) => (
          <div key={l as string} className="bg-card border border-border rounded-xl p-5">
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-2">{l}</p>
            <p className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Geist',sans-serif" }}>{v}</p>
            <p className={`text-[12px] mt-1 flex items-center gap-0.5 font-medium ${p ? "text-emerald-500" : "text-rose-500"}`}>{p ? <ArrowUpRight size={12}/> : <ArrowDownRight size={12}/>}{t}</p>
          </div>
        ))}
      </div>
      <TransactionTableWidget />
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: TRANSACTIONS
// ─────────────────────────────────────────────────────────────────────────────

function TransactionsPage() {
  return (
    <PageLayout title="Transactions" subtitle="Full transaction explorer · 1,247 total">
      <TransactionTableWidget />
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: CUSTOMERS
// ─────────────────────────────────────────────────────────────────────────────

function CustomersPage() {
  const [search, setSearch] = useState("");
  const filtered = CUSTOMERS.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.email.includes(search));
  return (
    <PageLayout title="Customers" subtitle={`${CUSTOMERS.length} customers`} actions={<><div className="relative"><Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search customers…" className="pl-8 pr-4 py-2 bg-card border border-border rounded-xl text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/60 w-52"/></div><Btn variant="secondary" size="sm" onClick={() => downloadCsvFile("customers.csv", ["Customer ID","Name","Email","Phone","City","Total spend","Transactions","Status","Since"], filtered.map(customer => [customer.id,customer.name,customer.email,customer.phone,customer.city,customer.spend,customer.txns,customer.status,customer.since]))}><Download size={12}/>Export CSV</Btn><Btn variant="primary" size="sm"><Plus size={13}/>Add Customer</Btn></>}>
      <DataTable
        cols={["Customer","Email","Phone","City","Total Spend","Transactions","Status","Since"]}
        rows={filtered.map(c => [
          <div className="flex items-center gap-2.5"><AvatarBadge initials={c.name.split(" ").map(n=>n[0]).join("").slice(0,2)} seed={c.name.charCodeAt(0)}/><span className="font-medium text-foreground">{c.name}</span></div>,
          <span className="text-muted-foreground text-[12px]">{c.email}</span>,
          <span className="text-muted-foreground text-[12px]">{c.phone}</span>,
          <span className="text-muted-foreground text-[12px]">{c.city}</span>,
          <span className="font-bold tabular-nums" style={{fontFamily:"'Geist Mono',monospace"}}>{fmtINR(c.spend)}</span>,
          <span className="text-muted-foreground">{c.txns}</span>,
          <span className={`status-tag capitalize ${c.status==="active"?"text-emerald-500 bg-emerald-500/10 border-emerald-500/20":c.status==="inactive"?"text-amber-500 bg-amber-500/10 border-amber-500/20":"text-rose-500 bg-rose-500/10 border-rose-500/20"}`}>{c.status}</span>,
          <span className="text-muted-foreground text-[12px]">{c.since}</span>,
        ])}
      />
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: PAYMENT LINKS
// ─────────────────────────────────────────────────────────────────────────────

function PaymentLinksPage() {
  return (
    <PageLayout title="Payment Links" subtitle="Create shareable links for any product or service" actions={<Btn variant="primary" size="sm"><Plus size={13}/>Create Link</Btn>}>
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              {["Title","Link URL","Amount","Paid","Views","Status",""].map(h => (
                <th key={h} className="text-left text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PAYMENT_LINKS.map(l => (
              <tr key={l.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors group">
                <td className="px-5 py-3.5 font-medium text-foreground">{l.title}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px] text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{l.url}</span>
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity"><Copy size={11} className="text-muted-foreground hover:text-foreground"/></button>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-[13px] font-bold tabular-nums text-foreground">{l.amount ? fmtINR(l.amount) : "Custom"}</td>
                <td className="px-5 py-3.5 text-foreground font-medium">{l.paid}</td>
                <td className="px-5 py-3.5 text-muted-foreground">{l.views}</td>
                <td className="px-5 py-3.5">
                  <span className={`status-tag capitalize ${l.status==="active"?"text-emerald-500 bg-emerald-500/10 border-emerald-500/20":l.status==="paused"?"text-amber-500 bg-amber-500/10 border-amber-500/20":"text-muted-foreground bg-muted border-border"}`}>{l.status}</span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 rounded-lg bg-muted text-muted-foreground hover:text-foreground"><ExternalLink size={12}/></button>
                    <button className="p-1.5 rounded-lg bg-muted text-muted-foreground hover:text-foreground"><MoreHorizontal size={12}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: QR PAYMENTS
// ─────────────────────────────────────────────────────────────────────────────

function QRPaymentsPage() {
  return (
    <PageLayout title="QR Payments" subtitle="Accept UPI and card payments via QR code" actions={<Btn variant="secondary" size="sm"><Download size={12}/>Download QR</Btn>}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
        <div className="col-span-1 bg-card border border-border rounded-2xl p-6 flex flex-col items-center gap-5">
          <p className="text-sm font-bold text-foreground w-full">Your Merchant QR</p>
          <div className="w-48 h-48 bg-white rounded-2xl p-3 flex items-center justify-center shadow-sm">
            <svg viewBox="0 0 200 200" className="w-full h-full">
              {Array.from({length:7},(_,r)=>Array.from({length:7},(_,c)=>{
                const inCorner=(r<3&&c<3)||(r<3&&c>3)||(r>3&&c<3);
                const v=Math.random()>0.45?1:0;
                return inCorner?null:<rect key={`${r}-${c}`} x={c*14+14} y={r*14+14} width={12} height={12} rx={2} fill={v?"#111827":"transparent"}/>;
              })).flat().filter(Boolean)}
              <rect x={14} y={14} width={42} height={42} rx={5} fill="none" stroke="#111827" strokeWidth={4}/>
              <rect x={21} y={21} width={28} height={28} rx={3} fill="#6366F1"/>
              <rect x={144} y={14} width={42} height={42} rx={5} fill="none" stroke="#111827" strokeWidth={4}/>
              <rect x={151} y={21} width={28} height={28} rx={3} fill="#6366F1"/>
              <rect x={14} y={144} width={42} height={42} rx={5} fill="none" stroke="#111827" strokeWidth={4}/>
              <rect x={21} y={151} width={28} height={28} rx={3} fill="#6366F1"/>
            </svg>
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-foreground">Ardour Labs</p>
            <p className="text-[12px] text-muted-foreground">UPI: ardour@treflopay</p>
          </div>
          <div className="flex gap-2 w-full">
            <Btn variant="primary" size="sm"><Download size={12}/>Download</Btn>
            <Btn variant="secondary" size="sm"><Copy size={12}/>Copy Link</Btn>
          </div>
        </div>
        <div className="col-span-2 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[["Today's QR Scans","247","+18%",true],["QR Payments","₹1,24,500","+32%",true],["Avg. Amount","₹504","+9%",true]].map(([l,v,t,p]) => (
              <div key={l as string} className="bg-card border border-border rounded-xl p-4">
                <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-2">{l}</p>
                <p className="text-xl font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>{v}</p>
                <p className={`text-[12px] font-semibold mt-1 flex items-center gap-0.5 ${p?"text-emerald-500":"text-rose-500"}`}>{p?<ArrowUpRight size={12}/>:<ArrowDownRight size={12}/>}{t}</p>
              </div>
            ))}
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-sm font-bold text-foreground mb-3">Recent QR Transactions</p>
            <div className="space-y-2">
              {TRANSACTIONS.filter(t=>t.method==="UPI").slice(0,4).map(t=>(
                <div key={t.id} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                  <div className="flex items-center gap-2.5">
                    <AvatarBadge initials={t.customer.split(" ").map(n=>n[0]).join("").slice(0,2)} seed={t.customer.charCodeAt(0)}/>
                    <div><p className="text-[13px] font-medium text-foreground">{t.customer}</p><p className="text-[10px] text-muted-foreground">{t.date}</p></div>
                  </div>
                  <div className="text-right">
                    <p className="text-[13px] font-bold text-foreground">{fmtINR(t.amount)}</p>
                    <TxStatus status={t.status}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: BULK PAYOUT
// ─────────────────────────────────────────────────────────────────────────────

type BulkPayoutStep = 0 | 1 | 2 | 3 | 4;

interface Recipient { name: string; account: string; ifsc: string; bank: string; amount: string; }

function BulkPayoutPage({ onCreate, onView }: { onCreate: () => void; onView: (batch: typeof BULK_BATCHES[number]) => void }) {
  const [step, setStep] = useState<BulkPayoutStep>(0);
  const [batchName, setBatchName] = useState("New Batch");
  const [purpose, setPurpose] = useState("Salary");
  const [otp, setOtp] = useState("");
  const [newBatchId] = useState("BLK240709" + Math.floor(Math.random()*900+100));
  const [recipients, setRecipients] = useState<Recipient[]>([
    { name: "Suresh Menon",  account: "9876543210123", ifsc: "HDFC0001234", bank: "HDFC Bank", amount: "45000" },
    { name: "Priti Agarwal", account: "1234567890321", ifsc: "ICIC0000123", bank: "ICICI Bank",amount: "62000" },
    { name: "Karan Mehta",   account: "5678901234567", ifsc: "SBIN0001234", bank: "SBI",       amount: "38000" },
  ]);
  const [batchQuery, setBatchQuery] = useState("");
  const [batchStatus, setBatchStatus] = useState("All");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [batchSort, setBatchSort] = useState<{ key: "date" | "amount" | "recipients"; direction: "asc" | "desc" }>({ key: "date", direction: "desc" });

  const totalAmount = recipients.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
  const visibleBatches = BULK_BATCHES.filter(batch => (batchStatus === "All" || batch.status === batchStatus) && `${batch.id} ${batch.name}`.toLowerCase().includes(batchQuery.toLowerCase())).sort((a, b) => {
    const left = a[batchSort.key]; const right = b[batchSort.key];
    const compare = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right));
    return batchSort.direction === "asc" ? compare : -compare;
  });
  function toggleBatchSort(key: typeof batchSort.key) { setBatchSort(current => current.key === key ? { key, direction: current.direction === "asc" ? "desc" : "asc" } : { key, direction: "asc" }); }

  function addRecipient() {
    setRecipients(r => [...r, { name: "", account: "", ifsc: "", bank: "", amount: "" }]);
  }

  function updateRecipient(i: number, field: keyof Recipient, value: string) {
    setRecipients(r => r.map((rec, idx) => idx === i ? { ...rec, [field]: value } : rec));
  }

  function removeRecipient(i: number) {
    setRecipients(r => r.filter((_, idx) => idx !== i));
  }

  const inputCls = "w-full px-3 py-2 bg-muted/40 border border-border rounded-xl text-[12px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/60 transition-all";

  return (
    <PageLayout
      title="Bulk Payout"
      subtitle={`${BULK_BATCHES.length} batches · ₹19.17 Cr disbursed`}
      actions={<Btn variant="primary" size="sm" onClick={onCreate}><Plus size={13}/>Create new bulk payout</Btn>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total Batches","23","All time",        "text-indigo-500", "bg-indigo-500/10"],
          ["Completed",    "21","Success",          "text-emerald-500","bg-emerald-500/10"],
          ["Processing",   "1", "In progress",      "text-amber-500",  "bg-amber-500/10"],
          ["Failed",       "1", "Needs attention",  "text-rose-500",   "bg-rose-500/10"],
        ].map(([l,v,s,tc,bg]) => (
          <div key={l as string} className="bg-card border border-border rounded-xl p-5">
            <div className={`w-8 h-8 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Banknote size={14} className={tc as string} />
            </div>
            <p className="text-2xl font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>{v}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{l}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{s}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6">
          <div><p className="text-[14px] font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>Recent Batches</p><p className="text-[11px] text-muted-foreground mt-0.5">Track processing, exceptions, and recipient-level outcomes</p></div>
          <div className="flex w-full gap-2 sm:w-auto"><div className="relative min-w-0 flex-1 sm:w-40 sm:flex-none"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/><input value={batchQuery} onChange={event => setBatchQuery(event.target.value)} placeholder="Search batch" className="h-11 w-full rounded-xl border border-border bg-muted/30 pl-9 pr-3 text-[13px] outline-none focus:border-foreground/60 sm:h-9 sm:text-[12px]"/></div><button type="button" onClick={() => setMobileFiltersOpen(true)} className="flex h-11 items-center gap-2 rounded-xl border border-border px-3 text-[12px] font-medium text-foreground sm:hidden"><SlidersHorizontal size={15}/>Filter & sort</button><select value={batchStatus} onChange={event => setBatchStatus(event.target.value)} className="hidden h-9 rounded-xl border border-border bg-muted/30 px-3 text-[12px] text-foreground sm:block"><option>All</option><option value="completed">Completed</option><option value="processing">Processing</option><option value="failed">Failed</option></select></div>
        </div>
        <MobileTableHint/>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              {["Batch ID","Batch Name","Recipients","Total Amount","Status","Progress","Date",""].map(h => (
                <th key={h} className="text-left px-5 py-3">{["Recipients","Total Amount","Date"].includes(h) ? <button onClick={() => toggleBatchSort(h === "Recipients" ? "recipients" : h === "Total Amount" ? "amount" : "date")} className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground hover:text-foreground">{h}<ArrowUpDown size={11} className="text-muted-foreground/60"/></button> : <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground">{h}</span>}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleBatches.map(b => (
              <tr key={b.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors group">
                <td className="px-5 py-3.5"><span className="text-[11px] text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{b.id}</span></td>
                <td className="px-5 py-3.5 text-[13px] font-medium text-foreground">{b.name}</td>
                <td className="px-5 py-3.5 text-[13px] text-muted-foreground">{b.recipients}</td>
                <td className="px-5 py-3.5 text-[13px] font-bold text-foreground" style={{fontFamily:"'Geist Mono',monospace"}}>{fmtINR(b.amount)}</td>
                <td className="px-5 py-3.5"><SettleStatus status={b.status}/></td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${b.status==="failed"?"bg-rose-500":b.status==="processing"?"bg-indigo-500":"bg-emerald-500"}`} style={{width:`${b.progress}%`}}/>
                    </div>
                    <span className="text-[11px] text-muted-foreground">{b.progress}%</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-[12px] text-muted-foreground">{b.date}</td>
                <td className="px-3 py-3.5">
                  <button onClick={() => onView(b)} className="px-2.5 py-1.5 rounded-lg border border-border text-[11px] font-semibold text-indigo-500 hover:bg-indigo-500/5">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visibleBatches.length === 0 && <div className="p-10 text-center"><p className="text-[13px] font-semibold text-foreground">No batches match your filters</p><button onClick={() => { setBatchQuery(""); setBatchStatus("All"); }} className="mt-2 text-[12px] font-semibold text-indigo-500">Clear filters</button></div>}
      </div>
      <MobileBottomSheet open={mobileFiltersOpen} title="Filter and sort batches" onClose={() => setMobileFiltersOpen(false)}><p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Status</p><div className="mt-2 space-y-1">{[["All","All batches"],["completed","Completed"],["processing","Processing"],["failed","Failed"]].map(([value,label]) => <button key={value} type="button" onClick={() => setBatchStatus(value)} className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-[14px] ${batchStatus === value ? "bg-indigo-500/10 font-semibold text-indigo-500" : "text-foreground"}`}>{label}{batchStatus === value && <Check size={16}/>}</button>)}</div><p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Sort by</p><div className="mt-2 space-y-1">{[["date","Date"],["amount","Total amount"],["recipients","Recipients"]].map(([value,label]) => <button key={value} type="button" onClick={() => toggleBatchSort(value as typeof batchSort.key)} className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-[14px] ${batchSort.key === value ? "bg-indigo-500/10 font-semibold text-indigo-500" : "text-foreground"}`}>{label}{batchSort.key === value && <ArrowUpDown size={15}/>}</button>)}</div><button type="button" onClick={() => setMobileFiltersOpen(false)} className="mt-6 h-12 w-full rounded-xl bg-indigo-500 text-[14px] font-semibold text-white">Show {visibleBatches.length} batches</button></MobileBottomSheet>

      {step > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col" style={{maxWidth: step === 4 ? 420 : 760}}>
            {step < 4 && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
                <div>
                  <p className="text-[15px] font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>
                    {step === 1 ? "New Bulk Payout Batch" : step === 2 ? "Review Recipients" : "Authorize Payout"}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    {[1,2,3].map(s => (
                      <div key={s} className="flex items-center gap-1.5">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border ${step > s ? "bg-emerald-500 border-emerald-500 text-white" : step === s ? "bg-indigo-500 border-indigo-500 text-white" : "border-border text-muted-foreground"}`}>
                          {step > s ? <Check size={10}/> : s}
                        </div>
                        <span className={`text-[10px] font-medium ${step === s ? "text-foreground" : "text-muted-foreground"}`}>
                          {["Batch Details","Review","Authorize"][s-1]}
                        </span>
                        {s < 3 && <ChevronRight size={10} className="text-muted-foreground"/>}
                      </div>
                    ))}
                  </div>
                </div>
                <button onClick={() => setStep(0)} className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"><X size={13}/></button>
              </div>
            )}

            {step === 1 && (
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Batch Name</label>
                    <input value={batchName} onChange={e => setBatchName(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Purpose</label>
                    <select value={purpose} onChange={e => setPurpose(e.target.value)} className={inputCls + " cursor-pointer"}>
                      {["Salary","Vendor Payment","Refund","Commission","Loan Disbursement","Other"].map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Recipients ({recipients.length})</label>
                    <div className="flex gap-2">
                      <Btn variant="secondary" size="sm"><Upload size={11}/>Import CSV</Btn>
                      <Btn variant="ghost" size="sm" onClick={addRecipient}><Plus size={11}/>Add Row</Btn>
                    </div>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1" style={{scrollbarWidth:"thin"}}>
                    {recipients.map((r, i) => (
                      <div key={i} className="grid gap-2 p-3 bg-muted/30 border border-border rounded-xl" style={{gridTemplateColumns:"1fr 1fr 1fr 1fr 100px 32px"}}>
                        <input value={r.name} onChange={e => updateRecipient(i,"name",e.target.value)} placeholder="Beneficiary Name" className={inputCls}/>
                        <input value={r.account} onChange={e => updateRecipient(i,"account",e.target.value)} placeholder="Account Number" className={inputCls} style={{fontFamily:"'Geist Mono',monospace"}}/>
                        <input value={r.ifsc} onChange={e => updateRecipient(i,"ifsc",e.target.value)} placeholder="IFSC Code" className={inputCls} style={{fontFamily:"'Geist Mono',monospace"}}/>
                        <input value={r.bank} onChange={e => updateRecipient(i,"bank",e.target.value)} placeholder="Bank Name" className={inputCls}/>
                        <input value={r.amount} onChange={e => updateRecipient(i,"amount",e.target.value)} placeholder="Amount (₹)" className={inputCls + " text-right"} type="number"/>
                        <button onClick={() => removeRecipient(i)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20"><Trash2 size={13}/></button>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <div>
                    <p className="text-[11px] text-muted-foreground">{recipients.length} recipients</p>
                    <p className="text-[15px] font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>Total: {fmtINR(totalAmount)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Btn variant="secondary" onClick={() => setStep(0)}>Cancel</Btn>
                    <Btn variant="primary" onClick={() => setStep(2)} disabled={recipients.length === 0}>Review <ChevronRight size={13}/></Btn>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                <div className="grid grid-cols-1 gap-4 rounded-xl border border-indigo-500/20 bg-indigo-500/8 p-4 sm:grid-cols-3">
                  {[["Batch Name",batchName],["Purpose",purpose],["Total Amount",fmtINR(totalAmount)]].map(([l,v]) => (
                    <div key={l}>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">{l}</p>
                      <p className="text-[14px] font-bold text-foreground">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        {["#","Name","Account","IFSC","Bank","Amount","Status"].map(h => (
                          <th key={h} className="text-left text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-4 py-2.5">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {recipients.map((r, i) => (
                        <tr key={i} className="border-b border-border last:border-0">
                          <td className="px-4 py-2.5 text-[12px] text-muted-foreground">{i+1}</td>
                          <td className="px-4 py-2.5 text-[12px] font-medium text-foreground">{r.name || "—"}</td>
                          <td className="px-4 py-2.5 text-[11px] text-muted-foreground" style={{fontFamily:"'Geist Mono',monospace"}}>{r.account || "—"}</td>
                          <td className="px-4 py-2.5 text-[11px] text-muted-foreground" style={{fontFamily:"'Geist Mono',monospace"}}>{r.ifsc || "—"}</td>
                          <td className="px-4 py-2.5 text-[12px] text-muted-foreground">{r.bank || "—"}</td>
                          <td className="px-4 py-2.5 text-[12px] font-bold text-foreground" style={{fontFamily:"'Geist Mono',monospace"}}>₹{r.amount || "0"}</td>
                          <td className="px-4 py-2.5"><span className="status-tag border-emerald-500/20 bg-emerald-500/10 text-emerald-500">Valid</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <p className="text-[12px] text-muted-foreground">All recipients validated · Ready to authorize</p>
                  <div className="flex gap-2">
                    <Btn variant="secondary" onClick={() => setStep(1)}>Back</Btn>
                    <Btn variant="primary" onClick={() => setStep(3)}>Proceed to Authorize <ChevronRight size={13}/></Btn>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="p-6 space-y-5">
                <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-4 flex items-start gap-3">
                  <AlertTriangle size={16} className="text-amber-500 flex-shrink-0 mt-0.5"/>
                  <div>
                    <p className="text-[13px] font-bold text-foreground">Authorize Bulk Payout</p>
                    <p className="text-[12px] text-muted-foreground mt-0.5">You are about to disburse <span className="font-bold text-foreground">{fmtINR(totalAmount)}</span> to {recipients.length} recipients from HDFC •••• 4821.</p>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Enter 4-digit Authorization PIN</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g,""))}
                    placeholder="••••"
                    className="w-full px-4 py-3 bg-muted/40 border border-border rounded-xl text-[20px] text-foreground text-center tracking-[0.5em] focus:outline-none focus:border-foreground/60 placeholder:tracking-normal"
                    style={{fontFamily:"'Geist Mono',monospace"}}
                  />
                  <p className="text-[11px] text-muted-foreground mt-1.5 text-center">Use 1234 for demo</p>
                </div>
                <div className="flex gap-2 pt-2 border-t border-border">
                  <Btn variant="secondary" onClick={() => setStep(2)}>Back</Btn>
                  <button
                    onClick={() => { if (otp.length === 4) setStep(4); }}
                    disabled={otp.length < 4}
                    className="flex-1 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white text-[13px] font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Authorize & Disburse {fmtINR(totalAmount)}
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="p-8 flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <CheckCircle2 size={32} className="text-emerald-500"/>
                </div>
                <div>
                  <p className="text-[18px] font-bold text-foreground mb-1" style={{fontFamily:"'Geist',sans-serif"}}>Payout Initiated!</p>
                  <p className="text-[13px] text-muted-foreground">Your bulk payout has been queued for processing.</p>
                </div>
                <div className="w-full bg-muted/40 border border-border rounded-xl p-4 text-left space-y-2">
                  {[["Batch ID",newBatchId],["Recipients",String(recipients.length)],["Total Amount",fmtINR(totalAmount)],["Expected Completion","~2–4 hours"]].map(([l,v]) => (
                    <div key={l} className="flex items-center justify-between">
                      <span className="text-[12px] text-muted-foreground">{l}</span>
                      <span className="text-[12px] font-bold text-foreground" style={l === "Batch ID" ? {fontFamily:"'Geist Mono',monospace"} : {}}>{v}</span>
                    </div>
                  ))}
                </div>
                <Btn variant="primary" onClick={() => setStep(0)}>Done</Btn>
              </div>
            )}
          </div>
        </div>
      )}
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: REFUNDS
// ─────────────────────────────────────────────────────────────────────────────

function NewBulkPayoutPage({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<"upload" | "manual">("upload");
  const [fileName, setFileName] = useState("");
  const [batchName, setBatchName] = useState("");
  const [purpose, setPurpose] = useState("Salary");
  const [recipients, setRecipients] = useState<Recipient[]>([{ name: "", account: "", ifsc: "", bank: "", amount: "" }]);
  const [submitted, setSubmitted] = useState(false);
  const total = recipients.reduce((sum, recipient) => sum + Number(recipient.amount || 0), 0);
  const update = (index: number, key: keyof Recipient, value: string) => setRecipients(rows => rows.map((row, i) => i === index ? { ...row, [key]: value } : row));
  if (submitted) return <PageLayout title="Bulk payout created" subtitle="Your batch is queued for validation" onBack={onBack}><div className="max-w-xl mx-auto mt-12 bg-card border border-border rounded-2xl p-8 text-center"><div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/10 flex items-center justify-center"><CheckCircle2 size={28} className="text-emerald-500"/></div><p className="mt-4 text-[18px] font-bold text-foreground">Batch submitted for processing</p><p className="mt-2 text-[13px] text-muted-foreground">We will validate beneficiaries before money is disbursed. Any exceptions will require your attention.</p><Btn variant="primary" onClick={onBack} size="sm">Return to batches</Btn></div></PageLayout>;
  return <PageLayout title="Create bulk payout" subtitle="Add recipients, validate details, then authorize the batch" onBack={onBack} actions={<Btn variant="primary" size="sm" onClick={() => setSubmitted(true)} disabled={!batchName || (mode === "upload" ? !fileName : recipients.some(recipient => !recipient.name || !recipient.account || !recipient.ifsc || !recipient.amount))}>Review & submit <ChevronRight size={13}/></Btn>}>
    <div className="max-w-5xl space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5 md:grid-cols-2"><div><label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Batch name</label><input value={batchName} onChange={event => setBatchName(event.target.value)} placeholder="e.g. July contractor payouts" className="w-full h-10 rounded-xl border border-border bg-muted/30 px-3 text-[12px] outline-none focus:border-foreground/60"/></div><div><label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Purpose</label><select value={purpose} onChange={event => setPurpose(event.target.value)} className="w-full h-10 rounded-xl border border-border bg-muted/30 px-3 text-[12px] text-foreground"><option>Salary</option><option>Vendor payment</option><option>Refund</option><option>Commission</option><option>Other</option></select></div></div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2"><button onClick={() => setMode("upload")} className={`text-left rounded-2xl border p-5 transition-colors ${mode === "upload" ? "border-indigo-500 bg-indigo-500/5" : "border-border bg-card"}`}><Upload size={19} className="text-indigo-500 mb-3"/><p className="text-[14px] font-bold text-foreground">Upload CSV</p><p className="mt-1 text-[12px] text-muted-foreground">Best for large batches. Upload a formatted recipient file and validate it before submission.</p></button><button onClick={() => setMode("manual")} className={`text-left rounded-2xl border p-5 transition-colors ${mode === "manual" ? "border-indigo-500 bg-indigo-500/5" : "border-border bg-card"}`}><Plus size={19} className="text-indigo-500 mb-3"/><p className="text-[14px] font-bold text-foreground">Manual entry</p><p className="mt-1 text-[12px] text-muted-foreground">Use for a small number of recipients or one-off payouts.</p></button></div>
      {mode === "upload" ? <div className="bg-card border border-border rounded-2xl p-6"><label className="block border-2 border-dashed border-border hover:border-indigo-500/50 rounded-xl p-9 text-center cursor-pointer"><Upload size={22} className="mx-auto text-indigo-500"/><p className="mt-3 text-[13px] font-semibold text-foreground">{fileName || "Choose a CSV file"}</p><p className="mt-1 text-[11px] text-muted-foreground">Required columns: name, account number, IFSC, bank, amount</p><input type="file" accept=".csv,text/csv" className="hidden" onChange={event => setFileName(event.target.files?.[0]?.name || "")}/></label><button className="mt-3 text-[12px] font-semibold text-indigo-500">Download CSV template</button></div> : <div className="bg-card border border-border rounded-2xl overflow-hidden"><div className="p-5 border-b border-border flex items-center justify-between"><div><p className="text-[14px] font-bold text-foreground">Recipients</p><p className="text-[11px] text-muted-foreground">Verify beneficiary details before authorization.</p></div><Btn variant="secondary" size="sm" onClick={() => setRecipients(rows => [...rows, { name:"", account:"", ifsc:"", bank:"", amount:"" }])}><Plus size={12}/>Add recipient</Btn></div><div className="p-4 space-y-2">{recipients.map((recipient, index) => <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-6"><input value={recipient.name} onChange={event => update(index, "name", event.target.value)} placeholder="Name" className="h-9 rounded-lg border border-border bg-muted/30 px-2 text-[11px]"/><input value={recipient.account} onChange={event => update(index, "account", event.target.value)} placeholder="Account no." className="h-9 rounded-lg border border-border bg-muted/30 px-2 text-[11px]"/><input value={recipient.ifsc} onChange={event => update(index, "ifsc", event.target.value)} placeholder="IFSC" className="h-9 rounded-lg border border-border bg-muted/30 px-2 text-[11px]"/><input value={recipient.bank} onChange={event => update(index, "bank", event.target.value)} placeholder="Bank" className="h-9 rounded-lg border border-border bg-muted/30 px-2 text-[11px]"/><input value={recipient.amount} onChange={event => update(index, "amount", event.target.value)} placeholder="Amount" type="number" className="h-9 rounded-lg border border-border bg-muted/30 px-2 text-[11px]"/>{recipients.length > 1 ? <button onClick={() => setRecipients(rows => rows.filter((_, i) => i !== index))} className="text-rose-500"><Trash2 size={14}/></button> : <span/>}</div>)}</div><div className="px-5 py-3 border-t border-border text-[12px] text-muted-foreground">{recipients.length} recipients · Total {fmtINR(total)}</div></div>}
    </div>
  </PageLayout>;
}

function BulkPayoutDetailPage({ batch, onBack }: { batch: typeof BULK_BATCHES[number]; onBack: () => void }) {
  const recipients = Array.from({ length: Math.min(batch.recipients, 8) }, (_, index) => ({ name: ["Suresh Menon", "Priti Agarwal", "Karan Mehta", "Riya Sharma", "Dev Singh", "Ananya Roy", "Vikram Jain", "Nina Park"][index], account: `•••• ${String(1821 + index * 416)}`, amount: Math.round(batch.amount / batch.recipients), status: batch.status === "failed" && index === 2 ? "failed" : batch.status === "processing" && index > 4 ? "pending" : "success" }));
  return <PageLayout title={batch.name} subtitle={`${batch.id} · Created ${batch.date}`} onBack={onBack} actions={<Btn variant="secondary" size="sm"><Download size={12}/>Download CSV</Btn>}><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Total amount", fmtINR(batch.amount)], ["Recipients", String(batch.recipients)], ["Progress", `${batch.progress}%`], ["Status", batch.status]].map(([label, value]) => <div key={label} className="bg-card border border-border rounded-2xl p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p><p className="mt-2 text-[20px] font-bold text-foreground capitalize">{value}</p></div>)}</div><div className="bg-card border border-border rounded-2xl overflow-hidden"><div className="p-5 border-b border-border"><p className="text-[14px] font-bold text-foreground">Recipient outcomes</p><p className="text-[11px] text-muted-foreground mt-0.5">Showing a sample of the recipient-level payout status.</p></div><table className="w-full"><thead><tr className="bg-muted/30 border-b border-border">{["Recipient", "Account", "Amount", "Status"].map(header => <th key={header} className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{header}</th>)}</tr></thead><tbody>{recipients.map(recipient => <tr key={recipient.account} className="border-b border-border last:border-0"><td className="px-5 py-3 text-[12px] font-medium text-foreground">{recipient.name}</td><td className="px-5 py-3 text-[11px] text-muted-foreground">{recipient.account}</td><td className="px-5 py-3 text-[12px] font-bold text-foreground">{fmtINR(recipient.amount)}</td><td className="px-5 py-3"><TxStatus status={recipient.status}/></td></tr>)}</tbody></table></div></PageLayout>;
}

function RefundsPage() {
  const refunds = TRANSACTIONS.filter(t => t.status === "refunded" || t.status === "failed");
  return (
    <PageLayout title="Refunds" subtitle={`${refunds.length} refund requests`} actions={<><Btn variant="secondary" size="sm" onClick={() => downloadCsvFile("refunds.csv", ["Transaction ID","Customer","Email","Amount","Method","Status","Date","Gateway","Settlement"], refunds.map(item => [item.id,item.customer,item.email,item.amount,item.method,item.status,item.date,item.gateway,item.settlement]))}><Download size={12}/>Export CSV</Btn><Btn variant="primary" size="sm"><Plus size={13}/>Initiate Refund</Btn></>}>
      <DataTable
        cols={["Transaction ID","Customer","Amount","Method","Status","Date","Gateway","Settlement"]}
        rows={refunds.map(t => [
          <span className="text-[11px] text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{t.id}</span>,
          <div className="flex items-center gap-2"><AvatarBadge initials={t.customer.split(" ").map(n=>n[0]).join("").slice(0,2)} seed={t.customer.charCodeAt(0)}/><span className="font-medium">{t.customer}</span></div>,
          <span className="font-bold" style={{fontFamily:"'Geist Mono',monospace"}}>{fmtINR(t.amount)}</span>,
          <MethodTag method={t.method}/>,
          <TxStatus status={t.status}/>,
          <span className="text-muted-foreground text-[12px]">{t.date}</span>,
          <span className="text-foreground/70">{t.gateway}</span>,
          <SettleStatus status={t.settlement}/>,
        ])}
      />
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: SETTLEMENTS
// ─────────────────────────────────────────────────────────────────────────────

function SettlementsPage() {
  return (
    <PageLayout title="Settlements" subtitle="Settlement schedule and history" actions={<Btn variant="secondary" size="sm" onClick={() => downloadCsvFile("settlements.csv", ["Settlement ID","Amount","Transactions","Status","Bank","Date"], PAYOUTS_DATA.map(item => [item.id,item.amount,item.txns,item.status,item.bank,item.date]))}><Download size={12}/>Export CSV</Btn>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[["Next Settlement","₹84,392","Tomorrow, Jul 10","emerald"],["Pending Amount","₹31,876","Clears in 2 days","amber"],["Last Settled","₹48,234","Jul 8, 2026","indigo"]].map(([l,v,s,c])=>(
          <div key={l as string} className={`bg-card border rounded-xl p-5 border-${c}-500/20`}>
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-2">{l}</p>
            <p className="text-2xl font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>{v}</p>
            <p className="text-[12px] text-muted-foreground mt-1">{s}</p>
          </div>
        ))}
      </div>
      <DataTable
        cols={["Settlement ID","Amount","Transactions","Status","Bank","Date"]}
        rows={PAYOUTS_DATA.map(p => [
          <span className="text-[11px] text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{p.id}</span>,
          <span className="font-bold" style={{fontFamily:"'Geist Mono',monospace"}}>{fmtINR(p.amount)}</span>,
          <span className="text-muted-foreground">{p.txns} transactions</span>,
          <SettleStatus status={p.status}/>,
          <span className="text-muted-foreground text-[12px]">{p.bank}</span>,
          <span className="text-muted-foreground text-[12px]">{p.date}</span>,
        ])}
      />
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: PAYOUTS
// ─────────────────────────────────────────────────────────────────────────────

type WithdrawStage = "details" | "review" | "authorize" | "processing" | "success" | "failure";

function WithdrawFlow({ open, onClose, available, onSuccess }: { open: boolean; onClose: () => void; available: number; onSuccess: (totalDebit: number) => void }) {
  const [stage, setStage] = useState<WithdrawStage>("details");
  const [amount, setAmount] = useState("");
  const [speed, setSpeed] = useState("IMPS");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const completedRef = useRef(false);
  const numericAmount = Number(amount);
  const fee = speed === "IMPS" ? 5.9 : 0;
  const totalDebit = numericAmount + fee;
  const payoutReference = "WDR-260901-4821";
  const selectedBank = { id:"hdfc", name:"HDFC Bank", account:"•••• 4821", timing:"Primary settlement account" };

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  useEffect(() => {
    if (stage !== "processing") return;
    const timer = window.setTimeout(() => {
      if (!completedRef.current) { completedRef.current = true; onSuccess(totalDebit); }
      setStage("success");
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [stage, totalDebit, onSuccess]);

  if (!open) return null;

  function resetAndClose() {
    completedRef.current = false; setStage("details"); setAmount(""); setSpeed("IMPS"); setOtp(""); setError(""); setAttempts(0); onClose();
  }

  function validateDetails() {
    if (!numericAmount) return "Enter a withdrawal amount.";
    if (numericAmount < 100) return "Minimum withdrawal amount is ₹100.";
    if (totalDebit > available) return `You can withdraw up to ${fmtINR(Math.floor(available - fee))} with this transfer method.`;
    return "";
  }

  function reviewWithdrawal() {
    const message = validateDetails();
    setError(message);
    if (!message) setStage("review");
  }

  function authorizeWithdrawal() {
    if (otp.length !== 6) { setError("Enter the 6-digit authorization code."); return; }
    if (otp !== "123456") {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts); setOtp("");
      if (nextAttempts >= 3) { setError(""); setStage("failure"); }
      else setError(`Incorrect code. ${3 - nextAttempts} ${3 - nextAttempts === 1 ? "attempt" : "attempts"} remaining.`);
      return;
    }
    setError(""); setStage("processing");
  }

  const step = stage === "details" ? 1 : stage === "review" ? 2 : stage === "authorize" ? 3 : 4;
  return <div className="fixed inset-0 z-[110] flex items-end justify-center bg-slate-950/50 backdrop-blur-[2px] sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-labelledby="withdraw-title">
    <button type="button" aria-label="Close withdrawal" onClick={stage === "processing" ? undefined : resetAndClose} className="absolute inset-0"/>
    <div className="relative flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[24px] border border-border bg-card shadow-2xl sm:rounded-2xl">
      <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-6"><div><h2 id="withdraw-title" className="text-[17px] font-semibold text-foreground">Withdraw funds</h2><p className="mt-0.5 text-[11px] text-muted-foreground">Transfer your available payout balance to a verified bank.</p></div>{stage !== "processing" && <button type="button" onClick={resetAndClose} className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Close"><X size={18}/></button>}</div>

      {!["processing","success","failure"].includes(stage) && <div className="border-b border-border px-4 py-3 sm:px-6"><div className="flex items-center gap-2">{["Details","Review","Authorize"].map((label,index) => <div key={label} className="flex min-w-0 flex-1 items-center gap-2"><span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${step > index + 1 ? "bg-emerald-500 text-white" : step === index + 1 ? "bg-indigo-500 text-white" : "bg-muted text-muted-foreground"}`}>{step > index + 1 ? <Check size={12}/> : index + 1}</span><span className={`hidden text-[11px] sm:block ${step === index + 1 ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{label}</span>{index < 2 && <span className="h-px min-w-4 flex-1 bg-border"/>}</div>)}</div></div>}

      <div className="flex-1 overflow-y-auto">
        {stage === "details" && <div className="space-y-6 p-4 sm:p-6">
          <div><div className="flex items-end justify-between gap-3"><label className="text-[12px] font-semibold text-foreground">Amount to withdraw</label><button type="button" onClick={() => { setAmount(String(Math.floor(available - fee))); setError(""); }} className="text-[11px] font-semibold text-indigo-500">Withdraw maximum</button></div><div className={`mt-2 flex items-center rounded-2xl border bg-background px-4 ${error ? "border-rose-500" : "border-border focus-within:border-foreground/60"}`}><span className="text-[22px] text-muted-foreground">₹</span><input autoFocus value={amount} onChange={event => { setAmount(event.target.value.replace(/\D/g,"")); setError(""); }} placeholder="0" inputMode="numeric" className="h-16 min-w-0 flex-1 bg-transparent px-3 text-[25px] font-semibold text-foreground outline-none"/></div><div className="mt-2 flex justify-between text-[11px]"><span className={error ? "text-rose-500" : "text-muted-foreground"}>{error || "Minimum withdrawal ₹100"}</span><span className="text-muted-foreground">Available {fmtINR(available)}</span></div></div>

          <div><p className="text-[12px] font-semibold text-foreground">Destination bank</p><div className="mt-2 flex min-h-[68px] w-full items-center gap-3 rounded-xl border border-border bg-muted/20 p-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500"><Banknote size={18}/></span><span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold text-foreground">{selectedBank.name} {selectedBank.account}</span><span className="mt-0.5 block text-[10px] text-muted-foreground">{selectedBank.timing}</span></span><span className="flex items-center gap-1 text-[10px] font-medium text-emerald-500"><BadgeCheck size={13}/>Verified</span></div></div>

          <div><p className="text-[12px] font-semibold text-foreground">Transfer speed</p><div className="mt-2 grid gap-2 sm:grid-cols-2">{[{id:"IMPS",title:"Instant",desc:"Usually within minutes",fee:"₹5.90 fee"},{id:"NEFT",title:"Standard",desc:"Within 30 minutes",fee:"No fee"}].map(option => <button type="button" key={option.id} onClick={() => { setSpeed(option.id); setError(""); }} className={`rounded-xl border p-3 text-left ${speed === option.id ? "border-indigo-500 bg-indigo-500/5" : "border-border hover:bg-muted/30"}`}><span className="flex items-center justify-between"><span className="text-[12px] font-semibold text-foreground">{option.title}</span><span className="text-[10px] font-medium text-indigo-500">{option.id}</span></span><span className="mt-1 block text-[10px] text-muted-foreground">{option.desc} · {option.fee}</span></button>)}</div></div>
          <FlowPrimaryButton onClick={reviewWithdrawal} disabled={!amount}>Review withdrawal <ChevronRight size={15}/></FlowPrimaryButton>
        </div>}

        {stage === "review" && <div className="p-4 sm:p-6"><div className="rounded-2xl border border-border bg-muted/20 p-4"><p className="text-[12px] font-semibold text-foreground">Withdrawal summary</p><div className="mt-4 space-y-3">{[["Withdrawal amount",fmtINR(numericAmount)],["Transfer fee",fee ? `₹${fee.toFixed(2)}` : "Free"],["Total debit",`₹${totalDebit.toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})}`],["Destination",`${selectedBank.name} ${selectedBank.account}`],["Transfer speed",speed === "IMPS" ? "Instant · IMPS" : "Standard · NEFT"]].map(([label,value]) => <div key={label} className="flex items-center justify-between gap-4 text-[12px]"><span className="text-muted-foreground">{label}</span><span className="text-right font-semibold text-foreground">{value}</span></div>)}</div><div className="mt-4 border-t border-border pt-4"><div className="flex items-center justify-between text-[12px]"><span className="text-muted-foreground">Balance after withdrawal</span><span className="font-semibold text-foreground">₹{Math.max(0, available - totalDebit).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})}</span></div></div></div><div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3"><AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-500"/><p className="text-[11px] leading-5 text-muted-foreground">Once processing begins, this withdrawal cannot be cancelled. Confirm the destination account before authorizing.</p></div><div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row"><button type="button" onClick={() => setStage("details")} className="h-[52px] flex-1 rounded-xl border border-border text-[13px] font-semibold text-foreground hover:bg-muted">Back</button><div className="flex-[1.6]"><FlowPrimaryButton onClick={() => setStage("authorize")}>Continue to authorize <ChevronRight size={15}/></FlowPrimaryButton></div></div></div>}

        {stage === "authorize" && <div className="p-4 sm:p-6"><div className="mx-auto max-w-md text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10"><ShieldCheck size={22} className="text-indigo-500"/></span><h3 className="mt-4 text-[18px] font-semibold text-foreground">Authorize withdrawal</h3><p className="mt-1 text-[11px] leading-5 text-muted-foreground">Enter the 6-digit code sent to +91 •••••• 4831 and saad@ardourlabs.com.</p><input autoFocus value={otp} onChange={event => { setOtp(event.target.value.replace(/\D/g,"").slice(0,6)); setError(""); }} onKeyDown={event => { if (event.key === "Enter") authorizeWithdrawal(); }} inputMode="numeric" type="password" aria-label="Authorization code" placeholder="••••••" className={`mt-6 h-14 w-full rounded-xl border bg-background px-4 text-center text-[22px] tracking-[0.45em] text-foreground outline-none ${error ? "border-rose-500" : "border-border focus:border-foreground/60"}`}/>{error ? <p className="mt-2 text-[11px] text-rose-500">{error}</p> : <p className="mt-2 text-[10px] text-muted-foreground">Use 123456 for this prototype</p>}<div className="mt-6"><FlowPrimaryButton onClick={authorizeWithdrawal} disabled={otp.length !== 6}>Confirm withdrawal of {fmtINR(numericAmount)}</FlowPrimaryButton></div><button type="button" onClick={() => setStage("review")} className="mt-3 h-10 text-[12px] font-semibold text-muted-foreground">Back to review</button></div></div>}

        {stage === "processing" && <div className="flex min-h-[400px] flex-col items-center justify-center p-7 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10"><RefreshCw size={25} className="animate-spin text-indigo-500"/></span><h3 className="mt-5 text-[20px] font-semibold text-foreground">Processing withdrawal</h3><p className="mt-2 max-w-sm text-[12px] leading-5 text-muted-foreground">We’re sending {fmtINR(numericAmount)} to {selectedBank.name} {selectedBank.account}. This withdrawal can no longer be cancelled.</p></div>}

        {stage === "success" && <div className="flex min-h-[430px] flex-col items-center justify-center p-7 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10"><CheckCircle2 size={28} className="text-emerald-500"/></span><h3 className="mt-5 text-[20px] font-semibold text-foreground">Withdrawal initiated</h3><p className="mt-2 max-w-sm text-[12px] leading-5 text-muted-foreground">{fmtINR(numericAmount)} is on the way to {selectedBank.name} {selectedBank.account}.</p><div className="mt-5 w-full max-w-sm divide-y divide-border rounded-xl border border-border bg-muted/20 px-4 text-left">{[["Reference",payoutReference],["Status","Processing"],["Expected",speed === "IMPS" ? "Within a few minutes" : "Within 30 minutes"]].map(([label,value]) => <div key={label} className="flex justify-between gap-4 py-3 text-[11px]"><span className="text-muted-foreground">{label}</span><span className="text-right font-semibold text-foreground">{value}</span></div>)}</div><div className="mt-6 w-full max-w-sm"><FlowPrimaryButton onClick={resetAndClose}>Done</FlowPrimaryButton></div></div>}

        {stage === "failure" && <div className="flex min-h-[400px] flex-col items-center justify-center p-7 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10"><AlertCircle size={27} className="text-rose-500"/></span><h3 className="mt-5 text-[20px] font-semibold text-foreground">Authorization locked</h3><p className="mt-2 max-w-sm text-[12px] leading-5 text-muted-foreground">The withdrawal was not created and your available balance has not changed. Try again after verifying your authorization code.</p><div className="mt-6 w-full max-w-sm"><FlowPrimaryButton onClick={() => { setStage("authorize"); setAttempts(0); setOtp(""); }}>Try authorization again</FlowPrimaryButton><button type="button" onClick={resetAndClose} className="mt-3 h-10 w-full text-[12px] font-semibold text-muted-foreground">Cancel withdrawal</button></div></div>}
      </div>
    </div>
  </div>;
}

function PayoutsPage() {
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [availableBalance, setAvailableBalance] = useState(84392);
  const payoutSummary = [
    { label:"Available", value:fmtINR(availableBalance), description:availableBalance ? "Ready to withdraw" : "No funds available", active:true },
    { label:"Pending", value:"₹31,876", description:"Clears in 2 business days", active:false },
    { label:"In reserve", value:"₹12,500", description:"Held for disputes", active:false },
  ];
  return (
    <PageLayout title="Payouts" subtitle="HDFC Bank •••• 4821 · Daily schedule" actions={<Btn variant="primary" size="sm" disabled={!availableBalance} onClick={() => setWithdrawOpen(true)}><ArrowDownToLine size={13}/>Withdraw funds</Btn>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {payoutSummary.map(item=>(
          <div key={item.label} className={`rounded-xl p-6 border ${item.active?"bg-indigo-500/8 border-indigo-500/25":"bg-card border-border"}`}>
            <p className="mb-3 text-[12px] font-medium text-muted-foreground">{item.label}</p>
            <p className="mb-1.5 text-3xl font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>{item.value}</p>
            <p className="text-[12px] text-muted-foreground">{item.description}</p>
            {item.active && <button type="button" disabled={!availableBalance} onClick={() => setWithdrawOpen(true)} className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[12px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-45" style={flowPrimaryStyle}><ArrowDownToLine size={13}/>Withdraw funds</button>}
          </div>
        ))}
      </div>
      <DataTable
        cols={["Payout ID","Amount","Transactions","Status","Bank","Date"]}
        rows={PAYOUTS_DATA.map(p => [
          <span className="text-[11px] text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{p.id}</span>,
          <span className="font-bold" style={{fontFamily:"'Geist Mono',monospace"}}>{fmtINR(p.amount)}</span>,
          <span className="text-muted-foreground">{p.txns}</span>,
          <SettleStatus status={p.status}/>,
          <span className="text-muted-foreground text-[12px]">{p.bank}</span>,
          <span className="text-muted-foreground text-[12px]">{p.date}</span>,
        ])}
      />
      <WithdrawFlow open={withdrawOpen} onClose={() => setWithdrawOpen(false)} available={availableBalance} onSuccess={totalDebit => setAvailableBalance(balance => Math.max(0, balance - totalDebit))}/>
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: REPORTS
// ─────────────────────────────────────────────────────────────────────────────

function LegacyReportsPage({ openReport }: { openReport: () => void }) {
  const [reportDate, setReportDate] = useState("Today, Jul 9, 2026");
  const [downloaded, setDownloaded] = useState(false);
  const reports = [
    { icon: FileBarChart, title: "Transaction Report",  desc: "Detailed breakdown of all payment transactions",   tag: "Daily"   },
    { icon: Banknote,     title: "Settlement Report",   desc: "Settlement history and reconciliation data",        tag: "Weekly"  },
    { icon: RotateCcw,    title: "Refund Report",       desc: "All refunds and chargeback records",                tag: "Monthly" },
    { icon: Users,        title: "Customer Report",     desc: "Customer acquisition and retention analytics",      tag: "Monthly" },
    { icon: Activity,     title: "Gateway Report",      desc: "Payment gateway performance and success rates",     tag: "Weekly"  },
    { icon: IndianRupee,  title: "Revenue Report",      desc: "Revenue trends, MoM and YoY comparisons",          tag: "Monthly" },
  ];
  const dailyTransactions = TRANSACTIONS;
  const successfulTransactions = dailyTransactions.filter(t => t.status === "success");
  const pendingTransactions = dailyTransactions.filter(t => t.status === "pending");
  const failedTransactions = dailyTransactions.filter(t => t.status === "failed");
  const grossVolume = dailyTransactions.reduce((total, transaction) => total + transaction.amount, 0);
  const successVolume = successfulTransactions.reduce((total, transaction) => total + transaction.amount, 0);
  const methodSummary = Object.entries(
    successfulTransactions.reduce<Record<string, { count: number; amount: number }>>((summary, transaction) => {
      const current = summary[transaction.method] ?? { count: 0, amount: 0 };
      summary[transaction.method] = { count: current.count + 1, amount: current.amount + transaction.amount };
      return summary;
    }, {})
  ).sort(([, a], [, b]) => b.amount - a.amount);

  function downloadDailyReport() {
    const headings = ["Transaction ID", "Customer", "Email", "Amount", "Method", "Status", "Date", "Gateway", "Settlement"];
    const rows = dailyTransactions.map(t => [t.id, t.customer, t.email, t.amount, t.method, t.status, t.date, t.gateway, t.settlement]);
    const csv = [headings, ...rows].map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    link.download = "daily-transaction-report-2026-07-09.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  }

  return (
    <PageLayout title="Reports" subtitle="Download and schedule automated reports">
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-border flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center"><FileBarChart size={18} className="text-indigo-500"/></div>
            <div>
              <div className="flex items-center gap-2"><h3 className="text-[15px] font-bold text-foreground">Daily Transaction Report</h3><span className="status-tag border-emerald-500/20 bg-emerald-500/10 uppercase text-emerald-500">Ready</span></div>
              <p className="text-[12px] text-muted-foreground mt-1">A complete daily summary of payment activity and transaction outcomes.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-muted/40 hover:bg-muted text-[12px] font-semibold text-foreground transition-colors"><Calendar size={13}/>{reportDate}<ChevronDown size={13}/></button>
            <Btn variant="primary" size="sm" onClick={downloadDailyReport}>{downloaded ? <Check size={12}/> : <Download size={12}/>} {downloaded ? "Downloaded" : "Export CSV"}</Btn>
          </div>
        </div>

        <div className="grid grid-cols-2 border-b border-border sm:grid-cols-4 sm:divide-x sm:divide-border">
          {[
            ["Gross volume", fmtINR(grossVolume), `${dailyTransactions.length} total transactions`, "text-indigo-500"],
            ["Successful payments", fmtINR(successVolume), `${successfulTransactions.length} completed`, "text-emerald-500"],
            ["Pending collection", fmtINR(pendingTransactions.reduce((total, t) => total + t.amount, 0)), `${pendingTransactions.length} awaiting confirmation`, "text-amber-500"],
            ["Failed payments", fmtINR(failedTransactions.reduce((total, t) => total + t.amount, 0)), `${failedTransactions.length} needs attention`, "text-rose-500"],
          ].map(([label, value, caption, color]) => (
            <div key={label as string} className="px-6 py-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
              <p className={`mt-1 text-[20px] font-bold ${color}`} style={{fontFamily:"'Geist',sans-serif"}}>{value}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{caption}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5">
          <div className="col-span-3 border-r border-border overflow-x-auto">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between"><div><p className="text-[13px] font-bold text-foreground">Transactions</p><p className="text-[11px] text-muted-foreground mt-0.5">All payment attempts for the selected day</p></div><span className="text-[11px] font-semibold text-muted-foreground">{dailyTransactions.length} records</span></div>
            <table className="w-full" style={{minWidth: 680}}>
              <thead><tr className="bg-muted/30 border-b border-border">{["Transaction", "Customer", "Method", "Amount", "Status"].map(h => <th key={h} className="px-5 py-2.5 text-left text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground">{h}</th>)}</tr></thead>
              <tbody>{dailyTransactions.map(t => <tr key={t.id} className="border-b border-border last:border-0 hover:bg-muted/20"><td className="px-5 py-3"><p className="text-[11px] font-medium text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{t.id}</p><p className="text-[10px] text-muted-foreground mt-0.5">{t.date}</p></td><td className="px-5 py-3"><p className="text-[12px] font-medium text-foreground">{t.customer}</p><p className="text-[10px] text-muted-foreground mt-0.5">{t.gateway}</p></td><td className="px-5 py-3"><MethodTag method={t.method}/></td><td className="px-5 py-3 text-[12px] font-bold text-foreground whitespace-nowrap" style={{fontFamily:"'Geist Mono',monospace"}}>{fmtINR(t.amount)}</td><td className="px-5 py-3"><TxStatus status={t.status}/></td></tr>)}</tbody>
            </table>
          </div>
          <div className="col-span-2 p-5">
            <p className="text-[13px] font-bold text-foreground">Successful payment mix</p>
            <p className="text-[11px] text-muted-foreground mt-0.5 mb-5">Volume by payment method</p>
            <div className="space-y-4">{methodSummary.map(([method, summary]) => {
              const share = Math.round((summary.amount / successVolume) * 100);
              return <div key={method}><div className="flex items-center justify-between mb-1.5"><div className="flex items-center gap-2"><MethodTag method={method}/><span className="text-[11px] text-muted-foreground">{summary.count} txn{summary.count > 1 ? "s" : ""}</span></div><span className="text-[12px] font-bold text-foreground">{fmtINR(summary.amount)}</span></div><div className="h-1.5 rounded-full bg-muted overflow-hidden"><div className="h-full rounded-full bg-indigo-500" style={{width: `${share}%`}}/></div><p className="text-right text-[10px] text-muted-foreground mt-1">{share}% of successful volume</p></div>;
            })}</div>
            <div className="mt-6 p-3.5 rounded-xl bg-indigo-500/8 border border-indigo-500/15"><p className="text-[11px] font-semibold text-foreground">Daily success rate</p><p className="text-[22px] font-bold text-indigo-500 mt-1" style={{fontFamily:"'Geist',sans-serif"}}>{Math.round((successfulTransactions.length / dailyTransactions.length) * 100)}%</p><p className="text-[10px] text-muted-foreground mt-1">Excludes refunded transactions from successful volume.</p></div>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3"><div><p className="text-[14px] font-bold text-foreground">Other reports</p><p className="text-[11px] text-muted-foreground mt-0.5">Download or schedule reports for your finance workflow.</p></div></div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {reports.map(r => (
          <div key={r.title} className="bg-card border border-border rounded-2xl p-5 hover:border-indigo-500/30 hover:shadow-sm transition-all group cursor-pointer" onClick={openReport}>
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center"><r.icon size={18} className="text-indigo-500"/></div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground border border-border px-2 py-0.5 rounded-lg">{r.tag}</span>
            </div>
            <p className="text-[14px] font-bold text-foreground mb-1">{r.title}</p>
            <p className="text-[12px] text-muted-foreground leading-relaxed mb-4">{r.desc}</p>
            <div className="flex gap-2">
              <Btn variant="primary" size="sm" onClick={(event) => { event.stopPropagation(); openReport(); }}><FileBarChart size={11}/>View report</Btn>
              <Btn variant="secondary" size="sm" onClick={(event) => { event.stopPropagation(); }}><Calendar size={11}/>Schedule</Btn>
            </div>
          </div>
        ))}
      </div>
      </div>
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: INDIVIDUAL REPORT
// ─────────────────────────────────────────────────────────────────────────────

type ReportType = "transactions" | "settlements" | "refunds" | "customers" | "gateways" | "revenue";

const REPORT_CATEGORIES: Array<{ id: ReportType; icon: typeof FileBarChart; title: string; desc: string; tag: string }> = [
  { id: "transactions", icon: FileBarChart, title: "Transaction Report", desc: "Detailed breakdown of all payment transactions", tag: "Daily" },
  { id: "settlements", icon: Banknote, title: "Settlement Report", desc: "Settlement history and reconciliation data", tag: "Weekly" },
  { id: "refunds", icon: RotateCcw, title: "Refund Report", desc: "All refunds and chargeback records", tag: "Monthly" },
  { id: "customers", icon: Users, title: "Customer Report", desc: "Customer acquisition and retention analytics", tag: "Monthly" },
  { id: "gateways", icon: Activity, title: "Gateway Report", desc: "Payment gateway performance and success rates", tag: "Weekly" },
  { id: "revenue", icon: IndianRupee, title: "Revenue Report", desc: "Revenue trends, MoM and YoY comparisons", tag: "Monthly" },
];

function ReportsPage({ openReport }: { openReport: (type: ReportType) => void }) {
  const [query, setQuery] = useState("");
  const visibleReports = REPORT_CATEGORIES.filter(report => `${report.title} ${report.desc} ${report.tag}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <PageLayout title="Reports" subtitle="Choose a report category to view, filter, and export its data" actions={<div className="relative"><Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search reports…" className="h-9 w-52 rounded-xl border border-border bg-card pl-9 pr-3 text-[12px] text-foreground outline-none focus:border-foreground/60"/></div>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visibleReports.map(report => (
          <button key={report.id} onClick={() => openReport(report.id)} className="text-left bg-card border border-border rounded-2xl p-5 hover:border-indigo-500/40 hover:shadow-sm transition-all group">
            <div className="flex items-start justify-between mb-5">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 flex items-center justify-center"><report.icon size={19} className="text-indigo-500"/></div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground border border-border px-2 py-0.5 rounded-lg">{report.tag}</span>
            </div>
            <p className="text-[15px] font-bold text-foreground mb-1">{report.title}</p>
            <p className="text-[12px] text-muted-foreground leading-relaxed mb-5">{report.desc}</p>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-indigo-500 group-hover:gap-2.5 transition-all">View report <ChevronRight size={14}/></span>
          </button>
        ))}
      </div>
      {visibleReports.length === 0 && <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center"><p className="text-[13px] font-semibold text-foreground">No reports found</p><p className="mt-1 text-[12px] text-muted-foreground">Try a report name such as transactions, settlements, or revenue.</p></div>}
    </PageLayout>
  );
}

function IndividualReportPage({ onBack, reportType }: { onBack: () => void; reportType: ReportType }) {
  const [period, setPeriod] = useState<"Daily" | "Weekly" | "Monthly" | "Yearly">("Daily");
  const [status, setStatus] = useState("All");
  const [query, setQuery] = useState("");
  const [fromDate, setFromDate] = useState("2026-07-01");
  const [toDate, setToDate] = useState("2026-07-09");
  const [exported, setExported] = useState<"csv" | "pdf" | null>(null);
  const [sort, setSort] = useState<{ column: number; direction: "asc" | "desc" }>({ column: 2, direction: "desc" });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const reportMeta = {
    transactions: { title: "Transaction Report", subtitle: "Detailed payment activity, reconciliation, and exports", list: "Transaction list", search: "Search transactions", metrics: ["Gross volume", "Transactions", "Success rate", "Net revenue"] },
    settlements: { title: "Settlement Report", subtitle: "Settlement batches, bank transfers, and reconciliation", list: "Settlement batches", search: "Search settlements", metrics: ["Settled amount", "Batches", "On-time rate", "Pending settlement"] },
    refunds: { title: "Refund Report", subtitle: "Refund requests, processing status, and recovery trends", list: "Refund requests", search: "Search refunds", metrics: ["Refunded amount", "Refund requests", "Completed rate", "In progress"] },
    customers: { title: "Customer Report", subtitle: "Customer activity, payment behaviour, and retention", list: "Customer activity", search: "Search customers", metrics: ["Active customers", "New customers", "Repeat rate", "Avg. customer value"] },
    gateways: { title: "Gateway Report", subtitle: "Gateway performance, reliability, and payment success", list: "Gateway performance", search: "Search gateways", metrics: ["Processed volume", "Attempts", "Success rate", "Avg. response time"] },
    revenue: { title: "Revenue Report", subtitle: "Revenue performance, growth, and fee collection", list: "Revenue entries", search: "Search revenue entries", metrics: ["Gross revenue", "Net revenue", "Growth rate", "Collected fees"] },
  } as const;
  const meta = reportMeta[reportType];
  const filterOptions = {
    transactions: ["All", "Successful", "Pending", "Failed"],
    settlements: ["All", "Settled", "Processing", "Failed"],
    refunds: ["All", "Completed", "Processing", "Declined"],
    customers: ["All", "Active", "At risk", "Inactive"],
    gateways: ["All", "Healthy", "Degraded", "Failed"],
    revenue: ["All", "Collected", "Pending", "Failed"],
  } as const;
  const statusMap: Record<string, string> = { Successful: "success", Settled: "success", Completed: "success", Active: "success", Healthy: "success", Collected: "success", Pending: "pending", Processing: "pending", "At risk": "pending", Degraded: "pending", Failed: "failed", Declined: "failed", Inactive: "failed" };

  const periodDetails = {
    Daily:   { label: "Today, Jul 9, 2026", volume: "₹4,56,000", revenue: "₹6,840", transactions: "124", success: "98.4%", change: "+12.8% vs yesterday" },
    Weekly:  { label: "Jul 3 – Jul 9, 2026", volume: "₹28,74,500", revenue: "₹43,118", transactions: "812", success: "98.1%", change: "+8.4% vs last week" },
    Monthly: { label: "July 2026", volume: "₹1,12,48,700", revenue: "₹1,68,731", transactions: "3,248", success: "98.6%", change: "+15.2% vs June" },
    Yearly:  { label: "FY 2026–27", volume: "₹12.48 Cr", revenue: "₹18.72 L", transactions: "34,918", success: "98.3%", change: "+22.6% vs previous year" },
  } as const;
  const detail = periodDetails[period];
  const reportRows = TRANSACTIONS.map((transaction, index) => ({
    ...transaction,
    date: period === "Daily" ? transaction.date : period === "Weekly" ? `Jul ${3 + (index % 7)}, 2026` : period === "Monthly" ? `Jul ${1 + (index * 3) % 28}, 2026` : `${["Jan", "Mar", "May", "Jul", "Sep", "Nov"][index % 6]} ${2026 - (index % 2)}`,
    dateKey: `2026-07-${String(1 + (index * 2) % 9).padStart(2, "0")}`,
  })).filter(row =>
    (status === "All" || row.status === statusMap[status]) &&
    (!fromDate || row.dateKey >= fromDate) &&
    (!toDate || row.dateKey <= toDate) &&
    `${row.id} ${row.customer} ${row.email} ${row.method}`.toLowerCase().includes(query.toLowerCase())
  );
  const tableHeaders = {
    transactions: ["Transaction", "Customer", "Date", "Method", "Amount", "Status"],
    settlements: ["Settlement ID", "Beneficiary", "Settlement date", "Gateway", "Amount", "Status"],
    refunds: ["Refund ID", "Customer", "Requested on", "Original method", "Refund amount", "Status"],
    customers: ["Customer", "Contact", "Last activity", "Preferred method", "Lifetime value", "Status"],
    gateways: ["Gateway", "Reference", "Last activity", "Payment method", "Processed volume", "Status"],
    revenue: ["Revenue ID", "Revenue source", "Recognised on", "Channel", "Net revenue", "Status"],
  } as const;
  const displayRows = reportRows.map(row => {
    if (reportType === "settlements") return { primary: `STL-${row.id.slice(-5)}`, secondary: row.customer, date: row.date, category: row.gateway, amount: fmtINR(row.amount), status: row.status };
    if (reportType === "refunds") return { primary: `RFD-${row.id.slice(-5)}`, secondary: row.customer, date: row.date, category: row.method, amount: fmtINR(Math.round(row.amount * 0.12)), status: row.status === "success" ? "success" : "pending" };
    if (reportType === "customers") return { primary: row.customer, secondary: row.email, date: row.date, category: row.method, amount: fmtINR(row.amount * 7), status: row.status };
    if (reportType === "gateways") return { primary: row.gateway, secondary: row.id, date: row.date, category: row.method, amount: fmtINR(row.amount), status: row.status };
    if (reportType === "revenue") return { primary: `REV-${row.id.slice(-5)}`, secondary: `${row.customer} payment fee`, date: row.date, category: row.gateway, amount: fmtINR(Math.round(row.amount * 0.015)), status: row.status };
    return { primary: row.id, secondary: row.customer, date: row.date, category: row.method, amount: fmtINR(row.amount), status: row.status };
  });
  const sortedRows = [...displayRows].sort((a, b) => {
    const values = (row: typeof a) => [row.primary, row.secondary, row.date, row.category, row.amount.replace(/[^0-9.]/g, ""), row.status];
    const left = values(a)[sort.column]; const right = values(b)[sort.column];
    const comparison = sort.column === 4 ? Number(left) - Number(right) : String(left).localeCompare(String(right));
    return sort.direction === "asc" ? comparison : -comparison;
  });
  function toggleSort(column: number) {
    setSort(current => current.column === column ? { column, direction: current.direction === "asc" ? "desc" : "asc" } : { column, direction: "asc" });
  }

  function downloadBlob(content: BlobPart, type: string, fileName: string) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([content], { type }));
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function exportCsv() {
    const headings = ["Transaction ID", "Customer", "Email", "Date", "Method", "Amount", "Status", "Gateway", "Settlement"];
    const rows = reportRows.map(row => [row.id, row.customer, row.email, row.date, row.method, row.amount, row.status, row.gateway, row.settlement]);
    const csv = [headings, ...rows].map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    downloadBlob(csv, "text/csv;charset=utf-8;", `${reportType}-report-${period.toLowerCase()}.csv`);
    setExported("csv"); setTimeout(() => setExported(null), 2200);
  }

  function exportPdf() {
    const lines = [`Treflo Pay ${meta.title}`, `${period} report — ${detail.label}`, "", `${meta.metrics[0]}: ${detail.volume}`, `${meta.metrics[1]}: ${detail.transactions}`, `${meta.metrics[2]}: ${detail.success}`, `${meta.metrics[3]}: ${detail.revenue}`, "", `Recent ${meta.list.toLowerCase()}:`, ...reportRows.slice(0, 7).map(row => `${row.id}  |  ${row.customer}  |  ${fmtINR(row.amount)}  |  ${row.status}`)];
    const escapePdf = (value: string) => value.replace(/[\\()]/g, "\\$&");
    const stream = `BT /F1 14 Tf 50 760 Td (${escapePdf(lines[0])}) Tj /F1 10 Tf 0 -24 Td ${lines.slice(1).map(line => `(${escapePdf(line)}) Tj 0 -16 Td`).join(" ")} ET`;
    const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>", `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
    let pdf = "%PDF-1.4\n"; const offsets = [0];
    objects.forEach((object, index) => { offsets.push(pdf.length); pdf += `${index + 1} 0 obj\n${object}\nendobj\n`; });
    const xref = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, "0")} 00000 n `).join("\n")}\ntrailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    downloadBlob(pdf, "application/pdf", `${reportType}-report-${period.toLowerCase()}.pdf`);
    setExported("pdf"); setTimeout(() => setExported(null), 2200);
  }

  return (
    <PageLayout title={meta.title} subtitle={meta.subtitle} onBack={onBack}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center rounded-xl border border-border bg-card p-1">
          {(Object.keys(periodDetails) as Array<keyof typeof periodDetails>).map(option => <button key={option} onClick={() => setPeriod(option)} className={`px-3.5 py-2 rounded-lg text-[12px] font-semibold transition-colors ${period === option ? "bg-indigo-500 text-white shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>{option}</button>)}
        </div>
        <div className="flex items-center gap-2">
          <Btn variant="secondary" size="sm" onClick={exportCsv}>{exported === "csv" ? <Check size={12}/> : <Download size={12}/>} {exported === "csv" ? "Downloaded" : "CSV"}</Btn>
          <Btn variant="secondary" size="sm" onClick={exportPdf}>{exported === "pdf" ? <Check size={12}/> : <Download size={12}/>} {exported === "pdf" ? "Downloaded" : "PDF"}</Btn>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[12px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><Calendar size={13}/>{detail.label}</span>
        <span className="text-border">•</span>
        <span className="text-emerald-600">{detail.change}</span>
        <span className="text-border">•</span>
        <span>Updated a few moments ago</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[[meta.metrics[0], detail.volume, "text-indigo-500"], [meta.metrics[1], detail.transactions, "text-violet-500"], [meta.metrics[2], detail.success, "text-emerald-500"], [meta.metrics[3], detail.revenue, "text-amber-500"]].map(([label, value, color]) => <div key={label} className="bg-card border border-border rounded-2xl p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p><p className={`text-[22px] font-bold mt-2 ${color}`} style={{fontFamily:"'Geist',sans-serif"}}>{value}</p><p className="text-[11px] text-muted-foreground mt-1">{period} total</p></div>)}
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-5"><div><p className="text-[14px] font-bold text-foreground">{meta.list}</p><p className="text-[11px] text-muted-foreground mt-0.5">{reportRows.length} matching records in this report</p></div><button type="button" onClick={() => setMobileFiltersOpen(true)} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border text-[12px] font-medium text-foreground sm:hidden"><SlidersHorizontal size={15}/>Filter & sort</button><div className="hidden flex-wrap justify-end gap-2 sm:flex"><div className="relative"><Search size={14} className="absolute left-3 top-2.5 text-muted-foreground"/><input value={query} onChange={event => setQuery(event.target.value)} placeholder={meta.search} className="h-9 w-44 rounded-xl border border-border bg-muted/30 pl-9 pr-3 text-[12px] outline-none focus:border-foreground/60"/></div><DateRangePicker value={{from:fromDate,to:toDate}} onChange={range => { setFromDate(range.from); setToDate(range.to); }}/><select aria-label="Report filter" value={status} onChange={event => setStatus(event.target.value)} className="h-9 rounded-xl border border-border bg-card px-3 text-[12px] text-foreground outline-none focus:border-foreground/60">{filterOptions[reportType].map(option => <option key={option}>{option}</option>)}</select></div></div>
        <MobileTableHint/>
        <div className="overflow-x-auto"><table className="w-full min-w-[800px]"><thead><tr className="bg-muted/30 border-b border-border">{tableHeaders[reportType].map((header, index) => <th key={header} className="px-5 py-3 text-left"><button onClick={() => toggleSort(index)} className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground hover:text-foreground transition-colors">{header}<ArrowUpDown size={11} className={sort.column === index ? "text-indigo-500" : "text-muted-foreground/60"}/></button></th>)}</tr></thead><tbody>{sortedRows.map((row, index) => <tr key={`${row.primary}-${index}`} className="border-b border-border last:border-0 hover:bg-muted/20"><td className="px-5 py-3 text-[11px] font-medium text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{row.primary}</td><td className="px-5 py-3"><p className="text-[12px] font-medium text-foreground">{row.secondary}</p></td><td className="px-5 py-3 text-[11px] text-muted-foreground">{row.date}</td><td className="px-5 py-3 text-[11px] text-foreground">{row.category}</td><td className="px-5 py-3 text-[12px] font-bold text-foreground" style={{fontFamily:"'Geist Mono',monospace"}}>{row.amount}</td><td className="px-5 py-3"><TxStatus status={row.status}/></td></tr>)}</tbody></table></div>
        {reportRows.length === 0 && <div className="p-10 text-center"><p className="text-[13px] font-semibold text-foreground">No matching records</p><p className="mt-1 text-[12px] text-muted-foreground">Try another filter or date range to view this report's data.</p><button onClick={() => { setStatus("All"); setQuery(""); setFromDate("2026-07-01"); setToDate("2026-07-09"); }} className="mt-3 text-[12px] font-semibold text-indigo-500 hover:text-indigo-400">Clear filters</button></div>}
      </div>
      <MobileBottomSheet open={mobileFiltersOpen} title="Filter and sort report" onClose={() => setMobileFiltersOpen(false)}><label className="text-[11px] font-medium text-muted-foreground">Search<input value={query} onChange={event => setQuery(event.target.value)} placeholder={meta.search} className="mt-1 h-11 w-full rounded-xl border border-border bg-muted/30 px-3 text-[13px] text-foreground"/></label><p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Status</p><div className="mt-2 space-y-1">{filterOptions[reportType].map(option => <button key={option} type="button" onClick={() => setStatus(option)} className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-[14px] ${status === option ? "bg-indigo-500/10 font-semibold text-indigo-500" : "text-foreground"}`}>{option}{status === option && <Check size={16}/>}</button>)}</div><div className="mt-5 grid grid-cols-2 gap-3"><label className="text-[11px] text-muted-foreground">From<input type="date" value={fromDate} max={toDate} onChange={event => setFromDate(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border bg-muted/30 px-2 text-[13px] text-foreground"/></label><label className="text-[11px] text-muted-foreground">To<input type="date" value={toDate} min={fromDate} onChange={event => setToDate(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border bg-muted/30 px-2 text-[13px] text-foreground"/></label></div><p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Sort by</p><div className="mt-2 grid grid-cols-2 gap-2">{tableHeaders[reportType].map((label,index) => <button key={label} type="button" onClick={() => toggleSort(index)} className={`min-h-11 rounded-xl border px-3 text-left text-[13px] ${sort.column === index ? "border-indigo-500 bg-indigo-500/10 font-semibold text-indigo-500" : "border-border text-foreground"}`}>{label}</button>)}</div><button type="button" onClick={() => setMobileFiltersOpen(false)} className="mt-6 h-12 w-full rounded-xl bg-indigo-500 text-[14px] font-semibold text-white">Show {sortedRows.length} results</button></MobileBottomSheet>
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: ANALYTICS
// ─────────────────────────────────────────────────────────────────────────────

type AnalyticsPeriod = "Daily" | "Weekly" | "Monthly" | "Yearly";

function AnalyticsPeriodSelect({ value, onChange }: { value: AnalyticsPeriod; onChange: (value: AnalyticsPeriod) => void }) {
  return <select aria-label="Analytics period" value={value} onChange={event => onChange(event.target.value as AnalyticsPeriod)} className="h-8 rounded-lg border border-border bg-card px-2.5 text-[11px] font-medium text-foreground outline-none focus:border-foreground/60">{["Daily","Weekly","Monthly","Yearly"].map(period => <option key={period}>{period}</option>)}</select>;
}

function analyticsSeries(period: AnalyticsPeriod) {
  if (period === "Daily") return REVENUE_DATA;
  if (period === "Weekly") return [
    {date:"Week 1",revenue:284000,txns:1042},{date:"Week 2",revenue:326000,txns:1184},{date:"Week 3",revenue:301000,txns:1106},{date:"Week 4",revenue:378000,txns:1348},
  ];
  if (period === "Monthly") return [
    {date:"Feb",revenue:980000,txns:3560},{date:"Mar",revenue:1120000,txns:3980},{date:"Apr",revenue:1060000,txns:3820},{date:"May",revenue:1280000,txns:4460},{date:"Jun",revenue:1410000,txns:4890},{date:"Jul",revenue:1530000,txns:5230},
  ];
  return [
    {date:"2022",revenue:8200000,txns:28400},{date:"2023",revenue:11600000,txns:39200},{date:"2024",revenue:15800000,txns:51700},{date:"2025",revenue:21100000,txns:68400},{date:"2026",revenue:24700000,txns:77900},
  ];
}

function AnalyticsPage() {
  const [revenuePeriod, setRevenuePeriod] = useState<AnalyticsPeriod>("Daily");
  const [methodsPeriod, setMethodsPeriod] = useState<AnalyticsPeriod>("Monthly");
  const [volumePeriod, setVolumePeriod] = useState<AnalyticsPeriod>("Weekly");
  const [gatewayPeriod, setGatewayPeriod] = useState<AnalyticsPeriod>("Monthly");
  const revenueData = analyticsSeries(revenuePeriod);
  const volumeData = analyticsSeries(volumePeriod);
  const revenueTotal = revenueData.reduce((sum, point) => sum + point.revenue, 0);
  const methodShift = { Daily: 0, Weekly: 1, Monthly: 2, Yearly: 3 }[methodsPeriod];
  const methods = METHOD_PIE.map((method,index) => ({...method,value: Math.max(1, method.value + (index === 0 ? methodShift : index === 1 ? -methodShift : 0))}));
  const gatewayOffset = { Daily: 0, Weekly: -0.2, Monthly: 0.1, Yearly: -0.4 }[gatewayPeriod];
  const gateways = [["Razorpay",98.9],["Stripe",97.8],["PayU",96.4],["Cashfree",97.1]].map(([name,rate]) => [name, Number(rate) + gatewayOffset] as const);
  const exportAnalytics = () => downloadCsvFile("analytics-summary.csv", ["Metric","Period","Value"], [["Revenue",revenuePeriod,revenueTotal],["Payment methods",methodsPeriod,methods.map(item => `${item.name} ${item.value}%`).join("; ")],["Transaction volume",volumePeriod,volumeData.reduce((sum,point) => sum + point.txns,0)],["Gateway performance",gatewayPeriod,gateways.map(item => `${item[0]} ${item[1].toFixed(1)}%`).join("; ")]]);
  return (
    <PageLayout title="Analytics" subtitle="Business intelligence and payment insights" actions={<Btn variant="secondary" size="sm" onClick={exportAnalytics}><Download size={12}/>Export CSV</Btn>}>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:gap-5">
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div><p className="text-sm font-bold text-foreground">Revenue trend</p><p className="text-[11px] text-muted-foreground mt-0.5">Collection volume · {revenuePeriod.toLowerCase()}</p></div>
            <div className="flex items-center gap-3"><p className="hidden text-lg font-bold text-foreground sm:block" style={{fontFamily:"'Geist',sans-serif"}}>{fmtINR(revenueTotal)}</p><AnalyticsPeriodSelect value={revenuePeriod} onChange={setRevenuePeriod}/></div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueData} margin={{top:4,right:0,left:-20,bottom:0}}>
              <defs>
                <linearGradient id="revGrad2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity={0.25}/>
                  <stop offset="100%" stopColor="#6366F1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
              <XAxis dataKey="date" tick={{fill:"var(--muted-foreground)",fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"var(--muted-foreground)",fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`}/>
              <Tooltip content={<ChartTip/>} cursor={{stroke:"rgba(99,102,241,0.2)",strokeWidth:1}}/>
              <Area type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2} fill="url(#revGrad2)" dot={false} activeDot={{r:4,fill:"#6366F1",strokeWidth:0}}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="mb-5 flex items-start justify-between gap-3"><div><p className="text-sm font-bold text-foreground">Payment methods</p><p className="text-[11px] text-muted-foreground mt-0.5">Share by transaction count</p></div><AnalyticsPeriodSelect value={methodsPeriod} onChange={setMethodsPeriod}/></div>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="160" height={160}>
              <PieChart>
                <Pie data={methods} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
                  {methods.map((e,i) => <Cell key={i} fill={e.color}/>)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2.5">
              {methods.map(m => (
                <div key={m.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full flex-shrink-0" style={{background:m.color}}/><span className="text-[12px] text-foreground">{m.name}</span></div>
                  <span className="text-[12px] font-bold text-foreground">{m.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="mb-5 flex items-start justify-between gap-3"><div><p className="text-sm font-bold text-foreground">Transaction volume</p><p className="text-[11px] text-muted-foreground mt-0.5">Successful and attempted payments</p></div><AnalyticsPeriodSelect value={volumePeriod} onChange={setVolumePeriod}/></div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={volumeData} margin={{top:4,right:0,left:-20,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
              <XAxis dataKey="date" tick={{fill:"var(--muted-foreground)",fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"var(--muted-foreground)",fontSize:10}} axisLine={false} tickLine={false}/>
              <Tooltip content={<ChartTip/>}/>
              <Bar dataKey="txns" fill="#6366F1" radius={[4,4,0,0]} opacity={0.8}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-bold text-foreground">Gateway performance</p><p className="mt-0.5 text-[11px] text-muted-foreground">Authorization success rate</p></div><AnalyticsPeriodSelect value={gatewayPeriod} onChange={setGatewayPeriod}/></div>
          {gateways.map(([gateway,rate]) => (
            <div key={gateway} className="flex items-center gap-3">
              <span className="text-[13px] font-medium text-foreground w-20 flex-shrink-0">{gateway}</span>
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden"><div className="h-full bg-indigo-500 rounded-full" style={{width:`${rate}%`}}/></div>
              <span className="text-[12px] font-bold text-emerald-500 w-12 text-right">{rate.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: API KEYS
// ─────────────────────────────────────────────────────────────────────────────

function APIKeysPage() {
  const [envTab, setEnvTab] = useState<"live"|"test">("live");
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState<string|null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyEnv, setNewKeyEnv] = useState<"live"|"test">("live");
  const [newKeyPerms, setNewKeyPerms] = useState<string[]>(["read"]);

  function cp(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1800);
  }

  function toggleVis(id: string) {
    setVisibleKeys(s => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  const filtered = API_KEYS_DATA.filter(k => k.env === envTab);

  const permColor: Record<string, string> = {
    read:   "text-sky-500 bg-sky-500/10 border-sky-500/20",
    write:  "text-violet-500 bg-violet-500/10 border-violet-500/20",
    payout: "text-amber-500 bg-amber-500/10 border-amber-500/20",
  };

  return (
    <PageLayout
      title="API Keys"
      subtitle="Manage authentication credentials for your integration"
      actions={<Btn variant="primary" size="sm" onClick={() => setShowCreate(true)}><Plus size={13}/>Create API Key</Btn>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[
          ["Total Keys","6","Across all environments","text-indigo-500","bg-indigo-500/10"],
          ["Active Keys","5","Available for use","text-emerald-500","bg-emerald-500/10"],
          ["Last Rotation","47 days ago","Rotation recommended","text-amber-500","bg-amber-500/10"],
        ].map(([l,v,s,tc,bg]) => (
          <div key={l as string} className="bg-card border border-border rounded-xl p-5">
            <div className={`w-8 h-8 rounded-xl ${bg} flex items-center justify-center mb-3`}><Key size={14} className={tc as string}/></div>
            <p className="text-xl font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>{v}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{l}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{s}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border rounded-xl">
            {(["live","test"] as const).map(e => (
              <button key={e} onClick={() => setEnvTab(e)} className={`px-4 py-1.5 rounded-lg text-[12px] font-semibold capitalize transition-colors ${envTab === e ? "bg-card text-foreground shadow-sm border border-border" : "text-muted-foreground hover:text-foreground"}`}>
                <span className={`w-2 h-2 rounded-full inline-block mr-1.5 ${e==="live"?"bg-emerald-500":"bg-amber-500"}`}/>
                {e} Mode
              </button>
            ))}
          </div>
          <p className="text-[12px] text-muted-foreground">{filtered.length} keys in {envTab} mode</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Key Name","Key Preview","Permissions","Created","Last Used","Status","Actions"].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(k => {
                const isVisible = visibleKeys.has(k.id);
                const maskedKey = k.prefix + "••••••••••••••";
                const fullKey   = k.prefix + "Lp9xQ2rY7mN4wK";
                return (
                  <tr key={k.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors group">
                    <td className="px-5 py-3.5 text-[13px] font-medium text-foreground">{k.name}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{isVisible ? fullKey : maskedKey}</span>
                        <button onClick={() => toggleVis(k.id)} className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-md bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground">
                          {isVisible ? <EyeOff size={11}/> : <Eye size={11}/>}
                        </button>
                        <button onClick={() => cp(fullKey, k.id)} className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-md bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground">
                          {copied === k.id ? <CheckCircle2 size={11} className="text-emerald-500"/> : <Copy size={11}/>}
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1 flex-wrap">
                        {k.permissions.map(p => (
                          <span key={p} className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${permColor[p] ?? "text-muted-foreground border-border"}`}>{p}</span>
                        ))}
                        {k.permissions.length === 0 && <span className="text-[11px] text-muted-foreground">—</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[12px] text-muted-foreground">{k.created}</td>
                    <td className="px-5 py-3.5 text-[12px] text-muted-foreground">{k.lastUsed}</td>
                    <td className="px-5 py-3.5"><SettleStatus status={k.status}/></td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Btn variant="secondary" size="sm"><RefreshCw size={11}/>Rotate</Btn>
                        {k.status !== "revoked" && <Btn variant="danger" size="sm"><Trash2 size={11}/>Revoke</Btn>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-[15px] font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>Create API Key</p>
              <button onClick={() => setShowCreate(false)} className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"><X size={13}/></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Key Name</label>
                <input value={newKeyName} onChange={e => setNewKeyName(e.target.value)} placeholder="e.g. Mobile App" className="w-full px-3.5 py-2.5 bg-muted/40 border border-border rounded-xl text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/60"/>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Environment</label>
                <div className="flex gap-2">
                  {(["live","test"] as const).map(e => (
                    <button key={e} onClick={() => setNewKeyEnv(e)} className={`flex-1 py-2.5 rounded-xl text-[13px] font-medium border transition-colors ${newKeyEnv === e ? "bg-indigo-500 text-white border-indigo-500" : "border-border text-muted-foreground hover:text-foreground"}`}>
                      {e === "live" ? "🟢 Live" : "🟡 Test"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Permissions</label>
                <div className="space-y-2">
                  {["read","write","payout"].map(p => (
                    <label key={p} className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newKeyPerms.includes(p)}
                        onChange={e => setNewKeyPerms(prev => e.target.checked ? [...prev,p] : prev.filter(x => x !== p))}
                        className="w-4 h-4 rounded accent-indigo-500"
                      />
                      <div>
                        <span className="text-[13px] font-medium text-foreground capitalize">{p}</span>
                        <p className="text-[11px] text-muted-foreground">{p==="read"?"Read transactions & reports":p==="write"?"Create payment intents":"Initiate payouts"}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2 pt-2 border-t border-border">
              <Btn variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Btn>
              <button
                onClick={() => setShowCreate(false)}
                disabled={!newKeyName.trim()}
                className="flex-1 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white text-[13px] font-bold rounded-xl transition-colors disabled:opacity-50"
              >
                Generate Key
              </button>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: WEBHOOKS & IP WHITELIST
// ─────────────────────────────────────────────────────────────────────────────

function WebhooksIPPage() {
  const [webhooks, setWebhooks] = useState(WEBHOOK_ENDPOINTS);
  const [ips, setIps] = useState(IP_WHITELIST);
  const [newEndpoint, setNewEndpoint] = useState("");
  const [newIP, setNewIP] = useState("");
  const [newIPLabel, setNewIPLabel] = useState("");
  const [testingId, setTestingId] = useState<string|null>(null);
  const [testedId, setTestedId] = useState<string|null>(null);

  function testWebhook(id: string) {
    setTestingId(id);
    setTimeout(() => { setTestingId(null); setTestedId(id); setTimeout(() => setTestedId(null), 2000); }, 1400);
  }

  function deleteWebhook(id: string) {
    setWebhooks(w => w.filter(x => x.id !== id));
  }

  function addEndpoint() {
    if (!newEndpoint.trim()) return;
    setWebhooks(w => [...w, { id: `wh_${Date.now()}`, url: newEndpoint, events: ["payment.succeeded"], status: "active", successRate: 100, lastDelivery: "Never" }]);
    setNewEndpoint("");
  }

  function deleteIP(id: string) {
    setIps(i => i.filter(x => x.id !== id));
  }

  function addIP() {
    if (!newIP.trim()) return;
    setIps(i => [...i, { id: `ip_${Date.now()}`, ip: newIP, label: newIPLabel || "Unnamed", addedBy: "Alex Kim", date: "Jul 9, 2026" }]);
    setNewIP(""); setNewIPLabel("");
  }

  const inputCls = "px-3 py-2 bg-muted/40 border border-border rounded-xl text-[12px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/60 transition-all";

  return (
    <PageLayout title="Webhooks & IP Whitelist" subtitle="Manage event delivery and access control">
      <div className="space-y-6">
        {/* Webhooks Section */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center"><Globe size={15} className="text-indigo-500"/></div>
              <div>
                <p className="text-[14px] font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>Webhook Endpoints</p>
                <p className="text-[11px] text-muted-foreground">{webhooks.length} endpoints configured</p>
              </div>
            </div>
          </div>
          <div className="divide-y divide-border">
            {webhooks.map(wh => (
              <div key={wh.id} className="px-6 py-4 hover:bg-muted/10 transition-colors group">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <SettleStatus status={wh.status}/>
                      <span className="text-[11px] text-muted-foreground">· {wh.successRate}% delivery · Last: {wh.lastDelivery}</span>
                    </div>
                    <p className="text-[13px] text-indigo-500 font-medium truncate mb-2" style={{fontFamily:"'Geist Mono',monospace"}}>{wh.url}</p>
                    <div className="flex gap-1.5 flex-wrap">
                      {wh.events.map(e => (
                        <span key={e} className="status-tag border-indigo-500/20 bg-indigo-500/10 text-indigo-500" style={{fontFamily:"'Geist Mono',monospace"}}>{e}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => testWebhook(wh.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold border transition-all ${testedId===wh.id?"text-emerald-500 bg-emerald-500/10 border-emerald-500/20":testingId===wh.id?"text-indigo-500 bg-indigo-500/10 border-indigo-500/20":"text-muted-foreground bg-card border-border hover:text-foreground"}`}
                    >
                      {testedId===wh.id ? <><Check size={11}/>Sent!</> : testingId===wh.id ? <><RefreshCw size={11} className="animate-spin"/>Sending…</> : <><Zap size={11}/>Test</>}
                    </button>
                    <button onClick={() => deleteWebhook(wh.id)} className="w-7 h-7 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center hover:bg-rose-500/20 transition-colors"><Trash2 size={12}/></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="px-6 py-4 border-t border-border bg-muted/20">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-3">Add New Endpoint</p>
            <div className="flex gap-2">
              <input value={newEndpoint} onChange={e => setNewEndpoint(e.target.value)} placeholder="https://your-domain.com/webhook" className={inputCls + " flex-1"} style={{fontFamily:"'Geist Mono',monospace"}}/>
              <button onClick={addEndpoint} className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white text-[12px] font-bold rounded-xl transition-colors"><Plus size={13}/></button>
            </div>
          </div>
        </div>

        {/* IP Whitelist Section */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center"><Server size={15} className="text-emerald-500"/></div>
              <div>
                <p className="text-[14px] font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>IP Whitelist</p>
                <p className="text-[11px] text-muted-foreground">{ips.length} addresses · Supports CIDR notation</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {["IP Address / CIDR","Label","Added By","Date Added",""].map(h => (
                    <th key={h} className="text-left text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ips.map(ip => (
                  <tr key={ip.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors group">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Shield size={13} className="text-emerald-500 flex-shrink-0"/>
                        <span className="text-[13px] font-medium text-foreground" style={{fontFamily:"'Geist Mono',monospace"}}>{ip.ip}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-muted-foreground">{ip.label}</td>
                    <td className="px-5 py-3.5 text-[12px] text-muted-foreground">{ip.addedBy}</td>
                    <td className="px-5 py-3.5 text-[12px] text-muted-foreground">{ip.date}</td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => deleteIP(ip.id)} className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center hover:bg-rose-500/20">
                        <Trash2 size={12}/>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t border-border bg-muted/20">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-3">Add IP Address</p>
            <div className="flex gap-2">
              <input value={newIP} onChange={e => setNewIP(e.target.value)} placeholder="e.g. 203.0.113.42 or 10.0.0.0/24" className={inputCls + " flex-1"} style={{fontFamily:"'Geist Mono',monospace"}}/>
              <input value={newIPLabel} onChange={e => setNewIPLabel(e.target.value)} placeholder="Label (optional)" className={inputCls + " w-44"}/>
              <button onClick={addIP} className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white text-[12px] font-bold rounded-xl transition-colors flex items-center gap-1.5"><Plus size={13}/>Add</button>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: DEVELOPERS
// ─────────────────────────────────────────────────────────────────────────────

function DevelopersPage() {
  const [showSecret, setShowSecret] = useState(false);
  const [copied, setCopied] = useState<string|null>(null);
  const PUB = "pk_live_3Kx9mN2vLpQ8aP4wRmS1bQ5xTnU2c";
  const SEC = "demo_secret_key_not_for_production";
  const MASK = "sk_live_••••••••••••••••••••••••••••••••";
  const WH = "https://api.ardourlabs.io/webhooks/treflopay";
  function cp(t: string, k: string) { navigator.clipboard.writeText(t); setCopied(k); setTimeout(() => setCopied(null), 1800); }
  return (
    <PageLayout title="Developers" subtitle="API keys, webhooks & SDK documentation">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:gap-5">
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2"><Key size={14} className="text-indigo-500"/><p className="text-sm font-bold text-foreground">API Keys</p></div>
            <span className="status-tag border-emerald-500/20 bg-emerald-500/10 text-emerald-500">Live Mode</span>
          </div>
          {[{label:"Publishable Key",value:PUB,masked:false,key:"pub"},{label:"Secret Key",value:showSecret?SEC:MASK,masked:true,key:"sec"}].map(k => (
            <div key={k.key} className="flex items-center gap-3 p-3 bg-muted/50 border border-border rounded-xl mb-2.5 last:mb-0">
              <div className="flex-1 min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">{k.label}</p><p className="text-[12px] text-indigo-500 truncate" style={{fontFamily:"'Geist Mono',monospace"}}>{k.value}</p></div>
              <div className="flex gap-1.5 flex-shrink-0">
                {k.masked && <button onClick={() => setShowSecret(s => !s)} className="w-7 h-7 rounded-lg bg-background border border-border flex items-center justify-center text-muted-foreground hover:text-foreground">{showSecret?<EyeOff size={12}/>:<Eye size={12}/>}</button>}
                <button onClick={() => cp(k.key==="sec"?(showSecret?SEC:MASK):PUB,k.key)} className="w-7 h-7 rounded-lg bg-background border border-border flex items-center justify-center text-muted-foreground hover:text-foreground">{copied===k.key?<CheckCircle2 size={12} className="text-emerald-500"/>:<Copy size={12}/>}</button>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4"><div className="flex items-center gap-2"><Globe size={14} className="text-indigo-500"/><p className="text-sm font-bold text-foreground">Webhook Endpoint</p></div><SettleStatus status="delivered"/></div>
          <div className="flex items-center gap-2 p-3 bg-muted/50 border border-border rounded-xl mb-4">
            <p className="text-[12px] text-indigo-500 flex-1 truncate" style={{fontFamily:"'Geist Mono',monospace"}}>{WH}</p>
            <button onClick={() => cp(WH,"wh")} className="w-7 h-7 rounded-lg bg-background border border-border flex items-center justify-center text-muted-foreground hover:text-foreground flex-shrink-0">{copied==="wh"?<CheckCircle2 size={12} className="text-emerald-500"/>:<Copy size={12}/>}</button>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Recent Deliveries</p>
          <div className="space-y-1.5">
            {WEBHOOK_EVENTS.map(e => (
              <div key={e.id} className="flex items-center gap-2.5 px-3 py-2 bg-muted/40 border border-border rounded-lg text-[12px]">
                <SettleStatus status={e.status}/>
                <span className="text-indigo-500 flex-1" style={{fontFamily:"'Geist Mono',monospace"}}>{e.type}</span>
                <span className="text-muted-foreground">{e.timestamp}</span>
                <span className={`w-12 text-right font-mono ${e.latency==="—"?"text-muted-foreground":"text-emerald-500"}`}>{e.latency}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
          <div className="flex items-center gap-2"><Terminal size={13} className="text-indigo-500"/><p className="text-[13px] font-bold text-foreground">Quick Start</p></div>
          <div className="flex gap-1">{["Node.js","Python","Go","Ruby"].map((l,i) => <span key={l} className={`text-[11px] px-2.5 py-1 rounded-md cursor-pointer ${i===0?"bg-indigo-500/15 text-indigo-500":"text-muted-foreground hover:text-foreground"}`}>{l}</span>)}</div>
        </div>
        <pre className="p-5 text-[12px] leading-[1.8] overflow-x-auto bg-muted/30" style={{fontFamily:"'Geist Mono',monospace"}}>
          <code>
            <span className="text-muted-foreground">{"// npm install @treflopay/node"}</span>{"\n"}
            <span className="text-violet-500">{"const "}</span><span className="text-sky-500">{"treflopay"}</span>{" = "}<span className="text-violet-500">{"require"}</span>{"("}<span className="text-emerald-500">{'"@treflopay/node"'}</span>{");\n\n"}
            <span className="text-violet-500">{"const "}</span><span className="text-sky-500">{"client"}</span>{" = "}<span className="text-violet-500">{"new "}</span><span className="text-amber-500">{"treflopay.Client"}</span>{"("}<span className="text-emerald-500">{"process.env.TREFLOPAY_SECRET_KEY"}</span>{");\n\n"}
            <span className="text-violet-500">{"const "}</span><span className="text-sky-500">{"intent"}</span>{" = "}<span className="text-violet-500">{"await "}</span><span className="text-sky-500">{"client"}</span>{"."}<span className="text-amber-500">{"paymentIntents"}</span>{"."}<span className="text-amber-500">{"create"}</span>{"({\n"}
            {"  "}<span className="text-sky-500">{"amount"}</span>{"   : "}<span className="text-orange-500">{"97542"}</span>{"   "}<span className="text-muted-foreground">{"// in paise"}</span>{",\n"}
            {"  "}<span className="text-sky-500">{"currency"}</span>{" : "}<span className="text-emerald-500">{'"inr"'}</span>{",\n"}
            {"  "}<span className="text-sky-500">{"metadata"}</span>{": { "}<span className="text-sky-500">{"plan"}</span>{": "}<span className="text-emerald-500">{'"pro"'}</span>{" },\n"}{" });"}
          </code>
        </pre>
      </div>
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: TEAM
// ─────────────────────────────────────────────────────────────────────────────

function TeamPage() {
  return (
    <PageLayout title="Team Members" subtitle={`${TEAM_MEMBERS.length} members`} actions={<Btn variant="primary" size="sm"><Plus size={13}/>Invite Member</Btn>}>
      <DataTable
        cols={["Member","Role","Last Active","Status","Since",""]}
        rows={TEAM_MEMBERS.map(m => [
          <div className="flex items-center gap-2.5">
            <AvatarBadge initials={m.avatar} seed={m.name.charCodeAt(0)}/>
            <div><p className="text-[13px] font-medium text-foreground">{m.name}</p><p className="text-[10px] text-muted-foreground">{m.email}</p></div>
          </div>,
          <span className={`status-tag ${m.role==="Owner"?"border-indigo-500/20 bg-indigo-500/10 text-indigo-500":"border-border bg-muted text-muted-foreground"}`}>{m.role}</span>,
          <span className="text-[12px] text-muted-foreground">{m.lastActive}</span>,
          <span className={`status-tag capitalize ${m.status==="active"?"text-emerald-500 bg-emerald-500/10 border-emerald-500/20":"text-amber-500 bg-amber-500/10 border-amber-500/20"}`}><span className="w-1.5 h-1.5 rounded-full bg-current"/>{m.status}</span>,
          <span className="text-[12px] text-muted-foreground">{m.since}</span>,
          m.role !== "Owner" ? <Btn variant="ghost" size="sm">Remove</Btn> : <span/>,
        ])}
      />
    </PageLayout>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE: SETTINGS
// ─────────────────────────────────────────────────────────────────────────────

type SettingsTab = "profile"|"payout"|"notifications"|"verification"|"security";

function SettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("profile");
  const TABS: {id: SettingsTab; label: string}[] = [
    {id:"profile",       label:"Business Profile"},
    {id:"payout",        label:"Payout Settings"},
    {id:"notifications", label:"Notifications"},
    {id:"verification",  label:"KYC Verification"},
    {id:"security",      label:"Security"},
  ];
  const NOTIFS = [
    {label:"Payment succeeded",   desc:"Alert on every successful payment", on:true},
    {label:"Payment failed",      desc:"Alert when a payment is declined",  on:true},
    {label:"Payout initiated",    desc:"When funds are sent to your bank",  on:true},
    {label:"Dispute opened",      desc:"When a chargeback is initiated",    on:true},
    {label:"Weekly digest",       desc:"Weekly payment activity summary",   on:false},
    {label:"Product updates",     desc:"New features from Treflo Pay",         on:false},
  ];
  const SECURITY = [
    {title:"Two-Factor Authentication", desc:"Enabled via authenticator app.",          status:"Enabled",     sc:"text-emerald-500", action:"Manage 2FA"},
    {title:"API Key Rotation",          desc:"Secret key last rotated 47 days ago.",    status:"Recommended", sc:"text-amber-500",   action:"Rotate Key"},
    {title:"Active Sessions",           desc:"2 active sessions across 2 devices.",     status:null,          sc:"",                 action:"View Sessions"},
  ];
  const KYC_STEPS = [
    {step:1,title:"Business Registration",     desc:"Upload Certificate of Incorporation or GST certificate",   done:true},
    {step:2,title:"Director / Proprietor ID",  desc:"Aadhaar, PAN, or Passport of business owner",             done:false},
    {step:3,title:"Bank Account Verification", desc:"Provide and verify your settlement bank account",          done:false},
  ];
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      <div className="flex items-center justify-between px-8 py-[18px] border-b border-border flex-shrink-0">
        <div><h1 className="text-[17px] font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>Settings</h1><p className="text-[12px] text-muted-foreground mt-0.5">Manage your account and preferences</p></div>
      </div>
      <div className="flex flex-1 overflow-hidden">
        <div className="w-52 border-r border-border p-4 flex-shrink-0 bg-background">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`w-full text-left px-3 py-2 rounded-xl text-[13px] mb-0.5 transition-colors flex items-center justify-between ${tab===t.id?"bg-indigo-500/10 text-indigo-500 font-semibold":"text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
              {t.label}
              {t.id === "verification" && <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0"/>}
            </button>
          ))}
        </div>
        <div className="flex-1 p-8 overflow-y-auto bg-background">
          {tab === "profile" && (
            <div className="max-w-md space-y-5">
              <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                <p className="text-sm font-bold text-foreground">Business Information</p>
                {[["Business Name","Ardour Labs","text"],["Website URL","https://ardourlabs.io","url"],["Support Email","support@ardourlabs.io","email"],["Business Category","Software & SaaS","text"],["Country","India","text"]].map(([l,v,t]) => (
                  <div key={l as string}><label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">{l}</label><input defaultValue={v as string} type={t as string} className="w-full px-3.5 py-2.5 bg-muted/50 border border-border rounded-xl text-[13px] text-foreground focus:outline-none focus:border-foreground/60 transition-all"/></div>
                ))}
              </div>
              <Btn variant="primary">Save Changes</Btn>
            </div>
          )}
          {tab === "payout" && (
            <div className="max-w-md space-y-5">
              <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                <p className="text-sm font-bold text-foreground">Payout Bank Account</p>
                {[["Account Holder","Ardour Labs"],["Bank Name","HDFC Bank"],["Account Number","•••• •••• 4821"],["IFSC Code","HDFC0001234"]].map(([l,v]) => (
                  <div key={l as string}><label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">{l}</label><input defaultValue={v as string} className="w-full px-3.5 py-2.5 bg-muted/50 border border-border rounded-xl text-[13px] text-foreground focus:outline-none focus:border-foreground/60 transition-all"/></div>
                ))}
                <div><label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Payout Schedule</label>
                  <div className="flex gap-2">{["Daily","Weekly","Manual"].map(s => <button key={s} className={`flex-1 py-2 rounded-xl text-[13px] font-medium border transition-colors ${s==="Daily"?"bg-indigo-500 text-white border-indigo-500":"border-border text-muted-foreground hover:text-foreground"}`}>{s}</button>)}</div>
                </div>
              </div>
              <Btn variant="primary">Save Changes</Btn>
            </div>
          )}
          {tab === "notifications" && (
            <div className="max-w-md">
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                {NOTIFS.map((n,i) => (
                  <div key={i} className="flex items-center justify-between px-5 py-4 border-b border-border last:border-0">
                    <div><p className="text-[13px] font-medium text-foreground">{n.label}</p><p className="text-[11px] text-muted-foreground mt-0.5">{n.desc}</p></div>
                    <div className={`w-9 h-5 rounded-full flex items-center px-0.5 cursor-pointer flex-shrink-0 ml-4 transition-colors ${n.on?"bg-indigo-500":"bg-muted border border-border"}`}>
                      <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${n.on?"translate-x-4":"translate-x-0"}`}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === "verification" && (
            <div className="max-w-lg space-y-5">
              <div className="bg-amber-500/8 border border-amber-500/25 rounded-2xl p-5 flex items-start gap-3">
                <AlertTriangle size={18} className="text-amber-500 flex-shrink-0 mt-0.5"/>
                <div>
                  <p className="text-[14px] font-bold text-foreground">KYC Verification Pending</p>
                  <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed">Complete identity verification to unlock higher payment limits, instant settlements, and advanced features.</p>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden"><div className="h-full w-1/3 bg-amber-500 rounded-full"/></div>
                    <span className="text-[11px] text-muted-foreground">1 of 3 steps complete</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                {KYC_STEPS.map(s => (
                  <div key={s.step} className={`bg-card border rounded-2xl p-5 flex items-start gap-4 ${s.done?"border-emerald-500/20":"border-border"}`}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-[13px] font-bold ${s.done?"bg-emerald-500/10 text-emerald-500":"bg-muted text-muted-foreground"}`}>
                      {s.done ? <CheckCircle2 size={18}/> : s.step}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-[14px] font-bold text-foreground">{s.title}</p>
                        {s.done ? <span className="text-[11px] font-bold text-emerald-500">Verified</span> : <span className="text-[11px] font-bold text-amber-500">Required</span>}
                      </div>
                      <p className="text-[12px] text-muted-foreground mt-0.5">{s.desc}</p>
                      {!s.done && <div className="mt-3"><Btn variant="primary" size="sm">Upload Document</Btn></div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === "security" && (
            <div className="max-w-lg space-y-4">
              {SECURITY.map((s,i) => (
                <div key={i} className="bg-card border border-border rounded-2xl p-5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center flex-shrink-0"><Shield size={15} className="text-indigo-500"/></div>
                    <div><div className="flex items-center gap-2"><p className="text-[13px] font-bold text-foreground">{s.title}</p>{s.status&&<span className={`text-[11px] font-bold ${s.sc}`}>{s.status}</span>}</div><p className="text-[12px] text-muted-foreground mt-1">{s.desc}</p></div>
                  </div>
                  <Btn variant="secondary" size="sm">{s.action}</Btn>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// KYC TOAST (compact)
// ─────────────────────────────────────────────────────────────────────────────

function KYCToast({ onDismiss, onComplete }: { onDismiss: () => void; onComplete: () => void }) {
  const steps = [
    { label: "Business Registration",    done: true  },
    { label: "Director / Proprietor ID", done: false },
    { label: "Bank Account Verification",done: false },
  ];
  return (
    <div className="fixed bottom-44 right-6 z-50 hidden w-[320px] sm:block">
      <div className="bg-card rounded-2xl border border-amber-500/30 shadow-2xl overflow-hidden" style={{boxShadow:"0 16px 48px rgba(0,0,0,0.25), 0 0 0 1px rgba(245,158,11,0.12)"}}>
        <div className="h-0.5 bg-gradient-to-r from-amber-500 via-orange-400 to-amber-500"/>
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle size={14} className="text-amber-500 flex-shrink-0"/>
              <p className="text-[13px] font-bold text-foreground">KYC Verification Pending</p>
            </div>
            <button onClick={onDismiss} className="w-5 h-5 rounded-md bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"><X size={10}/></button>
          </div>
          <div className="space-y-1.5 mb-4">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2.5">
                {s.done
                  ? <CheckCircle2 size={14} className="text-emerald-500 flex-shrink-0"/>
                  : <Clock size={14} className="text-amber-500 flex-shrink-0"/>
                }
                <span className={`text-[12px] font-medium ${s.done ? "text-muted-foreground line-through" : "text-foreground"}`}>{s.label}</span>
                {!s.done && i === 1 && <span className="status-tag ml-auto border-amber-500/20 bg-amber-500/10 uppercase text-amber-500">Next</span>}
              </div>
            ))}
          </div>
          <button onClick={onComplete} className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-white text-[13px] font-bold rounded-xl transition-colors">
            Complete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// KYC ONBOARDING PAGE (full-screen overlay)
// ─────────────────────────────────────────────────────────────────────────────

function KYCOnboardingPage({ onClose }: { onClose: () => void }) {
  const [activeStep, setActiveStep] = useState(1); // 0-indexed; step 0 already done
  const [docType, setDocType] = useState("aadhaar");
  const [fileUploaded, setFileUploaded] = useState(false);
  const { isDark } = useTheme();

  const STEPS = [
    {
      num: 1,
      title: "Business Registration",
      subtitle: "Certificate of Incorporation / GST",
      done: true,
    },
    {
      num: 2,
      title: "Director / Proprietor ID",
      subtitle: "Government-issued identity proof",
      done: false,
    },
    {
      num: 3,
      title: "Bank Account Verification",
      subtitle: "Settlement bank account details",
      done: false,
    },
  ];

  const isLastStep = activeStep === STEPS.length - 1;

  const inputCls = "w-full px-3.5 py-2.5 bg-muted/50 border border-border rounded-xl text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/60 transition-all";

  return (
    <div className="fixed inset-0 z-[60] flex flex-col" style={{backgroundColor:"var(--background)"}}>
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-border flex-shrink-0 bg-background">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center"><ShieldCheck size={16} className="text-amber-500"/></div>
          <div>
            <h1 className="text-[17px] font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>KYC Verification</h1>
            <p className="text-[11px] text-muted-foreground">1 of 3 steps complete · Ardour Labs</p>
          </div>
        </div>
        <button onClick={onClose} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <X size={16}/>
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Step list */}
        <div className="w-72 border-r border-border flex-shrink-0 p-6 flex flex-col gap-1" style={{backgroundColor: isDark ? "var(--sidebar)" : "var(--background)"}}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-4">Verification Steps</p>
          {STEPS.map((s, i) => {
            const isActive = activeStep === i;
            const isDone = s.done || (i < activeStep);
            return (
              <button
                key={i}
                onClick={() => isDone || isActive ? setActiveStep(i) : undefined}
                className={`w-full flex items-start gap-3 p-3.5 rounded-2xl text-left transition-all ${isActive ? "bg-indigo-500/10 border border-indigo-500/20" : isDone ? "hover:bg-muted/50 cursor-pointer" : "cursor-default opacity-60"}`}
              >
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 text-[11px] font-bold mt-0.5 ${isDone ? "bg-emerald-500/15 text-emerald-500" : isActive ? "bg-indigo-500 text-white" : "bg-muted text-muted-foreground"}`}>
                  {isDone ? <CheckCircle2 size={14}/> : s.num}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-[13px] font-semibold leading-tight ${isActive ? "text-indigo-500" : isDone ? "text-muted-foreground" : "text-foreground"}`}>{s.title}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{s.subtitle}</p>
                  {isDone && <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-bold text-emerald-500"><CheckCircle2 size={10}/>Verified</span>}
                  {isActive && !isDone && <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-bold text-amber-500"><Clock size={10}/>Action required</span>}
                </div>
              </button>
            );
          })}

          <div className="mt-auto pt-6">
            <div className="bg-card border border-border rounded-2xl p-4">
              <p className="text-[11px] font-bold text-foreground mb-1.5">Why KYC matters</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">Completing KYC unlocks higher transaction limits, instant settlements, and advanced payout features.</p>
            </div>
          </div>
        </div>

        {/* Right: Step content */}
        <div className="flex-1 flex flex-col overflow-hidden bg-background">
          <div className="flex-1 overflow-y-auto px-10 py-8" style={{scrollbarWidth:"thin"}}>

            {/* Step 0: Already done — summary */}
            {activeStep === 0 && (
              <div className="max-w-lg space-y-5">
                <div>
                  <h2 className="text-[20px] font-bold text-foreground mb-1" style={{fontFamily:"'Geist',sans-serif"}}>Business Registration</h2>
                  <p className="text-[13px] text-muted-foreground">Your business registration documents have been verified.</p>
                </div>
                <div className="bg-emerald-500/8 border border-emerald-500/20 rounded-2xl p-5 flex items-start gap-3">
                  <CheckCircle2 size={20} className="text-emerald-500 flex-shrink-0 mt-0.5"/>
                  <div>
                    <p className="text-[14px] font-bold text-emerald-500">Verified Successfully</p>
                    <p className="text-[12px] text-muted-foreground mt-1">Certificate of Incorporation uploaded and approved on Jun 12, 2026.</p>
                  </div>
                </div>
                <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
                  {[["Document Type","Certificate of Incorporation"],["Business Name","Ardour Labs Pvt. Ltd."],["CIN","U72900MH2022PTC123456"],["Verified On","June 12, 2026"]].map(([l,v]) => (
                    <div key={l} className="flex items-center justify-between border-b border-border pb-2.5 last:border-0 last:pb-0">
                      <span className="text-[12px] text-muted-foreground">{l}</span>
                      <span className="text-[12px] font-semibold text-foreground">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1: Director ID */}
            {activeStep === 1 && (
              <div className="max-w-lg space-y-6">
                <div>
                  <h2 className="text-[20px] font-bold text-foreground mb-1" style={{fontFamily:"'Geist',sans-serif"}}>Director / Proprietor ID</h2>
                  <p className="text-[13px] text-muted-foreground">Provide a government-issued identity document of the primary business owner or director.</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Document Type</label>
                    <div className="flex gap-2">
                      {[["aadhaar","Aadhaar Card"],["pan","PAN Card"],["passport","Passport"]].map(([val,label]) => (
                        <button key={val} onClick={() => setDocType(val)} className={`flex-1 py-2.5 rounded-xl text-[12px] font-semibold border transition-colors ${docType===val?"bg-indigo-500 text-white border-indigo-500":"border-border text-muted-foreground hover:text-foreground hover:border-border/60"}`}>{label}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">{docType === "aadhaar" ? "Aadhaar Number" : docType === "pan" ? "PAN Number" : "Passport Number"}</label>
                    <input placeholder={docType === "aadhaar" ? "XXXX XXXX XXXX" : docType === "pan" ? "ABCDE1234F" : "A1234567"} className={inputCls} style={docType !== "passport" ? {fontFamily:"'Geist Mono',monospace",letterSpacing:"0.08em"} : {}}/>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Full Name (as on document)</label>
                    <input placeholder="Alex Kim" className={inputCls}/>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Date of Birth</label>
                    <input type="date" className={inputCls}/>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Upload Document</label>
                    <div
                      onClick={() => setFileUploaded(f => !f)}
                      className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-all ${fileUploaded ? "border-emerald-500/40 bg-emerald-500/5" : "border-border hover:border-indigo-500/40 hover:bg-muted/30"}`}
                    >
                      {fileUploaded
                        ? <><CheckCircle2 size={28} className="text-emerald-500"/><p className="text-[13px] font-semibold text-emerald-500">aadhaar_front.jpg uploaded</p><p className="text-[11px] text-muted-foreground">Click to replace</p></>
                        : <><Upload size={28} className="text-muted-foreground"/><p className="text-[13px] font-semibold text-foreground">Drop file here or click to upload</p><p className="text-[11px] text-muted-foreground">JPG, PNG or PDF · Max 5 MB</p></>
                      }
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Bank Account */}
            {activeStep === 2 && (
              <div className="max-w-lg space-y-6">
                <div>
                  <h2 className="text-[20px] font-bold text-foreground mb-1" style={{fontFamily:"'Geist',sans-serif"}}>Bank Account Verification</h2>
                  <p className="text-[13px] text-muted-foreground">Add your settlement bank account. We'll send a ₹1 penny deposit to verify ownership.</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Account Holder Name</label>
                    <input placeholder="Ardour Labs Pvt. Ltd." className={inputCls}/>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Account Number</label>
                      <input placeholder="0000 0000 0000" className={inputCls} style={{fontFamily:"'Geist Mono',monospace"}}/>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Confirm Account Number</label>
                      <input placeholder="0000 0000 0000" className={inputCls} style={{fontFamily:"'Geist Mono',monospace"}}/>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">IFSC Code</label>
                      <input placeholder="HDFC0001234" className={inputCls} style={{fontFamily:"'Geist Mono',monospace"}}/>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Bank Name</label>
                      <input placeholder="HDFC Bank" className={inputCls}/>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Account Type</label>
                    <div className="flex gap-2">
                      {["Current","Savings"].map(t => (
                        <button key={t} className={`flex-1 py-2.5 rounded-xl text-[12px] font-semibold border transition-colors ${t==="Current"?"bg-indigo-500 text-white border-indigo-500":"border-border text-muted-foreground hover:text-foreground"}`}>{t}</button>
                      ))}
                    </div>
                  </div>
                  <div className="bg-indigo-500/8 border border-indigo-500/20 rounded-xl p-4 flex items-start gap-2.5">
                    <AlertCircle size={14} className="text-indigo-500 flex-shrink-0 mt-0.5"/>
                    <p className="text-[12px] text-muted-foreground leading-relaxed">We'll initiate a ₹1 test deposit to confirm account ownership. This typically takes 1–2 business hours.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer CTA */}
          <div className="flex-shrink-0 border-t border-border px-10 py-5 flex items-center justify-between bg-background">
            <button
              onClick={() => setActiveStep(s => Math.max(0, s - 1))}
              disabled={activeStep === 0}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[13px] font-semibold text-muted-foreground border border-border hover:text-foreground hover:border-border/60 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight size={14} className="rotate-180"/>Back
            </button>
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                {STEPS.map((_, i) => (
                  <span key={i} className={`h-1.5 rounded-full transition-all ${i === activeStep ? "w-5 bg-indigo-500" : i < activeStep ? "w-1.5 bg-emerald-500" : "w-1.5 bg-muted"}`}/>
                ))}
              </div>
              <button
                onClick={() => {
                  if (isLastStep) { onClose(); } else { setActiveStep(s => s + 1); }
                }}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white text-[13px] font-bold rounded-xl transition-colors"
              >
                {isLastStep ? "Submit" : "Continue"}
                {!isLastStep && <ChevronRight size={14}/>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ASKDEX AI CHAT
// ─────────────────────────────────────────────────────────────────────────────

interface ChatMessage { role: "user" | "ai"; text: string; }

const SUGGESTED_PROMPTS = [
  "Today's transaction summary",
  "What's my available balance?",
  "Show failed payments",
  "Revenue this month",
  "Pending settlements",
  "Top customers",
  "Generate report",
  "Gateway performance",
];

function AskDex() {
  const [open, setOpen] = useState(false);
  const [booting, setBooting] = useState(false);
  const [ready, setReady] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { isDark } = useTheme();

  function openChat() {
    if (open) { setOpen(false); return; }
    setOpen(true);
    if (!ready) {
      setBooting(true);
      setTimeout(() => { setBooting(false); setReady(true); }, 1500);
    }
  }

  useEffect(() => {
    if (open && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, thinking]);

  function send(q: string) {
    if (!q.trim() || thinking) return;
    const userMsg = q.trim();
    setMessages(m => [...m, { role: "user", text: userMsg }]);
    setInput("");
    setThinking(true);
    setTimeout(() => {
      setMessages(m => [...m, { role: "ai", text: askDexAI(userMsg) }]);
      setThinking(false);
    }, 900 + Math.random() * 600);
  }

  return (
    <>
      <style>{`
        @keyframes dexSlideUp {
          from { opacity: 0; transform: translateY(18px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
        @keyframes dexOrb1 {
          0%,100% { transform: translate(0,0) scale(1); }
          50%     { transform: translate(18px,-22px) scale(1.12); }
        }
        @keyframes dexOrb2 {
          0%,100% { transform: translate(0,0) scale(1); }
          50%     { transform: translate(-16px,14px) scale(1.08); }
        }
        @keyframes dexOrb3 {
          0%,100% { transform: translate(0,0) scale(1); }
          50%     { transform: translate(10px,18px) scale(0.92); }
        }
        @keyframes dexSpin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes dexFadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes siriRing {
          0%   { transform: scale(1);   opacity: 0.7; }
          100% { transform: scale(2.2); opacity: 0;   }
        }
        @keyframes siriGlow {
          0%,100% { transform: rotate(0deg)   scale(1);    }
          50%     { transform: rotate(180deg) scale(1.05); }
        }
        @keyframes siriBlob {
          0%,100% { border-radius: 60% 40% 70% 30% / 50% 60% 40% 50%; }
          33%     { border-radius: 40% 60% 30% 70% / 60% 30% 70% 40%; }
          66%     { border-radius: 70% 30% 50% 50% / 40% 70% 30% 60%; }
        }
      `}</style>

      {/* Trigger button — Siri-style orb */}
      <button
        onClick={openChat}
        className="fixed z-40 hidden flex-col items-center gap-1.5 group sm:flex"
        style={{ bottom: 24, right: 24, background: "none", border: "none", padding: 0, outline: "none" }}
      >
        {/* Orb */}
        <div className="relative flex items-center justify-center" style={{ width: 64, height: 64 }}>
          <div
            className="w-[60px] h-[60px] relative overflow-hidden transition-transform group-hover:scale-105 group-active:scale-95"
            style={{
              borderRadius: "50%",
              boxShadow: "0 8px 32px rgba(30,0,60,0.55), 0 2px 8px rgba(0,0,0,0.3)",
            }}
          >
            {/* Deep dark base */}
            <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 110%, #0f0a1e, #1a0533 60%, #0d0d1a)" }}/>
            {/* Slow-rotating conic aurora */}
            <div className="absolute inset-0" style={{
              background: "conic-gradient(from 0deg at 50% 60%, #4f1b8a, #6366F1, #8B5CF6, #c026d3, #06b6d4, #6366F1, #4f1b8a)",
              opacity: 0.55,
              animation: "siriGlow 6s linear infinite",
              filter: "blur(4px)",
            }}/>
            {/* Bright inner core orb */}
            <div className="absolute" style={{
              inset: "14px",
              borderRadius: "50%",
              background: "radial-gradient(circle at 38% 32%, rgba(180,130,255,0.9), rgba(99,102,241,0.6) 50%, transparent 80%)",
              animation: "siriBlob 7s ease-in-out infinite",
              filter: "blur(2px)",
            }}/>
            {/* Top sheen */}
            <div className="absolute inset-0 rounded-full" style={{
              background: "radial-gradient(ellipse at 45% 20%, rgba(255,255,255,0.18) 0%, transparent 60%)",
            }}/>
          </div>
        </div>

        {/* Label pill */}
        <span
          className="text-[11px] font-bold text-gray-700 px-3 py-1 rounded-full"
          style={{
            fontFamily: "'Geist',sans-serif",
            background: "rgba(255,255,255,0.92)",
            boxShadow: "0 2px 8px rgba(0,0,0,0.10)",
            letterSpacing: "0.03em",
            backdropFilter: "blur(6px)",
          }}
        >
          Ask Dexo
        </span>
      </button>

      {open && (
        <>
          {/* Soft backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)}/>

          {/* Bottom-center panel */}
          <div
            className="fixed z-50 flex flex-col rounded-2xl border border-border overflow-hidden"
            style={{
              bottom: "24px",
              right: "24px",
              width: "440px",
              maxHeight: "540px",
              backgroundColor: "var(--card)",
              boxShadow: "0 24px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(99,102,241,0.12)",
              animation: "dexSlideUp 0.28s cubic-bezier(0.34,1.4,0.64,1) forwards",
            }}
          >
            {/* Animated background orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{zIndex:0}}>
              <div style={{
                position:"absolute", width:220, height:220, borderRadius:"50%",
                top:-60, right:-40,
                background: isDark
                  ? "radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)"
                  : "radial-gradient(circle, rgba(99,102,241,0.10) 0%, transparent 70%)",
                animation:"dexOrb1 8s ease-in-out infinite",
              }}/>
              <div style={{
                position:"absolute", width:180, height:180, borderRadius:"50%",
                bottom:-40, left:-30,
                background: isDark
                  ? "radial-gradient(circle, rgba(139,92,246,0.16) 0%, transparent 70%)"
                  : "radial-gradient(circle, rgba(139,92,246,0.09) 0%, transparent 70%)",
                animation:"dexOrb2 10s ease-in-out infinite",
              }}/>
              <div style={{
                position:"absolute", width:130, height:130, borderRadius:"50%",
                top:"40%", left:"50%",
                background: isDark
                  ? "radial-gradient(circle, rgba(168,85,247,0.10) 0%, transparent 70%)"
                  : "radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 70%)",
                animation:"dexOrb3 12s ease-in-out infinite",
              }}/>
            </div>

            {/* Header */}
            <div className="relative flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0" style={{zIndex:1}}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 relative overflow-hidden flex-shrink-0" style={{ borderRadius:"50%", boxShadow:"0 4px 12px rgba(30,0,60,0.5)" }}>
                  <div className="absolute inset-0" style={{ background:"radial-gradient(circle at 50% 110%, #0f0a1e, #1a0533 60%, #0d0d1a)" }}/>
                  <div className="absolute inset-0" style={{ background:"conic-gradient(from 0deg at 50% 60%, #4f1b8a, #6366F1, #8B5CF6, #c026d3, #06b6d4, #6366F1, #4f1b8a)", opacity:0.6, animation:"siriGlow 6s linear infinite", filter:"blur(2px)" }}/>
                  <div className="absolute" style={{ inset:5, borderRadius:"50%", background:"radial-gradient(circle at 38% 32%, rgba(180,130,255,0.9), rgba(99,102,241,0.6) 50%, transparent 80%)", animation:"siriBlob 7s ease-in-out infinite", filter:"blur(1px)" }}/>
                  <div className="absolute inset-0 rounded-full" style={{ background:"radial-gradient(ellipse at 45% 20%, rgba(255,255,255,0.18) 0%, transparent 60%)" }}/>
                </div>
                <div>
                  <p className="text-[14px] font-bold text-foreground leading-none" style={{fontFamily:"'Geist',sans-serif"}}>DexAI</p>
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"/>
                    Payment Intelligence
                  </p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors" style={{zIndex:1}}><X size={13}/></button>
            </div>

            {/* Body */}
            <div className="relative flex-1 overflow-y-auto" style={{zIndex:1, scrollbarWidth:"thin", minHeight:0}}>
              {booting ? (
                /* Loading state */
                <div className="flex flex-col items-center justify-center py-14 gap-5" style={{animation:"dexFadeIn 0.3s ease forwards"}}>
                  <div className="relative w-16 h-16">
                    {/* Spinning ring around orb */}
                    <svg className="absolute inset-0" width="64" height="64" viewBox="0 0 64 64" fill="none" style={{animation:"dexSpin 1.4s linear infinite"}}>
                      <circle cx="32" cy="32" r="28" stroke="url(#dexLoadGrad)" strokeWidth="2" strokeLinecap="round" strokeDasharray="88 88"/>
                      <defs>
                        <linearGradient id="dexLoadGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#8B5CF6"/>
                          <stop offset="1" stopColor="#6366F1" stopOpacity="0"/>
                        </linearGradient>
                      </defs>
                    </svg>
                    {/* Mini orb — same as button */}
                    <div className="absolute inset-[6px] overflow-hidden" style={{ borderRadius:"50%", boxShadow:"0 4px 16px rgba(30,0,60,0.6)" }}>
                      <div className="absolute inset-0" style={{ background:"radial-gradient(circle at 50% 110%, #0f0a1e, #1a0533 60%, #0d0d1a)" }}/>
                      <div className="absolute inset-0" style={{ background:"conic-gradient(from 0deg at 50% 60%, #4f1b8a, #6366F1, #8B5CF6, #c026d3, #06b6d4, #6366F1, #4f1b8a)", opacity:0.6, animation:"siriGlow 6s linear infinite", filter:"blur(3px)" }}/>
                      <div className="absolute" style={{ inset:7, borderRadius:"50%", background:"radial-gradient(circle at 38% 32%, rgba(180,130,255,0.9), rgba(99,102,241,0.6) 50%, transparent 80%)", animation:"siriBlob 7s ease-in-out infinite", filter:"blur(1.5px)" }}/>
                      <div className="absolute inset-0 rounded-full" style={{ background:"radial-gradient(ellipse at 45% 20%, rgba(255,255,255,0.18) 0%, transparent 60%)" }}/>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-[13px] font-semibold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>Connecting to DexAI</p>
                    <p className="text-[11px] text-muted-foreground mt-1 flex items-center justify-center gap-1">
                      Loading payment data
                      {[0,1,2].map(i => (
                        <span key={i} className="w-1 h-1 rounded-full bg-indigo-500/60 animate-bounce inline-block" style={{animationDelay:`${i*200}ms`}}/>
                      ))}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 space-y-3" style={{animation:"dexFadeIn 0.35s ease forwards"}}>
                  {messages.length === 0 && (
                    <div className="space-y-4">
                      <div className="text-center pt-2 pb-1">
                        <p className="text-[14px] font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>Hi, I'm DexAI!</p>
                        <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">Ask me anything about payments, balance, reports, or transactions.</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Suggested</p>
                        <div className="flex flex-wrap gap-1.5">
                          {SUGGESTED_PROMPTS.map(p => (
                            <button
                              key={p}
                              onClick={() => send(p)}
                              className={`text-[11px] px-2.5 py-1.5 rounded-xl border transition-colors ${isDark ? "bg-muted/50 border-border hover:border-indigo-500/40 hover:text-indigo-400" : "bg-muted border-border hover:border-indigo-500/40 hover:text-indigo-500"} text-muted-foreground`}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                      {msg.role === "ai" && (
                        <div className="w-6 h-6 rounded-lg mr-2 flex-shrink-0 flex items-center justify-center mt-0.5" style={{background:"linear-gradient(135deg,#6366F1,#8B5CF6)"}}>
                          <Bot size={11} className="text-white"/>
                        </div>
                      )}
                      <div className={`max-w-[84%] px-3.5 py-2.5 rounded-2xl text-[12.5px] leading-relaxed whitespace-pre-line ${msg.role === "user" ? "bg-indigo-500 text-white rounded-br-sm" : "bg-muted text-foreground rounded-bl-sm border border-border"}`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}

                  {thinking && (
                    <div className="flex justify-start">
                      <div className="w-6 h-6 rounded-lg mr-2 flex-shrink-0 flex items-center justify-center" style={{background:"linear-gradient(135deg,#6366F1,#8B5CF6)"}}>
                        <Bot size={11} className="text-white"/>
                      </div>
                      <div className="px-3.5 py-2.5 bg-muted rounded-2xl rounded-bl-sm border border-border">
                        <div className="flex gap-1.5 items-center">
                          {[0,1,2].map(i => (
                            <span key={i} className="w-1.5 h-1.5 rounded-full bg-indigo-500/60 animate-bounce" style={{animationDelay:`${i*150}ms`}}/>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {messages.length > 0 && !thinking && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {["Balance update","Failed payments","Generate report"].map(p => (
                        <button key={p} onClick={() => send(p)} className="text-[11px] px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 hover:bg-indigo-500/20 transition-colors">{p}</button>
                      ))}
                    </div>
                  )}

                  <div ref={bottomRef}/>
                </div>
              )}
            </div>

            {/* Input footer */}
            {!booting && (
              <div className="relative border-t border-border px-3.5 py-3 flex-shrink-0" style={{zIndex:1}}>
                <div className="flex items-center gap-2">
                  <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                    placeholder="Ask about payments, balance, reports…"
                    className="flex-1 px-3.5 py-2 bg-muted border border-border rounded-xl text-[12.5px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/60 transition-all"
                  />
                  <button
                    onClick={() => send(input)}
                    disabled={!input.trim() || thinking}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 flex-shrink-0"
                    style={{background:"linear-gradient(135deg,#6366F1,#8B5CF6)"}}
                  >
                    <Send size={13}/>
                  </button>
                </div>
                <p className="text-[9.5px] text-muted-foreground mt-1.5 text-center opacity-60">Powered by Treflo Pay · Live payment data</p>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SIDEBAR
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// RIGHT PANELS: NOTIFICATIONS + HELP
// ─────────────────────────────────────────────────────────────────────────────

const NOTIFICATIONS = [
  { id:1, type:"payment",  title:"Payment received",        body:"Aditya Mehta sent ₹1,42,000 via Net Banking",         time:"2 min ago",   read:false, icon:ArrowDownCircle, color:"text-emerald-500", bg:"bg-emerald-500/10" },
  { id:2, type:"alert",    title:"Settlement credited",     body:"₹48,23,450 settled to HDFC •••• 4821",                time:"1 hr ago",    read:false, icon:CheckCircle2,    color:"text-indigo-500",  bg:"bg-indigo-500/10"  },
  { id:3, type:"warning",  title:"KYC action required",     body:"Director ID verification is pending — complete now",   time:"3 hrs ago",   read:false, icon:AlertTriangle,   color:"text-amber-500",   bg:"bg-amber-500/10"   },
  { id:4, type:"payment",  title:"Payout processed",        body:"Bulk payout BLK240708001 completed — 23 recipients",  time:"5 hrs ago",   read:true,  icon:ArrowDownCircle, color:"text-violet-500",  bg:"bg-violet-500/10"  },
  { id:5, type:"info",     title:"API key expiring soon",   body:"pk_live_4Xm2nQ7v expires in 3 days — rotate it now",  time:"Yesterday",   read:true,  icon:Key,             color:"text-rose-500",    bg:"bg-rose-500/10"    },
  { id:6, type:"payment",  title:"Refund issued",           body:"₹2,100 refunded to Meera Iyer (TXN001241)",           time:"Yesterday",   read:true,  icon:RotateCcw,       color:"text-indigo-500",  bg:"bg-indigo-500/10"  },
  { id:7, type:"info",     title:"New webhook delivery",    body:"payment.succeeded fired to api.ardourlabs.io",        time:"2 days ago",  read:true,  icon:Webhook,         color:"text-teal-500",    bg:"bg-teal-500/10"    },
];

function NotificationPanel({ onClose }: { onClose: () => void }) {
  const { isDark } = useTheme();
  const [notes, setNotes] = useState(NOTIFICATIONS);
  const unread = notes.filter(n => !n.read).length;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-[2px]" onClick={onClose}/>
      <div
        className="fixed top-0 right-0 bottom-0 z-50 flex flex-col border-l border-border"
        style={{ width:400, backgroundColor:"var(--card)", boxShadow:"-20px 0 60px rgba(0,0,0,0.15)", animation:"dexSlideUp 0.22s ease forwards" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <div>
            <p className="text-[15px] font-bold text-foreground" style={{fontFamily:"'Geist',sans-serif"}}>Notifications</p>
            {unread > 0 && <p className="text-[11px] text-muted-foreground mt-0.5">{unread} unread</p>}
          </div>
          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button onClick={() => setNotes(n => n.map(x => ({...x, read:true})))} className="text-[11px] text-indigo-500 hover:text-indigo-400 font-semibold transition-colors">
                Mark all read
              </button>
            )}
            <button onClick={onClose} className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"><X size={14}/></button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto" style={{scrollbarWidth:"thin"}}>
          {notes.map(n => {
            const Icon = n.icon;
            return (
              <button
                key={n.id}
                onClick={() => setNotes(ns => ns.map(x => x.id === n.id ? {...x, read:true} : x))}
                className={`w-full flex items-start gap-3.5 px-5 py-4 text-left border-b border-border transition-colors ${n.read ? "" : isDark ? "bg-indigo-500/[0.06]" : "bg-indigo-50/60"} ${isDark?"hover:bg-white/[0.03]":"hover:bg-black/[0.02]"}`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${n.bg}`}>
                  <Icon size={15} className={n.color}/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-[13px] font-semibold leading-snug ${n.read ? "text-foreground/70" : "text-foreground"}`}>{n.title}</p>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0 mt-1"/>}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{n.body}</p>
                  <p className="text-[10px] text-muted-foreground mt-1.5">{n.time}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="px-5 py-3.5 border-t border-border flex-shrink-0">
          <button className="w-full text-center text-[12px] font-semibold text-indigo-500 hover:text-indigo-400 transition-colors">View all notifications</button>
        </div>
      </div>
    </>
  );
}

const FAQ = [
  { q:"How do I add money to my wallet?",           a:"Go to Wallet → click 'Add Money' → choose your bank and transfer method (NEFT/IMPS/RTGS). Funds reflect within 2–4 hours for NEFT and instantly for IMPS." },
  { q:"How do I create a bulk payout?",             a:"Navigate to Bulk Payout → click '+ New Batch' → upload a CSV with recipient details → review and confirm. Payouts are processed within 30 minutes." },
  { q:"What are virtual accounts?",                 a:"Virtual accounts are unique bank account numbers assigned to your business for collecting payments. Each account can have separate reporting and reconciliation." },
  { q:"How do I rotate my API keys?",               a:"Go to Developer → API Keys → click 'Create New Key' → then revoke the old one. Always update your integration before revoking the existing key." },
  { q:"When do settlements happen?",                a:"Settlements are processed daily at 11 PM IST. Funds reach your bank account within T+1 business days for most methods." },
  { q:"How do I set up webhooks?",                  a:"Go to Developer → Webhooks & IP Whitelist → click 'Add Endpoint' → enter your HTTPS URL and select the events you want to receive." },
];

const HELP_CATEGORIES = [
  { id:"getting-started", label:"Getting Started",       Icon: Star           },
  { id:"payments",        label:"Payments & Collections", Icon: CreditCard     },
  { id:"payouts",         label:"Payouts & Settlements",  Icon: ArrowDownCircle},
  { id:"wallet",          label:"Wallet & Balance",       Icon: Wallet         },
  { id:"api",             label:"API & Integrations",     Icon: Code2          },
  { id:"kyc",             label:"Account & KYC",          Icon: ShieldCheck    },
  { id:"billing",         label:"Billing & Plans",        Icon: IndianRupee    },
];

const HELP_CONTENT: Record<string, { articles: { title: string; body: string }[]; faq: { q: string; a: string }[] }> = {
  "getting-started": {
    articles: [
      { title:"Quick setup guide", body:"Complete your account setup in 3 steps: finish KYC verification, add your bank account for settlements, and generate your first API key. Most businesses are live within 24 hours of KYC approval." },
      { title:"Understanding your dashboard", body:"The dashboard gives you a real-time view of your payment health. Key Metrics shows today's collection and available balance. The charts track 30-day trends, and the transaction table shows the last 5 pay-ins and pay-outs." },
      { title:"Inviting your team", body:"Go to Admin → Team to invite colleagues. Assign roles: Owner (full access), Admin (all except billing), Manager (view + create payouts), Viewer (read-only). Invites are sent by email and expire in 48 hours." },
    ],
    faq: [
      { q:"How long does KYC take?", a:"KYC is typically approved within 1–2 business days after all documents are submitted. You'll receive an email notification once approved." },
      { q:"Can I use Treflo Pay without completing KYC?", a:"You can explore the dashboard in sandbox mode, but live payments require full KYC verification as per RBI guidelines." },
    ],
  },
  "payments": {
    articles: [
      { title:"Accepting UPI payments", body:"Treflo Pay supports UPI collect, UPI QR, and UPI intent flows. UPI payments settle T+1. Success rates average 98.8% — one of the highest in the industry. Enable UPI autopay for recurring subscriptions." },
      { title:"Card payment processing", body:"Accept Visa, Mastercard, RuPay, and Amex. 3D Secure is enabled by default. For international cards, ensure your account is enabled for cross-border payments (requires additional KYC)." },
      { title:"Payment links & QR codes", body:"Create shareable payment links from Commerce → Payment Links. Set an amount, expiry, and max uses. QR codes can be downloaded and printed for in-store use." },
    ],
    faq: [
      { q:"What is the payment success rate?", a:"Treflo Pay's average success rate is 98.8%, compared to the industry average of 96.5%. Razorpay gateway leads at 98.9%." },
      { q:"Why did a payment fail?", a:"Common reasons: insufficient balance (41%), network timeout (28%), bank server error (19%). Enable retry logic for timeouts in your integration settings." },
    ],
  },
  "payouts": {
    articles: [
      { title:"Single payouts", body:"Send money to any bank account, UPI ID, or wallet from the Payouts page. IMPS is instant (24×7), NEFT processes in 30 minutes during banking hours, RTGS is for amounts above ₹2 lakh." },
      { title:"Bulk payouts", body:"Upload a CSV with recipient name, account number, IFSC, amount, and reference. Maximum 1,000 recipients per batch. Bulk payouts are processed within 30 minutes of confirmation." },
      { title:"Settlement schedule", body:"Settlements run daily at 11 PM IST. Funds hit your registered bank account by T+1 business days. You can view the settlement breakdown under Finance → Settlements." },
    ],
    faq: [
      { q:"What are the payout limits?", a:"Default limit: ₹10 lakh/day per API key. For higher limits, contact your account manager. RTGS requires a minimum of ₹2 lakh." },
      { q:"Can I cancel a payout?", a:"Payouts can be cancelled only if status is 'pending'. Once processing begins, cancellation is not possible. Contact support immediately if needed." },
    ],
  },
  "wallet": {
    articles: [
      { title:"Loading your wallet", body:"Transfer funds from any bank account using NEFT, IMPS, or RTGS to your Treflo Pay virtual account. IMPS credits are instant; NEFT takes 30 min–2 hours depending on your bank." },
      { title:"Daily limits", body:"Default daily wallet usage limit is ₹10 lakh. This covers both payouts and settlement transfers. Limits reset at midnight IST. Contact support to increase your limit." },
      { title:"Wallet security", body:"All wallet transactions require 2FA for amounts above ₹1 lakh. Suspicious activity triggers an automatic freeze and notifies the account owner via email and SMS." },
    ],
    faq: [
      { q:"How do I increase my daily limit?", a:"Email support@treflopay.in with your business justification and expected transaction volume. Increases are processed within 2 business days." },
      { q:"What happens to unused wallet balance?", a:"Unused balance carries forward indefinitely. There are no expiry or maintenance fees. You can withdraw to your bank account at any time." },
    ],
  },
  "api": {
    articles: [
      { title:"API authentication", body:"All API requests require a Bearer token in the Authorization header. Use your live key (pk_live_*) for production and test key (pk_test_*) for development. Never expose keys client-side." },
      { title:"Webhooks setup", body:"Register webhook endpoints under Developer → Webhooks. Treflo Pay sends signed POST requests for events like payment.succeeded, payout.created, settlement.processed. Verify the X-TrefloPay-Signature header." },
      { title:"API rate limits", body:"Default rate limit: 1,000 requests/minute per API key. Bulk endpoints (payouts, reports) are limited to 100 requests/minute. Exceeding limits returns HTTP 429 with a Retry-After header." },
    ],
    faq: [
      { q:"How do I test without using real money?", a:"Use test mode API keys (pk_test_*). Test transactions don't move real funds. Use card number 4111 1111 1111 1111 for successful test payments." },
      { q:"My webhook isn't receiving events — why?", a:"Check that your endpoint returns HTTP 200 within 5 seconds. Treflo Pay retries failed deliveries up to 5 times with exponential backoff. Check your server logs for 4xx/5xx responses." },
    ],
  },
  "kyc": {
    articles: [
      { title:"KYC document requirements", body:"Required: Certificate of Incorporation (or GST certificate for proprietors), PAN card, Director/Proprietor Aadhaar or passport, and a cancelled cheque or bank statement for the settlement account." },
      { title:"Re-submission process", body:"If a document is rejected, you'll receive an email with the specific reason. Re-upload the corrected document from Dashboard → KYC Verification. Re-reviews are completed within 24 hours." },
      { title:"Changing your bank account", body:"To update your settlement bank account, submit a new cancelled cheque and a signed bank change request letter on company letterhead. Changes take 3–5 business days to verify." },
    ],
    faq: [
      { q:"Is my data secure?", a:"Yes. Treflo Pay is SOC 2 Type II certified and PCI DSS Level 1 compliant. All documents are encrypted at rest (AES-256) and in transit (TLS 1.3). Documents are never shared with third parties." },
      { q:"What if my business type isn't listed?", a:"Contact support@treflopay.in with your business registration type. We support all RBI-recognized entities including LLPs, partnerships, trusts, and NGOs." },
    ],
  },
  "billing": {
    articles: [
      { title:"Understanding your plan", body:"Your subscription includes a monthly transaction limit, team seats, and feature access. Usage resets on your billing date each month. Overages are billed at ₹0.50 per additional transaction." },
      { title:"Upgrading or downgrading", body:"Upgrade takes effect immediately with prorated billing. Downgrading takes effect at the start of your next billing cycle. You won't lose data when downgrading." },
      { title:"Transaction fees", body:"Treflo Pay charges 1.9% + ₹2 per successful payment for most methods. UPI is 0.9%. International cards are 3.5% + ₹15. Bulk payouts are ₹5 per recipient. Volume discounts available." },
    ],
    faq: [
      { q:"How do I get a tax invoice?", a:"Invoices are auto-generated on your billing date and available under Settings → Billing. They include your GSTIN and comply with Indian e-invoicing requirements." },
      { q:"Can I get a refund if I cancel?", a:"Subscriptions are non-refundable for the current month. You'll retain access until the billing period ends. Annual plan cancellations may receive a prorated refund — contact support." },
    ],
  },
  "contact": {
    articles: [],
    faq: [],
  },
};

function HelpSupportPage() {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<"help" | "contact">("help");
  const [activeCategory, setActiveCategory] = useState("getting-started");
  const [openFaq, setOpenFaq] = useState<number|null>(null);
  const [issueType, setIssueType] = useState("");
  const [priority, setPriority] = useState("normal");
  const [subject, setSubject] = useState("");
  const [msg, setMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const content = HELP_CONTENT[activeCategory];
  const activeCategoryMeta = HELP_CATEGORIES.find(category => category.id === activeCategory)!;
  const inputCls = "w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/60";
  const fieldLabelCls = "mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground";

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <div className="flex flex-shrink-0 items-start justify-between border-b border-border bg-background px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[20px] font-semibold text-foreground">Help & Support</h1>
            <span className="status-tag border-emerald-500/20 bg-emerald-500/10 text-emerald-500">
              <span className="h-1.5 w-1.5 rounded-full bg-current"/>
              All systems operational
            </span>
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">Find product guidance or contact the Treflo Pay support team.</p>
        </div>
      </div>

      <div className="flex flex-shrink-0 gap-1 overflow-x-auto border-b border-border bg-background px-4 sm:px-6 lg:px-8" role="tablist">
        {[
          { id:"help" as const, label:"Help & support" },
          { id:"contact" as const, label:"Contact support" },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-11 whitespace-nowrap border-b-2 px-3 py-2.5 text-[13px] font-semibold transition-colors ${activeTab === tab.id ? "border-indigo-500 text-indigo-500" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "help" ? (
        <main className="min-h-0 flex-1 overflow-y-auto" style={{ scrollbarWidth:"thin" }}>
          <div className="grid max-w-[1120px] gap-5 px-4 py-5 sm:px-6 sm:py-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-6 lg:px-8">
          <aside className="space-y-4">
            <div>
              <h2 className="text-[15px] font-semibold text-foreground">Help categories</h2>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">Browse guidance by product area.</p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {HELP_CATEGORIES.map(({ id, label, Icon }) => {
                const selected = activeCategory === id;
                const categoryContent = HELP_CONTENT[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => { setActiveCategory(id); setOpenFaq(null); }}
                    className={`group flex min-h-11 w-full items-center gap-3 border-t border-border px-4 py-3 text-left text-[12px] font-normal first:border-t-0 transition-colors ${selected ? "bg-indigo-500/10 text-indigo-500" : `${isDark ? "hover:bg-white/[0.025]" : "hover:bg-black/[0.02]"} text-foreground`}`}
                  >
                    <Icon size={14} className={selected ? "text-indigo-500" : "text-muted-foreground"}/>
                    <span className="min-w-0 flex-1 truncate">{label}</span>
                    <span className={`text-[10px] ${selected ? "text-indigo-500" : "text-muted-foreground"}`}>{categoryContent.articles.length + categoryContent.faq.length}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl border border-border bg-muted/25 p-4">
              <p className="text-[11px] font-medium text-foreground">Need a specialist?</p>
              <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">Create a request with transaction IDs and supporting files for a faster response.</p>
              <button type="button" onClick={() => setActiveTab("contact")} className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-500 hover:text-indigo-400">
                Contact support <ChevronRight size={12}/>
              </button>
            </div>
          </aside>

          <section className="min-w-0">
            <div>
              <div className="border-b border-border pb-5">
                    <h2 className="text-[19px] font-semibold text-foreground">{activeCategoryMeta.label}</h2>
                    <p className="mt-1 text-[12px] text-muted-foreground">{content.articles.length} guides and {content.faq.length} frequently asked questions</p>
              </div>

                <div className="grid gap-8 py-7">
                  {content.articles.length > 0 && (
                    <section>
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-[13px] font-semibold text-foreground">Guides</h3>
                        <span className="text-[10px] text-muted-foreground">{content.articles.length} articles</span>
                      </div>
                      <div className="overflow-hidden rounded-2xl border border-border bg-card">
                        {content.articles.map((article, index) => (
                          <article key={article.title} className={`flex gap-3 px-5 py-4 ${index ? "border-t border-border" : ""}`}>
                            <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                              <FileText size={13}/>
                            </div>
                            <div>
                              <h4 className="text-[13px] font-medium text-foreground">{article.title}</h4>
                              <p className="mt-1.5 max-w-3xl text-[12px] leading-5 text-muted-foreground">{article.body}</p>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  )}

                  {content.faq.length > 0 && (
                    <section>
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-[13px] font-semibold text-foreground">Frequently asked questions</h3>
                        <span className="text-[10px] text-muted-foreground">{content.faq.length} questions</span>
                      </div>
                      <div className="overflow-hidden rounded-2xl border border-border bg-card">
                        {content.faq.map((item, index) => (
                          <div key={item.q} className={index ? "border-t border-border" : ""}>
                            <button
                              type="button"
                              onClick={() => setOpenFaq(openFaq === index ? null : index)}
                              className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors ${isDark ? "hover:bg-white/[0.025]" : "hover:bg-black/[0.02]"}`}
                            >
                              <span className="text-[12px] font-medium text-foreground">{item.q}</span>
                              <ChevronDown size={14} className={`flex-shrink-0 text-muted-foreground transition-transform ${openFaq === index ? "rotate-180" : ""}`}/>
                            </button>
                            {openFaq === index && <p className="border-t border-border bg-muted/20 px-5 py-4 text-[12px] leading-5 text-muted-foreground">{item.a}</p>}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
            </div>
          </section>
          </div>
        </main>
      ) : (
        <main className="min-h-0 flex-1 overflow-y-auto" style={{ scrollbarWidth:"thin" }}>
          <div className="grid max-w-[1120px] gap-5 px-4 py-5 sm:px-6 sm:py-7 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-6 lg:px-8">
            <aside className="space-y-4">
              <div>
                <h2 className="text-[19px] font-semibold text-foreground">Contact support</h2>
                <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">Share the issue, affected product, and relevant references. We’ll route your request to the right specialist.</p>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border bg-card">
                {[
                  { label:"Email support", value:"support@treflopay.in", meta:"Within 24 hours", Icon:Mail },
                  { label:"Live chat", value:"Available now", meta:"Usually under 5 minutes", Icon:MessageSquare },
                  { label:"Phone support", value:"+91 1800-DEX-0PAY", meta:"Mon–Sat, 9 AM–6 PM", Icon:Phone },
                ].map((channel, index) => (
                  <div key={channel.label} className={`flex gap-3 px-4 py-4 ${index ? "border-t border-border" : ""}`}>
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500"><channel.Icon size={14}/></div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">{channel.label}</p>
                      <p className="mt-0.5 text-[12px] font-medium text-foreground">{channel.value}</p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">{channel.meta}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-border bg-muted/25 p-4">
                <p className="text-[11px] font-medium text-foreground">Before submitting</p>
                <ul className="mt-2.5 space-y-2 text-[10px] leading-4 text-muted-foreground">
                  <li>Include payment, payout, or settlement IDs.</li>
                  <li>Add the exact error and timestamp.</li>
                  <li>Attach screenshots without sensitive credentials.</li>
                </ul>
              </div>
            </aside>

            <section className="min-w-0">
              {submitted ? (
                <div className="rounded-2xl border border-border bg-card px-8 py-16 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500"><CheckCircle2 size={22}/></div>
                  <h2 className="mt-4 text-[18px] font-semibold text-foreground">Support request submitted</h2>
                  <p className="mt-2 text-[12px] text-muted-foreground">Ticket <span className="font-medium text-foreground">TKT-84317</span> has been sent to our {issueType || "support"} team.</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">Expected first response: {priority === "urgent" ? "within 2 hours" : priority === "high" ? "within 6 hours" : "within 24 hours"}.</p>
                  <button type="button" onClick={() => { setSubmitted(false); setSubject(""); setMsg(""); }} className="mt-6 h-9 rounded-xl border border-border bg-card px-4 text-[12px] font-medium text-foreground hover:bg-muted">Create another request</button>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                  <div className="border-b border-border px-5 py-4">
                    <h3 className="text-[14px] font-semibold text-foreground">Create a support request</h3>
                    <p className="mt-1 text-[11px] text-muted-foreground">Fields marked with an asterisk are required.</p>
                  </div>
                  <div className="space-y-4 p-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={fieldLabelCls}>Issue type *</label>
                        <select value={issueType} onChange={event => setIssueType(event.target.value)} className={`${inputCls} appearance-none`}>
                          <option value="">Select a category</option>
                          {["Payment issue","Settlement delay","API / Integration","Account & KYC","Billing & Subscription","Payout failure","Other"].map(option => <option key={option}>{option}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className={fieldLabelCls}>Priority</label>
                        <select value={priority} onChange={event => setPriority(event.target.value)} className={`${inputCls} appearance-none`}>
                          <option value="normal">Normal · within 24 hours</option>
                          <option value="high">High · within 6 hours</option>
                          <option value="urgent">Urgent · within 2 hours</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className={fieldLabelCls}>Subject *</label>
                      <input value={subject} onChange={event => setSubject(event.target.value)} placeholder="Briefly describe the issue" className={inputCls}/>
                    </div>
                    <div>
                      <label className={fieldLabelCls}>Description *</label>
                      <textarea value={msg} onChange={event => setMsg(event.target.value)} maxLength={2000} rows={6} placeholder="Include what happened, when it happened, and any relevant transaction or request IDs." className={`${inputCls} resize-none`}/>
                      <p className="mt-1.5 text-right text-[10px] text-muted-foreground">{msg.length}/2,000</p>
                    </div>
                    <div>
                      <label className={fieldLabelCls}>Attachments <span className="font-normal normal-case">(optional)</span></label>
                      <button type="button" className={`flex w-full items-center justify-center gap-3 rounded-xl border border-dashed border-input px-4 py-5 text-left transition-colors ${isDark ? "hover:bg-white/[0.02]" : "hover:bg-black/[0.015]"}`}>
                        <Upload size={16} className="text-muted-foreground"/>
                        <span><span className="block text-[11px] font-medium text-foreground">Choose files to attach</span><span className="mt-0.5 block text-[10px] text-muted-foreground">PNG, JPG, PDF or TXT · 10 MB maximum per file</span></span>
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-border bg-muted/15 px-5 py-4">
                    <p className="text-[10px] text-muted-foreground">Do not include passwords, OTPs, API secrets, or full card numbers.</p>
                    <button
                      type="button"
                      onClick={() => { if (issueType && subject.trim() && msg.trim()) setSubmitted(true); }}
                      disabled={!issueType || !subject.trim() || !msg.trim()}
                      className="h-9 flex-shrink-0 rounded-xl bg-indigo-500 px-4 text-[12px] font-medium text-white transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Submit request
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </main>
      )}
    </div>
  );
}

const TREFLO_ACCOUNTS = [
  { id:"saad", name:"Saad Rahman", email:"rahmansaad@gmail.com", initials:"SR", workspace:"Ardour Labs", colour:"from-violet-500 via-indigo-500 to-blue-600" },
  { id:"aisha", name:"Aisha Nair", email:"aisha@novacommerce.com", initials:"AN", workspace:"Nova Commerce", colour:"from-fuchsia-500 to-violet-600" },
  { id:"vikram", name:"Vikram Shah", email:"vikram@vertexpay.io", initials:"VS", workspace:"Vertex Pay", colour:"from-cyan-500 to-blue-600" },
];

function BrandWebGLGradient() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
      premultipliedAlpha: false,
    });
    if (!gl) return;

    const vertexSource = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;
    const fragmentSource = `
      precision mediump float;
      uniform vec2 u_resolution;
      uniform float u_time;

      mat2 rotate2d(float angle) {
        float s = sin(angle);
        float c = cos(angle);
        return mat2(c, -s, s, c);
      }

      float softGlow(vec2 point, vec2 center, vec2 radius, float angle) {
        vec2 offset = rotate2d(angle) * (point - center);
        vec2 normalized = offset / radius;
        return exp(-2.2 * dot(normalized, normalized));
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / max(u_resolution, vec2(1.0));
        vec2 screenUv = vec2(uv.x, 1.0 - uv.y);
        vec2 point = screenUv;

        vec3 navy = vec3(0.1176, 0.1059, 0.2941);
        vec3 indigo = vec3(0.1922, 0.1804, 0.5059);
        vec3 violet = vec3(0.2980, 0.1137, 0.5843);
        float gradientPosition = clamp(screenUv.x * 0.48 + screenUv.y * 0.52, 0.0, 1.0);
        vec3 color = mix(navy, indigo, smoothstep(0.04, 0.54, gradientPosition));
        color = mix(color, violet, smoothstep(0.48, 0.98, gradientPosition));

        float primaryPhase = fract(u_time * 0.12);
        float secondaryPhase = fract(primaryPhase + 0.5);
        float primaryFade = smoothstep(0.0, 0.14, primaryPhase) * (1.0 - smoothstep(0.82, 1.0, primaryPhase));
        float secondaryFade = smoothstep(0.0, 0.14, secondaryPhase) * (1.0 - smoothstep(0.82, 1.0, secondaryPhase));
        vec2 flowStart = vec2(1.28, -0.28);
        vec2 flowEnd = vec2(-0.28, 1.28);
        vec2 secondaryStart = vec2(1.18, 1.18);
        vec2 secondaryEnd = vec2(-0.18, -0.18);
        vec2 primaryCenter = mix(flowStart, flowEnd, primaryPhase);
        vec2 secondaryCenter = mix(secondaryStart, secondaryEnd, secondaryPhase);
        float angle = 0.7854 + 0.025 * sin(u_time * 0.38);

        float broadGlow = softGlow(point, primaryCenter, vec2(0.54, 0.38), angle) * primaryFade;
        float violetGlow = softGlow(point, primaryCenter + vec2(0.12, -0.10), vec2(0.38, 0.31), angle) * primaryFade;
        float pinkGlow = softGlow(point, primaryCenter + vec2(0.19, -0.17), vec2(0.25, 0.24), angle) * primaryFade;
        float secondaryBroadGlow = softGlow(point, secondaryCenter, vec2(0.30, 0.22), angle) * secondaryFade;
        float secondaryVioletGlow = softGlow(point, secondaryCenter + vec2(0.07, 0.06), vec2(0.22, 0.18), angle) * secondaryFade;
        float secondaryPinkGlow = softGlow(point, secondaryCenter + vec2(0.11, 0.09), vec2(0.13, 0.12), angle) * secondaryFade;

        color += vec3(0.3490, 0.2588, 0.6588) * broadGlow * 0.34;
        color += vec3(0.2549, 0.1882, 0.5922) * violetGlow * 0.36;
        color += vec3(0.8510, 0.2000, 0.9490) * pinkGlow * 0.23;
        color += vec3(0.3490, 0.2588, 0.6588) * secondaryBroadGlow * 0.22;
        color += vec3(0.2549, 0.1882, 0.5922) * secondaryVioletGlow * 0.19;
        color += vec3(0.8510, 0.2000, 0.9490) * secondaryPinkGlow * 0.11;

        float diagonalAxis = (1.0 - screenUv.x) + screenUv.y;
        float softWave = sin((diagonalAxis * 4.5) - (u_time * 0.72)) * 0.5 + 0.5;
        color += vec3(0.18, 0.16, 0.48) * softWave * 0.025;

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compileShader(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    gl.useProgram(program);

    const positionLocation = gl.getAttribLocation(program, "a_position");
    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const timeLocation = gl.getUniformLocation(program, "u_time");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frameId = 0;
    let startTime = performance.now();

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const draw = (now: number) => {
      resize();
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform1f(timeLocation, reduceMotion.matches ? 0 : (now - startTime) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!reduceMotion.matches) frameId = window.requestAnimationFrame(draw);
    };

    const restart = () => {
      window.cancelAnimationFrame(frameId);
      startTime = performance.now();
      frameId = window.requestAnimationFrame(draw);
    };
    reduceMotion.addEventListener("change", restart);
    const resizeObserver = new ResizeObserver(restart);
    resizeObserver.observe(canvas);
    restart();

    return () => {
      window.cancelAnimationFrame(frameId);
      reduceMotion.removeEventListener("change", restart);
      resizeObserver.disconnect();
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, []);

  return <canvas ref={canvasRef} className="brand-webgl-canvas" aria-hidden="true"/>;
}

function Sidebar({ active, setActive, onLogout, onAddAccount }: { active: PageId; setActive: (p: PageId) => void; onLogout?: () => void; onAddAccount?: () => void }) {
  const { isDark } = useTheme();
  const [acctOpen, setAcctOpen] = useState(false);
  const [switchAccountOpen, setSwitchAccountOpen] = useState(false);
  const [activeAccountId, setActiveAccountId] = useState(() => localStorage.getItem("treflopay_active_account") || "saad");
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("treflopay_sidebar_collapsed") === "1");
  const paymentPageIds: PageId[] = ["payments", "payment-links", "refunds", "settlements", "qr-payments"];
  const [paymentsOpen, setPaymentsOpen] = useState(() => paymentPageIds.includes(active));
  const activeAccount = TREFLO_ACCOUNTS.find(account => account.id === activeAccountId) || TREFLO_ACCOUNTS[0];

  function switchAccount(accountId: string) {
    localStorage.setItem("treflopay_active_account", accountId);
    setActiveAccountId(accountId);
    window.dispatchEvent(new Event("treflopay-account-change"));
    setSwitchAccountOpen(false);
    setAcctOpen(false);
    setActive("dashboard");
  }

  useEffect(() => {
    if (paymentPageIds.includes(active)) setPaymentsOpen(true);
  }, [active]);

  function toggleCollapsed() {
    setCollapsed(current => {
      const next = !current;
      localStorage.setItem("treflopay_sidebar_collapsed", next ? "1" : "0");
      return next;
    });
    setAcctOpen(false);
  }

  function togglePaymentsMenu() {
    if (collapsed) {
      setCollapsed(false);
      localStorage.setItem("treflopay_sidebar_collapsed", "0");
      setPaymentsOpen(true);
      return;
    }
    setPaymentsOpen(current => !current);
  }

  return (
    <aside className={`relative hidden h-full flex-shrink-0 flex-col border-r border-border transition-[width] duration-300 ease-out lg:flex ${collapsed ? "w-[76px]" : "w-[280px]"}`} style={{backgroundColor:"var(--sidebar)"}}>
      <div className={`flex h-[72px] flex-shrink-0 items-center justify-between border-b border-border transition-all ${collapsed ? "gap-1 px-1" : "px-5"}`}>
        {collapsed ? (
          <img src={trefloIcon} width={32} height={32} alt="Treflo Pay" className="h-8 w-8 flex-shrink-0"/>
        ) : (
          <img src={isDark ? trefloPayDarkLogo : trefloPayLightLogo} width={72} height={38} alt="Treflo Pay"/>
        )}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-sidebar-foreground/55"
        >
          <PanelRightOpen size={17} strokeWidth={1.7} className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}/>
        </button>
      </div>

      <nav className={`flex-1 overflow-y-auto py-3 transition-[padding] ${collapsed ? "px-2" : "px-3"}`} style={{scrollbarWidth:"none"}}>
        {NAV_GROUPS.map((group, gi) => (
          <div key={gi} className={gi > 0 ? "mt-4" : ""}>
            {!group.label && gi > 0 && <div className="mx-3 mb-3 h-px bg-border"/>}
            {group.label && (collapsed
              ? <div className="mx-3 mb-2 h-px bg-border"/>
              : <p className="mb-1.5 px-3 text-[10px] font-normal uppercase tracking-[0.12em] text-muted-foreground">{group.label}</p>
            )}
            {group.items.map(item => {
              if ("children" in item) {
                const parentActive = item.children.some(child => child.id === active);
                return (
                  <div key={item.id} className="mb-0.5">
                    <button
                      type="button"
                      onClick={togglePaymentsMenu}
                      title={collapsed ? item.label : undefined}
                      aria-label={collapsed ? item.label : undefined}
                      aria-expanded={paymentsOpen}
                      className={`relative flex w-full items-center rounded-xl text-[13px] font-normal transition-all group ${collapsed ? "h-10 justify-center px-0" : "gap-3 px-3 py-[8px]"} ${parentActive ? "bg-indigo-500/10 text-indigo-500" : `text-sidebar-foreground/75 ${isDark ? "hover:bg-white/[0.04]" : "hover:bg-black/[0.04]"} hover:text-sidebar-foreground`}`}
                    >
                      <item.Icon size={collapsed ? 18 : 15} className={parentActive ? "text-indigo-500" : "text-sidebar-foreground/65 transition-colors group-hover:text-sidebar-foreground"}/>
                      {!collapsed && <span className="flex-1 text-left">{item.label}</span>}
                      {!collapsed && <ChevronDown size={13} className={`text-muted-foreground transition-transform duration-200 ${paymentsOpen ? "rotate-180" : ""}`}/>}
                    </button>
                    {!collapsed && paymentsOpen && (
                      <div className="mt-1 space-y-0.5 pl-8">
                        {item.children.map(child => {
                          const childActive = active === child.id;
                          return (
                            <button
                              key={child.id}
                              type="button"
                              onClick={() => setActive(child.id)}
                              className={`group relative flex w-full items-center rounded-xl px-3 py-[7px] text-[12px] font-normal transition-colors ${childActive ? "bg-indigo-500/10 text-indigo-500" : `text-sidebar-foreground/70 ${isDark ? "hover:bg-white/[0.04]" : "hover:bg-black/[0.04]"} hover:text-sidebar-foreground`}`}
                            >
                              <span className="flex-1 text-left">{child.label}</span>
                              {child.badge !== undefined && <span className="flex h-5 w-5 items-center justify-center rounded-full border border-indigo-500/25 bg-indigo-500/15 text-[10px] font-bold text-indigo-500">{child.badge}</span>}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const { id, label, Icon, badge } = item;
              const isActive = active === id;
              return (
                <button
                  key={id}
                  onClick={() => setActive(id)}
                  title={collapsed ? label : undefined}
                  aria-label={collapsed ? label : undefined}
                  className={`relative mb-0.5 flex w-full items-center rounded-xl text-[13px] font-normal transition-all group ${collapsed ? "h-10 justify-center px-0" : "gap-3 px-3 py-[8px]"} ${isActive ? "bg-indigo-500/10 text-indigo-500" : `text-sidebar-foreground/75 ${isDark ? "hover:bg-white/[0.04]" : "hover:bg-black/[0.04]"} hover:text-sidebar-foreground`}`}
                >
                  <Icon size={collapsed ? 18 : 15} className={isActive ? "text-indigo-500" : "text-sidebar-foreground/65 group-hover:text-sidebar-foreground transition-colors"} />
                  {!collapsed && <span className="flex-1 text-left">{label}</span>}
                  {badge !== undefined && (collapsed
                    ? <span className="absolute right-2 top-2 h-2 w-2 rounded-full border border-sidebar bg-indigo-500"/>
                    : <span className="flex h-5 w-5 items-center justify-center rounded-full border border-indigo-500/25 bg-indigo-500/15 text-[10px] font-bold text-indigo-500">{badge}</span>
                  )}
                  {!collapsed && isActive && <ChevronRight size={12} className="text-indigo-400/60"/>}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className={`relative flex-shrink-0 border-t border-border ${collapsed ? "p-2" : "p-3"}`}>
        <button
          onClick={() => setAcctOpen(o => !o)}
          title={collapsed ? "Account menu" : undefined}
          aria-label={collapsed ? "Account menu" : undefined}
          className={`flex w-full items-center rounded-xl transition-colors ${collapsed ? "justify-center p-2" : "gap-3 px-3 py-2.5"} ${isDark?"hover:bg-white/[0.04]":"hover:bg-black/[0.04]"} ${acctOpen?(isDark?"bg-white/[0.04]":"bg-black/[0.04]"):""}`}
        >
          <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${activeAccount.colour} text-[11px] font-bold text-white`}>{activeAccount.initials}</div>
          {!collapsed && <div className="flex-1 min-w-0 text-left">
            <p className="text-[13px] font-semibold text-foreground truncate leading-tight">{activeAccount.name}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <BadgeCheck size={11} className="text-emerald-500 flex-shrink-0"/>
              <p className="text-[10px] text-muted-foreground truncate">{activeAccount.email}</p>
            </div>
          </div>}
          {!collapsed && <ChevronDown size={13} className={`text-muted-foreground flex-shrink-0 transition-transform ${acctOpen?"rotate-180":""}`}/>}
        </button>

        {acctOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setAcctOpen(false)}/>
            <div className={`absolute bottom-full z-20 mb-2 overflow-hidden rounded-2xl border border-border bg-card py-1 shadow-2xl ${collapsed ? "left-full ml-2 w-[250px]" : "left-3 right-3"}`} style={{boxShadow:"0 -8px 32px rgba(0,0,0,0.2)"}}>
              {[
                { label: "Switch Account", Icon: RefreshCw,       action: () => { setAcctOpen(false); setSwitchAccountOpen(true); }, danger: false },
                { label: "Logout",         Icon: LogOut,          action: () => { setAcctOpen(false); onLogout?.(); },       danger: true  },
              ].map(({ label, Icon, action, danger }) => (
                <button
                  key={label}
                  onClick={action}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium transition-colors text-left ${danger?"text-rose-500 hover:bg-rose-500/10":"text-foreground hover:bg-muted"}`}
                >
                  <Icon size={14} className={danger?"text-rose-500":"text-muted-foreground"}/>
                  {label}
                </button>
              ))}
            </div>
          </>
        )}

        {switchAccountOpen && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="switch-account-title"><div className="w-full max-w-[430px] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"><div className="flex items-start justify-between border-b border-border px-5 py-4"><div><h2 id="switch-account-title" className="text-[17px] font-semibold text-foreground">Switch account</h2><p className="mt-1 text-[11px] text-muted-foreground">Choose an account to continue in Treflo Pay.</p></div><button type="button" onClick={() => setSwitchAccountOpen(false)} aria-label="Close account switcher" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"><X size={17}/></button></div><div className="p-2">{TREFLO_ACCOUNTS.map(account => { const selected = account.id === activeAccountId; return <button key={account.id} type="button" onClick={() => switchAccount(account.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${selected ? "bg-indigo-500/10" : "hover:bg-muted"}`}><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${account.colour} text-[12px] font-bold text-white`}>{account.initials}</span><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold text-foreground">{account.name}</span><span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{account.email}</span><span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{account.workspace}</span></span>{selected && <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-white"><Check size={13} strokeWidth={3}/></span>}</button>; })}</div><div className="border-t border-border p-2"><button type="button" onClick={() => { setSwitchAccountOpen(false); onAddAccount?.(); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-semibold text-foreground hover:bg-muted"><span className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted"><UserPlus size={17} className="text-muted-foreground"/></span>Add another account</button></div></div></div>}
      </div>
    </aside>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TOP NAV
// ─────────────────────────────────────────────────────────────────────────────

type GlobalSearchItem = {
  label: string;
  description: string;
  keywords: string;
  group: "Product" | "Finance" | "Developer" | "Settings";
  page: PageId;
  Icon: typeof Search;
  settingsView?: SettingsView;
};

const GLOBAL_SEARCH_ITEMS: GlobalSearchItem[] = [
  { label:"Dashboard", description:"Overview of balances, activity, and performance", keywords:"home overview metrics kpi", group:"Product", page:"dashboard", Icon:LayoutDashboard },
  { label:"Wallet", description:"Balances, virtual accounts, and wallet activity", keywords:"balance add money transfer", group:"Finance", page:"wallet", Icon:Wallet },
  { label:"On / Off Ramp", description:"Buy digital assets with INR or sell to a bank account", keywords:"crypto buy sell fiat onramp offramp usdt usdc", group:"Finance", page:"on-off-ramp", Icon:ArrowLeftRight },
  { label:"Payin", description:"Incoming bank transfers and virtual accounts", keywords:"collection deposit transfer", group:"Finance", page:"payin", Icon:ArrowDownToLine },
  { label:"Payments", description:"Payment attempts, methods, and status", keywords:"transaction card upi checkout", group:"Product", page:"payments", Icon:CreditCard },
  { label:"Transactions", description:"Search and reconcile all transaction activity", keywords:"payment refund settlement ledger", group:"Finance", page:"transactions", Icon:ArrowLeftRight },
  { label:"Customers", description:"Customer profiles and payment history", keywords:"people buyer contact", group:"Product", page:"customers", Icon:Users },
  { label:"Payment links", description:"Create and manage hosted payment links", keywords:"checkout share url commerce", group:"Product", page:"payment-links", Icon:Link },
  { label:"QR payments", description:"Create and track payment QR codes", keywords:"upi qr commerce scan", group:"Product", page:"qr-payments", Icon:QrCode },
  { label:"Bulk payouts", description:"Create, review, and track payout batches", keywords:"batch vendor beneficiary transfer", group:"Finance", page:"bulk-payout", Icon:Banknote },
  { label:"Refunds", description:"Review and manage customer refunds", keywords:"return reverse payment", group:"Finance", page:"refunds", Icon:RotateCcw },
  { label:"Settlements", description:"Track settlement cycles and reconciliation", keywords:"bank payout cycle", group:"Finance", page:"settlements", Icon:Layers },
  { label:"Payouts", description:"Outgoing payments and beneficiary transfers", keywords:"send money vendor bank", group:"Finance", page:"payouts", Icon:ArrowDownCircle },
  { label:"Reports", description:"View, filter, schedule, and export reports", keywords:"report csv pdf finance export", group:"Finance", page:"reports", Icon:FileText },
  { label:"Analytics", description:"Payment and business performance analytics", keywords:"charts trends metrics insights", group:"Finance", page:"analytics", Icon:BarChart2 },
  { label:"API keys", description:"Create and rotate API credentials", keywords:"developer secret publishable authentication", group:"Developer", page:"api-keys", Icon:Key },
  { label:"Webhooks and IP whitelist", description:"Configure event delivery and network access", keywords:"developer endpoint security network", group:"Developer", page:"webhooks-ip", Icon:Webhook },
  { label:"Developer hub", description:"Integration guides, SDKs, and quick start", keywords:"docs api code sdk", group:"Developer", page:"developers", Icon:Code2 },
  { label:"Help & support", description:"Browse product guides, FAQs, and contact support", keywords:"help support ticket contact issue faq", group:"Product", page:"help", Icon:HelpCircle },
  { label:"Team members", description:"View the organisation member directory", keywords:"user role invite access", group:"Settings", page:"team", Icon:UserPlus },
  { label:"Settings overview", description:"Browse every account and product setting", keywords:"configure preferences account", group:"Settings", page:"settings", Icon:Settings, settingsView:"overview" },
  { label:"Personal details", description:"Identity, sign-in methods, language, and sessions", keywords:"name email phone password passkey", group:"Settings", page:"settings", Icon:CircleUserRound, settingsView:"personal" },
  { label:"Communication preferences", description:"Email, SMS, push, and product notifications", keywords:"notification alert digest", group:"Settings", page:"settings", Icon:Bell, settingsView:"communications" },
  { label:"Country and currency", description:"Account country, regional formats, and default display currency", keywords:"country region locale currency money inr usd", group:"Settings", page:"settings", Icon:Globe, settingsView:"regional" },
  { label:"Developer settings", description:"API environment, keys, and webhook defaults", keywords:"api webhook key event", group:"Settings", page:"settings", Icon:Code2, settingsView:"developers" },
  { label:"Business settings", description:"Account identity, bank accounts, currencies, and branding", keywords:"business settlement bank currency brand", group:"Settings", page:"settings", Icon:Building2, settingsView:"business" },
  { label:"Team and security", description:"Members, roles, access requests, and security history", keywords:"member role invite permission", group:"Settings", page:"settings", Icon:Users, settingsView:"team" },
  { label:"Plans and billing", description:"Subscription, usage, invoices, and payment methods", keywords:"plan bill subscription invoice fee", group:"Settings", page:"settings", Icon:CreditCard, settingsView:"billing" },
  { label:"Organisation profile", description:"Customer-facing organisation and support details", keywords:"public profile website support", group:"Settings", page:"settings", Icon:Globe, settingsView:"profile" },
  { label:"Compliance and documents", description:"KYC records, regulatory documents, and audit exports", keywords:"kyc pan aadhaar gst tax fiu pci soc", group:"Settings", page:"settings", Icon:FileText, settingsView:"compliance" },
  { label:"Account features and previews", description:"Capabilities, beta features, and early access", keywords:"feature beta preview capability", group:"Settings", page:"settings", Icon:Zap, settingsView:"features" },
  { label:"Payment settings", description:"Payment methods, routing, and checkout defaults", keywords:"upi card routing capture authentication", group:"Settings", page:"settings", Icon:WalletCards, settingsView:"payments" },
  { label:"Tax settings", description:"GST registrations, calculation, and invoice rules", keywords:"gst gstin tax invoice", group:"Settings", page:"settings", Icon:IndianRupee, settingsView:"tax" },
  { label:"Financial connections", description:"Connected institutions and data permissions", keywords:"bank connection institution consent", group:"Settings", page:"settings", Icon:Network, settingsView:"connections" },
  { label:"Risk controls", description:"Fraud rules, limits, blocklists, and reviews", keywords:"fraud risk velocity dispute", group:"Settings", page:"settings", Icon:Shield, settingsView:"risk" },
];

function TopNav({ isDark, activePage, setActivePage, openSettingsView, onLogout, onAddAccount }: { isDark: boolean; activePage: PageId; setActivePage: (p: PageId) => void; openSettingsView: (view: SettingsView) => void; onLogout: () => void; onAddAccount: () => void }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
  const [mobileAccountPickerOpen, setMobileAccountPickerOpen] = useState(false);
  const [activeAccountId, setActiveAccountId] = useState(() => localStorage.getItem("treflopay_active_account") || "saad");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeSearchIndex, setActiveSearchIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("treflopay_recent_searches") || "[]").slice(0, 4); }
    catch { return []; }
  });
  const searchInputRef = useRef<HTMLInputElement>(null);
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const rankedSearchResults = normalizedSearch
    ? GLOBAL_SEARCH_ITEMS
        .map(item => {
          const label = item.label.toLowerCase();
          const haystack = `${item.label} ${item.description} ${item.keywords} ${item.group}`.toLowerCase();
          const score = label === normalizedSearch ? 4 : label.startsWith(normalizedSearch) ? 3 : label.includes(normalizedSearch) ? 2 : haystack.includes(normalizedSearch) ? 1 : 0;
          return { item, score };
        })
        .filter(result => result.score > 0)
        .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
        .map(result => result.item)
    : [];
  const recentResults = recentSearches.map(label => GLOBAL_SEARCH_ITEMS.find(item => item.label === label)).filter((item): item is GlobalSearchItem => Boolean(item));
  const quickResults = [...recentResults, ...GLOBAL_SEARCH_ITEMS.filter(item => !recentSearches.includes(item.label))].slice(0, 7);
  const searchResults = normalizedSearch ? rankedSearchResults.slice(0, 10) : quickResults;
  const activeAccount = TREFLO_ACCOUNTS.find(account => account.id === activeAccountId) || TREFLO_ACCOUNTS[0];

  function switchMobileAccount(accountId: string) {
    localStorage.setItem("treflopay_active_account", accountId);
    setActiveAccountId(accountId);
    window.dispatchEvent(new Event("treflopay-account-change"));
    setMobileAccountPickerOpen(false);
    setMobileProfileOpen(false);
    setActivePage("dashboard");
  }

  function openSearchResult(item: GlobalSearchItem) {
    const nextRecent = [item.label, ...recentSearches.filter(label => label !== item.label)].slice(0, 4);
    setRecentSearches(nextRecent);
    localStorage.setItem("treflopay_recent_searches", JSON.stringify(nextRecent));
    if (item.settingsView) openSettingsView(item.settingsView);
    else setActivePage(item.page);
    setSearchQuery("");
    setSearchOpen(false);
    setActiveSearchIndex(0);
    searchInputRef.current?.blur();
  }

  useEffect(() => {
    setActiveSearchIndex(0);
  }, [normalizedSearch, searchOpen]);

  useEffect(() => {
    const syncAccount = () => setActiveAccountId(localStorage.getItem("treflopay_active_account") || "saad");
    window.addEventListener("storage", syncAccount);
    window.addEventListener("treflopay-account-change", syncAccount);
    return () => {
      window.removeEventListener("storage", syncAccount);
      window.removeEventListener("treflopay-account-change", syncAccount);
    };
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "p") { e.preventDefault(); setActivePage("bulk-payout"); setCreateOpen(false); }
        if (e.key === "m") { e.preventDefault(); setActivePage("payin");       setCreateOpen(false); }
        if (e.key.toLowerCase() === "k" && e.shiftKey) {
          e.preventDefault();
          setActivePage("api-keys");
          setCreateOpen(false);
        } else if (e.key.toLowerCase() === "k") {
          e.preventDefault();
          setSearchOpen(true);
          window.setTimeout(() => searchInputRef.current?.focus(), 0);
        }
      }
      if (e.key === "Escape") { setSearchOpen(false); setSearchQuery(""); }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [setActivePage]);

  const CREATE_ITEMS = [
    { label: "Create Payout", shortcut: "C P", kbd: ["Ctrl","P"], page: "bulk-payout" as PageId, Icon: ArrowDownCircle },
    { label: "Add Money",     shortcut: "C M", kbd: ["Ctrl","M"], page: "wallet-add-money" as PageId, Icon: Plus        },
    { label: "API Keys",      shortcut: "C ⇧ K", kbd: ["Ctrl","Shift","K"], page: "api-keys" as PageId, Icon: Code2 },
  ];

  return (
    <header className="flex items-center gap-2 border-b border-border bg-transparent px-4 sm:gap-4 sm:px-8" style={{height:72}}>
      <button type="button" onClick={() => setMobileNavOpen(open => !open)} aria-label="Open navigation" aria-expanded={mobileNavOpen} className="flex h-11 flex-shrink-0 items-center gap-2 rounded-xl px-1 text-muted-foreground lg:hidden">
        <Menu size={20}/>
        <img src={trefloIcon} width={30} height={30} alt="Treflo Pay" className="h-[30px] w-[30px]"/>
      </button>
      {!searchOpen && <button type="button" onClick={() => { setSearchOpen(true); window.setTimeout(() => searchInputRef.current?.focus(), 0); }} aria-label="Open global search" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground sm:hidden"><Search size={17}/></button>}
      <div className={`${searchOpen ? "fixed left-4 right-4 top-3 z-[70] block" : "hidden"} w-auto sm:relative sm:left-auto sm:right-auto sm:top-auto sm:z-30 sm:block sm:w-full sm:max-w-[430px]`}>
        <Search size={15} className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${searchOpen ? "text-indigo-500" : "text-muted-foreground"}`}/>
        <input
          ref={searchInputRef}
          value={searchQuery}
          onChange={event => { setSearchQuery(event.target.value); setSearchOpen(true); }}
          onFocus={() => setSearchOpen(true)}
          onKeyDown={event => {
            if (event.key === "ArrowDown") { event.preventDefault(); setActiveSearchIndex(index => Math.min(index + 1, searchResults.length - 1)); }
            if (event.key === "ArrowUp") { event.preventDefault(); setActiveSearchIndex(index => Math.max(index - 1, 0)); }
            if (event.key === "Enter" && searchResults[activeSearchIndex]) { event.preventDefault(); openSearchResult(searchResults[activeSearchIndex]); }
            if (event.key === "Escape") { setSearchOpen(false); setSearchQuery(""); event.currentTarget.blur(); }
          }}
          placeholder="Search Treflo Pay…"
          aria-label="Global search"
          aria-expanded={searchOpen}
          aria-controls="global-search-results"
          aria-activedescendant={searchOpen && searchResults[activeSearchIndex] ? `global-search-result-${activeSearchIndex}` : undefined}
          role="combobox"
          autoComplete="off"
          className={`h-10 w-full rounded-lg border bg-transparent py-2 pl-10 text-[13px] text-foreground outline-none transition-all placeholder:text-muted-foreground ${searchQuery ? "pr-10" : "pr-16"} ${searchOpen ? "border-foreground/60 shadow-sm" : "border-input hover:border-foreground/30"} focus:border-foreground/60`}
          style={{ backgroundColor: "transparent" }}
        />
        {searchQuery ? (
          <button type="button" onClick={() => { setSearchQuery(""); setActiveSearchIndex(0); searchInputRef.current?.focus(); }} aria-label="Clear search" className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><X size={13}/></button>
        ) : (
          <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">⌘ K</kbd>
        )}
        {searchOpen && (
          <>
            <button type="button" aria-label="Close global search" className="fixed inset-0 z-[-1] cursor-default" onClick={() => setSearchOpen(false)}/>
            <div id="global-search-results" role="listbox" className="absolute left-0 right-0 top-full mt-2 max-h-[480px] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl" style={{ boxShadow:isDark ? "0 22px 70px rgba(0,0,0,0.48)" : "0 22px 60px rgba(15,23,42,0.16)" }}>
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div>
                  <p className="text-[10px] font-semibold text-foreground">{normalizedSearch ? `${rankedSearchResults.length} result${rankedSearchResults.length === 1 ? "" : "s"}` : recentResults.length ? "Recent and suggested" : "Quick navigation"}</p>
                  <p className="mt-0.5 text-[9px] text-muted-foreground">{normalizedSearch ? `Search results for “${searchQuery.trim()}”` : "Jump to any page, feature, or setting"}</p>
                </div>
                {recentResults.length > 0 && !normalizedSearch && <button type="button" onClick={() => { setRecentSearches([]); localStorage.removeItem("treflopay_recent_searches"); }} className="text-[10px] font-medium text-muted-foreground transition-colors hover:text-indigo-500">Clear recent</button>}
              </div>
              <div className="max-h-[376px] overflow-y-auto p-2" style={{scrollbarWidth:"thin"}}>
              {searchResults.length ? searchResults.map((item, index) => (
                <button id={`global-search-result-${index}`} role="option" aria-selected={activeSearchIndex === index} key={`${item.group}-${item.label}`} type="button" onMouseEnter={() => setActiveSearchIndex(index)} onClick={() => openSearchResult(item)} className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${activeSearchIndex === index ? "bg-indigo-500/10" : "hover:bg-muted"}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${activeSearchIndex === index ? "bg-indigo-500 text-white" : "bg-indigo-500/10 text-indigo-500"}`}><item.Icon size={15}/></span>
                  <span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold text-foreground">{item.label}</span><span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{item.description}</span></span>
                  <span className="rounded-md bg-muted px-1.5 py-1 text-[9px] font-medium text-muted-foreground">{item.group}</span>
                  <ChevronRight size={13} className={`text-muted-foreground transition-all ${activeSearchIndex === index ? "translate-x-0.5 opacity-100" : "opacity-0 group-hover:translate-x-0.5 group-hover:opacity-100"}`}/>
                </button>
              )) : (
                <div className="px-4 py-10 text-center"><span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-muted"><Search size={17} className="text-muted-foreground"/></span><p className="mt-3 text-[12px] font-semibold text-foreground">No results for “{searchQuery.trim()}”</p><p className="mt-1 text-[10px] text-muted-foreground">Try a page, feature, transaction type, or setting.</p></div>
              )}
              </div>
              <div className="flex items-center gap-4 border-t border-border bg-muted/25 px-4 py-2.5 text-[9px] text-muted-foreground"><span className="flex items-center gap-1"><kbd className="rounded border border-border bg-card px-1 py-0.5">↑</kbd><kbd className="rounded border border-border bg-card px-1 py-0.5">↓</kbd>Navigate</span><span className="flex items-center gap-1"><kbd className="rounded border border-border bg-card px-1 py-0.5">Enter</kbd>Open</span><span className="ml-auto flex items-center gap-1"><kbd className="rounded border border-border bg-card px-1 py-0.5">Esc</kbd>Close</span></div>
            </div>
          </>
        )}
      </div>
      <div className="flex-1"/>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button onClick={() => setNotifOpen(o => !o)} aria-label="Notifications" className={`relative h-11 w-11 rounded-xl border border-border flex items-center justify-center transition-colors sm:h-9 sm:w-9 ${notifOpen ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-500" : `text-muted-foreground hover:text-foreground ${isDark?"hover:bg-white/[0.04]":"hover:bg-black/[0.04]"}`}`}>
          <Bell size={15}/>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-background"/>
        </button>
        <button type="button" onClick={() => { setMobileProfileOpen(true); setNotifOpen(false); }} aria-label="Open account menu" className={`flex h-11 w-11 items-center justify-center rounded-xl sm:hidden ${mobileProfileOpen ? "bg-indigo-500/10" : ""}`}><span className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${activeAccount.colour} text-[11px] font-bold text-white`}>{activeAccount.initials}</span></button>
        <button onClick={() => { setActivePage("help"); setNotifOpen(false); }} aria-label="Help and support" className={`hidden h-11 w-11 rounded-xl border items-center justify-center transition-colors sm:flex sm:h-9 sm:w-9 ${activePage === "help" ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-500" : `border-border text-muted-foreground hover:text-foreground ${isDark?"hover:bg-white/[0.04]":"hover:bg-black/[0.04]"}`}`}><HelpCircle size={15}/></button>
        {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)}/>}

        {/* + button with dropdown */}
        <div className="relative hidden sm:block">
          <button
            onClick={() => setCreateOpen(o => !o)}
            aria-label="Open quick actions"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[18px] font-bold leading-none text-white transition-all hover:opacity-90 active:scale-95 sm:h-9 sm:w-9"
            style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)", boxShadow: createOpen ? "0 0 0 3px rgba(99,102,241,0.25)" : undefined }}
          >
            <Plus size={17} strokeWidth={2.5}/>
          </button>

          {createOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setCreateOpen(false)}/>
              <div
                className="absolute right-0 top-full mt-2 z-20 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
                style={{ width: 240, boxShadow: "0 16px 48px rgba(0,0,0,0.14), 0 0 0 1px rgba(99,102,241,0.1)" }}
              >
                <div className="px-3 pt-3 pb-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground px-1 mb-1.5">Quick actions</p>
                </div>
                {CREATE_ITEMS.map(({ label, kbd, page, Icon }) => (
                  <button
                    key={label}
                    onClick={() => { setActivePage(page); setCreateOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 mx-0 text-left transition-colors group ${isDark ? "hover:bg-white/[0.05]" : "hover:bg-black/[0.04]"}`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-500/20 transition-colors">
                      <Icon size={13} className="text-indigo-500"/>
                    </div>
                    <span className="flex-1 text-[13px] font-medium text-foreground">{label}</span>
                    <div className="flex items-center gap-0.5">
                      {kbd.map(k => (
                        <kbd key={k} className="text-[10px] text-muted-foreground bg-muted border border-border rounded px-1.5 py-0.5 font-mono leading-none">{k}</kbd>
                      ))}
                    </div>
                  </button>
                ))}
                <div className="h-2"/>
              </div>
            </>
          )}
        </div>
      </div>
      {mobileNavOpen && (
        <>
          <button type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} className="fixed inset-0 top-[72px] z-40 bg-black/25 lg:hidden"/>
          <div className="fixed bottom-0 left-0 top-[72px] z-50 w-[min(280px,86vw)] overflow-y-auto border-r border-border bg-sidebar px-3 py-4 shadow-2xl lg:hidden">
            {NAV_GROUPS.map((group, groupIndex) => (
              <div key={group.label ?? groupIndex} className={groupIndex ? "mt-5" : ""}>
                {group.label && <p className="mb-2 px-3 text-[10px] font-normal uppercase tracking-[0.12em] text-muted-foreground">{group.label}</p>}
                <div className="space-y-0.5">
                  {group.items.map(item => {
                    if ("children" in item) {
                      return (
                        <div key={item.id}>
                          <div className="flex min-h-11 items-center gap-3 px-3 py-2 text-[13px] font-normal text-sidebar-foreground"><item.Icon size={15} className="text-sidebar-foreground/65"/>{item.label}</div>
                          <div className="space-y-0.5 pl-8">
                            {item.children.map(child => (
                              <button key={child.id} type="button" onClick={() => { setActivePage(child.id); setMobileNavOpen(false); }} className={`flex min-h-11 w-full items-center rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${activePage === child.id ? "bg-indigo-500/10 text-indigo-500" : `text-sidebar-foreground/75 ${isDark ? "hover:bg-white/[0.04]" : "hover:bg-black/[0.04]"}`}`}>{child.label}</button>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    return (
                      <button key={item.id} type="button" onClick={() => { setActivePage(item.id); setMobileNavOpen(false); }} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-normal transition-colors ${activePage === item.id ? "bg-indigo-500/10 text-indigo-500" : `text-sidebar-foreground/75 ${isDark ? "hover:bg-white/[0.04]" : "hover:bg-black/[0.04]"}`}`}>
                        <item.Icon size={15} className={activePage === item.id ? "text-indigo-500" : "text-sidebar-foreground/65"}/>{item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <MobileBottomSheet open={mobileProfileOpen} title="Account" onClose={() => setMobileProfileOpen(false)}>
        <div className="flex items-center gap-3 rounded-2xl bg-muted/40 p-4"><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${activeAccount.colour} text-[13px] font-bold text-white`}>{activeAccount.initials}</span><div className="min-w-0"><p className="truncate text-[14px] font-semibold text-foreground">{activeAccount.name}</p><p className="mt-0.5 truncate text-[12px] text-muted-foreground">{activeAccount.email}</p><p className="mt-0.5 truncate text-[11px] text-muted-foreground">{activeAccount.workspace}</p></div></div>
        <div className="mt-4 space-y-1"><button type="button" onClick={() => { setMobileProfileOpen(false); setMobileAccountPickerOpen(true); }} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[14px] font-medium text-foreground hover:bg-muted"><RefreshCw size={17} className="text-muted-foreground"/>Switch account<ChevronRight size={16} className="ml-auto text-muted-foreground"/></button><button type="button" onClick={() => { setMobileProfileOpen(false); onLogout(); }} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[14px] font-medium text-rose-500 hover:bg-rose-500/10"><LogOut size={17}/>Log out</button></div>
      </MobileBottomSheet>
      <MobileBottomSheet open={mobileAccountPickerOpen} title="Switch account" onClose={() => setMobileAccountPickerOpen(false)}>
        <div className="space-y-1">{TREFLO_ACCOUNTS.map(account => { const selected = account.id === activeAccountId; return <button key={account.id} type="button" onClick={() => switchMobileAccount(account.id)} className={`flex min-h-[64px] w-full items-center gap-3 rounded-xl px-3 text-left ${selected ? "bg-indigo-500/10" : "hover:bg-muted"}`}><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${account.colour} text-[12px] font-bold text-white`}>{account.initials}</span><span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold text-foreground">{account.name}</span><span className="mt-0.5 block truncate text-[12px] text-muted-foreground">{account.email}</span></span>{selected && <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-white"><Check size={13} strokeWidth={3}/></span>}</button>; })}</div><button type="button" onClick={() => { setMobileAccountPickerOpen(false); onAddAccount(); }} className="mt-4 flex min-h-12 w-full items-center gap-3 rounded-xl border border-border px-3 text-left text-[14px] font-medium text-foreground"><UserPlus size={17} className="text-muted-foreground"/>Add another account</button>
      </MobileBottomSheet>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTH SCREENS
// ─────────────────────────────────────────────────────────────────────────────

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: "₹2,999",
    period: "/mo",
    desc: "Perfect for small businesses getting started with digital payments.",
    features: ["Up to 3 team members", "10,000 transactions/mo", "2 virtual accounts", "Email support", "Basic analytics"],
    highlight: false,
    badge: null,
  },
  {
    id: "growth",
    name: "Growth",
    price: "₹7,999",
    period: "/mo",
    desc: "For growing businesses that need more volume and team collaboration.",
    features: ["Up to 15 team members", "1,00,000 transactions/mo", "10 virtual accounts", "Priority support", "Advanced analytics", "Bulk payouts", "API access"],
    highlight: true,
    badge: "Most Popular",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    period: "",
    desc: "Tailored for large organizations with high-volume payment needs.",
    features: ["Unlimited team members", "Unlimited transactions", "Unlimited virtual accounts", "Dedicated account manager", "Custom integrations", "SLA guarantee", "White-label option"],
    highlight: false,
    badge: "Contact Sales",
  },
];

const AUTH_TESTIMONIALS = [
  {
    kind: "testimonial",
    quote: "Treflo Pay cut our payment operations time by 60%. The dashboard gives us everything we need in one place.",
    initials: "RK",
    name: "Rahul Kapoor",
    role: "CFO, Zestful Technologies",
  },
  {
    kind: "testimonial",
    quote: "From fiat collections to global payouts, we finally have one reliable platform for every payment workflow.",
    initials: "AN",
    name: "Aisha Nair",
    role: "COO, Nova Commerce",
  },
  {
    kind: "post",
    quote: "Moved our payment stack to @TrefloPay. Faster settlements, cleaner reconciliation, and the team loves the dashboard.",
    initials: "VS",
    name: "Vikram Shah",
    role: "@vikramshah · 2h",
  },
];

type AuthTimelineStatus = "done" | "in_progress" | "pending";

function AuthBrand({ onboardingTimeline }: { onboardingTimeline?: { label: string; status: AuthTimelineStatus }[] }) {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [testimonialSwiping, setTestimonialSwiping] = useState(false);

  useEffect(() => {
    let swipeTimer = 0;
    const rotation = window.setInterval(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setActiveTestimonial(current => (current + 1) % AUTH_TESTIMONIALS.length);
        return;
      }
      setTestimonialSwiping(true);
      swipeTimer = window.setTimeout(() => {
        setActiveTestimonial(current => (current + 1) % AUTH_TESTIMONIALS.length);
        setTestimonialSwiping(false);
      }, 700);
    }, 4200);
    return () => {
      window.clearInterval(rotation);
      window.clearTimeout(swipeTimer);
    };
  }, []);

  return (
    <div className="auth-brand-panel webgl-brand-panel hidden lg:flex w-[480px] flex-shrink-0 flex-col justify-between h-full p-7 relative overflow-hidden">
      <BrandWebGLGradient/>

      {/* AuthLogo */}
      <div className="relative flex items-center gap-3">
       <img src={trefloPayDarkLogo} width={110} height={58} alt="Treflo Pay"/>
      </div>

        {/* Center content */}
        <div className="relative space-y-8">
          <div>
            <h2 className="text-white text-[32px] font-bold leading-tight mb-3" style={{ fontFamily:"'Geist',sans-serif" }}>
              {onboardingTimeline ? "Complete your business account in few clicks" : "Simplifying Modern Business Payments"}
            </h2>
            <p className="text-indigo-200 text-[14px] leading-relaxed max-w-sm">
              {onboardingTimeline
                ? "A secure, guided setup designed to get your business ready to accept and move money."
                : "Accept fiat and crypto payments, automate payouts, and manage your global payment operations from one secure, scalable platform."}
            </p>
          </div>

        {onboardingTimeline ? (
          <div className="max-w-sm py-1">
            {onboardingTimeline.map((item, index) => {
              const done = item.status === "done";
              const active = item.status === "in_progress";
              return (
                <div key={item.label} className="relative flex min-h-[64px] items-start gap-4 last:min-h-0">
                  {index < onboardingTimeline.length - 1 && <span className={`absolute left-[13px] top-7 h-[37px] w-px ${done ? "bg-emerald-300" : "bg-white/25"}`}/>}
                  <span className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${done ? "border-emerald-300 bg-emerald-400 text-emerald-950" : active ? "border-white bg-white text-indigo-700 ring-4 ring-white/10" : "border-white/35 bg-white/5 text-white/55"}`}>
                    {done ? <Check size={14} strokeWidth={3}/> : active ? <Clock size={13}/> : <span className="h-1.5 w-1.5 rounded-full bg-current"/>}
                  </span>
                  <p className={`pt-1 text-[13px] font-semibold ${done || active ? "text-white" : "text-indigo-200"}`}>{item.label}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <>
        {/* Stat pills */}
        <div className="flex flex-wrap gap-3">
          {[["₹500 Cr+","Monthly GMV"],["2,000+","Companies"],["99.9%","Uptime"],["98.8%","Success rate"]].map(([v,l]) => (
            <div key={l} className="bg-white/10 border border-white/20 rounded-2xl px-4 py-2.5 backdrop-blur-sm">
              <p className="text-white font-bold text-[15px]" style={{ fontFamily:"'Geist',sans-serif" }}>{v}</p>
              <p className="text-indigo-200 text-[11px]">{l}</p>
            </div>
          ))}
        </div>

        {/* Auto-rotating testimonial stack */}
        <div className="max-w-[390px] pt-8">
          <div className="relative h-[190px]" style={{ perspective:"1100px" }} aria-live="polite">
            {AUTH_TESTIMONIALS.map((testimonial, index) => {
              const position = (index - activeTestimonial + AUTH_TESTIMONIALS.length) % AUTH_TESTIMONIALS.length;
              const isFront = position === 0;
              const isLeaving = isFront && testimonialSwiping;
              const transforms = ["translate3d(0,0,0) scale(1)", "translate3d(0,17px,0) scale(0.985)", "translate3d(0,34px,0) scale(0.97)"];
              return (
                <article
                  key={testimonial.name}
                  className="absolute inset-x-0 top-0 h-[156px] overflow-hidden rounded-[21px] p-5 will-change-transform"
                  style={{
                    background:"radial-gradient(ellipse 155% 235% at 103% -8%, #8a72e7 0%, #6859be 50%, #463f94 100%)",
                    boxShadow:"0 2px 6.5px rgba(24,13,44,0.3)",
                    backfaceVisibility:"hidden",
                    transformStyle:"preserve-3d",
                    transformOrigin:"50% 0%",
                    transform: isLeaving ? "translate3d(0, -6px, 20px) rotateX(96deg) scale(0.985)" : transforms[position],
                    opacity: isLeaving ? 0 : position === 0 ? 1 : position === 1 ? 0.8 : 0.62,
                    zIndex: AUTH_TESTIMONIALS.length - position,
                    transition: isLeaving
                      ? "transform 700ms cubic-bezier(0.4,0,0.2,1), opacity 560ms ease"
                      : position === AUTH_TESTIMONIALS.length - 1
                        ? "none"
                        : "transform 560ms cubic-bezier(0.22,1,0.36,1), opacity 460ms ease",
                  }}
                >
                  <p className="h-[63px] text-[13px] font-normal italic leading-[21px] text-white/90">
                    “{testimonial.quote}”
                  </p>
                  <div className="flex items-center gap-2.5 pt-4">
                    <div className="flex h-[30px] w-[30px] flex-shrink-0 items-center justify-center rounded-full bg-[#7c86ff] text-[11px] font-bold text-white">{testimonial.initials}</div>
                    <div>
                      <p className="text-[12px] font-semibold leading-[18px] text-white">{testimonial.name}</p>
                      <p className="text-[11px] leading-[16.5px] text-white/70">{testimonial.role}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="relative space-y-1">
        <p className="text-indigo-300 text-[11px]">© 2026 Treflo Pay by <strong>Ardour Labs</strong></p>
        <p className="text-indigo-300 text-[11px]">CIN: U72900KA2017PTC103112 · FIU-IND registered VDA Service Provider</p>
      </div>
    </div>
  );
}

type AuthScreen = "login" | "signup" | "forgot";

type LegalDocument = {
  id: "privacy" | "terms";
  title: string;
  url: string;
};

const LEGAL_DOCUMENTS: LegalDocument[] = [
  { id: "privacy", title: "Privacy Policy", url: "https://www.ardourlabs.com/privacy" },
  { id: "terms", title: "Terms and conditions", url: "https://www.ardourlabs.com/terms" },
];

function LegalDocumentModal({ document, onClose, onConfirm }: { document: LegalDocument; onClose: () => void; onConfirm: () => void }) {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="legal-document-title">
      <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-white shadow-[0_32px_100px_rgba(15,23,42,0.45)]">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 id="legal-document-title" className="text-[20px] font-bold text-gray-900" style={{ fontFamily:"'Geist',sans-serif" }}>{document.title}</h2>
            <p className="mt-0.5 text-[11px] text-gray-500">{document.url}</p>
          </div>
          <div className="flex items-center gap-2">
            <a href={document.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2 text-[11px] font-semibold text-gray-600 transition-colors hover:bg-gray-50">
              Open in new tab <ExternalLink size={13}/>
            </a>
            <button type="button" onClick={onClose} aria-label={`Close ${document.title}`} className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700">
              <X size={18}/>
            </button>
          </div>
        </div>

        <iframe src={document.url} title={document.title} className="min-h-0 flex-1 border-0 bg-gray-50" />

        <div className="border-t border-gray-200 bg-white px-6 py-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex cursor-pointer items-start gap-3 text-[12px] leading-relaxed text-gray-600">
              <input
                type="checkbox"
                checked={agreed}
                onChange={event => setAgreed(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-indigo-600"
              />
              <span>I have read and agree to the {document.title}.</span>
            </label>
            <button
              type="button"
              disabled={!agreed}
              onClick={onConfirm}
              className="min-w-[170px] rounded-xl bg-indigo-600 px-5 py-2.5 text-[12px] font-bold text-white transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              I agree and confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function LegalLinks({ className = "" }: { className?: string }) {
  const [openDocument, setOpenDocument] = useState<LegalDocument | null>(null);
  const [accepted, setAccepted] = useState<Set<LegalDocument["id"]>>(() => new Set());

  function confirmDocument() {
    if (!openDocument) return;
    setAccepted(current => new Set(current).add(openDocument.id));
    setOpenDocument(null);
  }

  return (
    <>
      <p className={`text-center text-[12px] font-normal leading-relaxed text-gray-500 ${className}`}>
        <button type="button" onClick={() => setOpenDocument(LEGAL_DOCUMENTS[0])} className="cursor-pointer font-normal text-gray-500 transition-colors hover:text-indigo-600">
          Privacy Policy{accepted.has("privacy") && <Check size={11} className="ml-1 inline text-emerald-500"/>}
        </button>
        <span className="mx-2 text-gray-300">·</span>
        <button type="button" onClick={() => setOpenDocument(LEGAL_DOCUMENTS[1])} className="cursor-pointer font-normal text-gray-500 transition-colors hover:text-indigo-600">
          Terms and conditions{accepted.has("terms") && <Check size={11} className="ml-1 inline text-emerald-500"/>}
        </button>
      </p>

      {openDocument && <LegalDocumentModal document={openDocument} onClose={() => setOpenDocument(null)} onConfirm={confirmDocument}/>}
    </>
  );
}

function LoginPage({ onLogin, onSignup, onForgot }: { onLogin: () => void; onSignup: () => void; onForgot: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setError(""); setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 1200);
  }

  const inputCls = "peer h-[54px] w-full rounded-xl border border-[#8f949b] bg-white px-4 pb-1 pt-[18px] text-[14px] text-gray-900 placeholder:text-transparent outline-none transition-colors duration-200 focus:border-gray-900";
  const floatingLabelCls = "pointer-events-none absolute left-4 top-[7px] text-[11px] font-normal text-gray-500 transition-all duration-200 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-[14px] peer-focus:top-[7px] peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:text-gray-700";

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AuthBrand />
      <div className="auth-form-panel relative flex-1 flex flex-col items-center justify-center px-8 py-10 overflow-y-auto">
        <div className="w-full max-w-[420px]">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-black text-[13px]" style={{ background:"linear-gradient(135deg,#6366F1,#8B5CF6)" }}>D</div>
            <span className="text-gray-900 text-[16px] font-bold" style={{ fontFamily:"'Geist',sans-serif" }}>Treflo Pay</span>
          </div>

          <h1 className="text-center text-[32px] font-bold leading-[48px] text-gray-900" style={{ fontFamily:"'Geist',sans-serif" }}>Welcome back 👋</h1>
          <p className="mb-8 mt-1 text-center text-[14px] leading-[21px] text-gray-500">Sign in to your organisation's account.</p>

          {error && (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 mb-5">
              <AlertTriangle size={13} className="text-rose-500 flex-shrink-0"/>
              <p className="text-[12px] text-rose-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="relative">
                <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder=" " aria-label="Company email" className={inputCls}/>
                <label className={floatingLabelCls}>Company email</label>
              </div>
              <p className="mt-1.5 text-[11px] leading-[16.5px] text-gray-500">For example 'you@companyname.com'</p>
            </div>
            <div>
              <div className="relative">
                <input value={password} onChange={e => setPassword(e.target.value)} type={showPw?"text":"password"} placeholder=" " aria-label="Password" className={inputCls + " pr-12"}/>
                <label className={floatingLabelCls}>Password</label>
                <button type="button" onClick={() => setShowPw(v => !v)} aria-label={showPw ? "Hide password" : "Show password"} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-indigo-600">
                  {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
              <div className="mt-1.5 flex justify-end">
                <button type="button" onClick={onForgot} className="text-[11px] font-medium text-indigo-600 transition-colors hover:text-indigo-700">Forgot password?</button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="h-[54px] w-full rounded-xl text-[15px] font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/20 active:translate-y-0 disabled:opacity-60"
              style={{ background:"linear-gradient(135deg,#6366F1,#8B5CF6)" }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeOpacity="0.3"/><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg>
                  Signing in…
                </span>
              ) : "Sign in"}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200"/>
            <span className="text-[11px] text-gray-400">or continue with</span>
            <div className="flex-1 h-px bg-gray-200"/>
          </div>

          <button className="flex h-[54px] w-full items-center justify-center gap-2.5 rounded-xl border border-gray-200 text-[13px] font-medium text-gray-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40">
            <svg width="16" height="16" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continue with Google
          </button>

          <p className="mt-6 text-center text-[13px] text-gray-500">
            New to Treflo Pay?{" "}
            <button onClick={onSignup} className="text-[13px] font-semibold text-indigo-600 hover:text-indigo-700">Create an account</button>
          </p>
        </div>
        <LegalLinks className="absolute bottom-[22px] left-1/2 -translate-x-1/2 whitespace-nowrap" />
      </div>
    </div>
  );
}

function ForgotPasswordPage({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setSent(true); }, 1000);
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AuthBrand />
      <div className="auth-form-panel flex-1 flex flex-col items-center justify-center px-8">
        <div className="w-full max-w-[360px]">
          <button onClick={onBack} className="flex items-center gap-1.5 text-[12px] text-gray-500 hover:text-gray-700 mb-8 transition-colors">
            <ChevronRight size={13} className="rotate-180"/> Back to sign in
          </button>

          {sent ? (
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-5">
                <Mail size={24} className="text-emerald-500"/>
              </div>
              <h2 className="text-[22px] font-bold text-gray-900 mb-2" style={{ fontFamily:"'Geist',sans-serif" }}>Check your inbox</h2>
              <p className="text-[13px] text-gray-500 mb-6">We sent a password reset link to <span className="font-medium text-gray-700">{email}</span></p>
              <button onClick={onBack} className="w-full py-2.5 rounded-xl text-[13px] font-bold text-white" style={{ background:"linear-gradient(135deg,#6366F1,#8B5CF6)" }}>Back to sign in</button>
            </div>
          ) : (
            <>
              <h1 className="text-[26px] font-bold text-gray-900 mb-1" style={{ fontFamily:"'Geist',sans-serif" }}>Forgot password?</h1>
              <p className="text-[13px] text-gray-500 mb-7">Enter your work email and we'll send you a reset link.</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Work Email</label>
                  <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="you@company.com" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:bg-white transition-all"/>
                </div>
                <button type="submit" disabled={loading || !email} className="w-full py-2.5 rounded-xl text-[13px] font-bold text-white disabled:opacity-60 transition-all hover:opacity-90" style={{ background:"linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
                  {loading ? "Sending…" : "Send reset link"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function SignupPage({ onLogin, onComplete }: { onLogin: () => void; onComplete: () => void }) {
  const [step, setStep] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState("growth");

  // Step 1 fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  // Step 2 fields
  const [orgName, setOrgName] = useState("");
  const [industry, setIndustry] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [website, setWebsite] = useState("");

  const [loading, setLoading] = useState(false);

  const inputCls = "w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:bg-white transition-all";
  const selectCls = inputCls + " appearance-none cursor-pointer";

  const STEPS = ["Account", "Organisation", "Plan", "Done"];

  function nextStep() {
    if (step < 4) setStep(s => s + 1);
  }

  function handleFinish() {
    setLoading(true);
    setTimeout(() => { setLoading(false); onComplete(); }, 1400);
  }

  const pwStrength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : /[A-Z]/.test(password) && /[0-9]/.test(password) ? 4 : 3;
  const pwLabels = ["","Weak","Fair","Good","Strong"];
  const pwColors = ["","bg-rose-400","bg-amber-400","bg-emerald-400","bg-emerald-500"];

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <AuthBrand />
      <div className="flex-1 flex flex-col overflow-y-auto">
        <div className="flex items-center justify-between px-8 py-5 border-b border-gray-100 flex-shrink-0">
          {/* Step indicator */}
          <div className="flex items-center gap-2">
            {STEPS.map((s, i) => {
              const n = i + 1;
              const done = n < step;
              const active = n === step;
              return (
                <div key={s} className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${done ? "bg-emerald-500 text-white" : active ? "text-white" : "bg-gray-100 text-gray-400"}`} style={active ? { background:"linear-gradient(135deg,#6366F1,#8B5CF6)" } : {}}>
                    {done ? <CheckCircle2 size={14}/> : n}
                  </div>
                  <span className={`text-[12px] font-medium ${active ? "text-gray-900" : "text-gray-400"}`}>{s}</span>
                  {i < STEPS.length - 1 && <div className={`w-8 h-px mx-1 ${n < step ? "bg-emerald-400" : "bg-gray-200"}`}/>}
                </div>
              );
            })}
          </div>
          <p className="text-[12px] text-gray-500">Already have an account? <button onClick={onLogin} className="text-indigo-600 font-semibold hover:text-indigo-700">Sign in</button></p>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-8 py-8">
          <div className={`w-full ${step === 3 ? "max-w-[760px]" : "max-w-[400px]"}`}>

            {/* Step 1 — Account */}
            {step === 1 && (
              <div>
                <h1 className="text-[24px] font-bold text-gray-900 mb-1" style={{ fontFamily:"'Geist',sans-serif" }}>Create your account</h1>
                <p className="text-[13px] text-gray-500 mb-6">Start your 14-day free trial. No credit card required.</p>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1.5">First Name</label>
                      <input value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Alex" className={inputCls}/>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Last Name</label>
                      <input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Johnson" className={inputCls}/>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Work Email</label>
                    <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="you@company.com" className={inputCls}/>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Password</label>
                    <div className="relative">
                      <input value={password} onChange={e => setPassword(e.target.value)} type={showPw?"text":"password"} placeholder="Min. 8 characters" className={inputCls + " pr-10"}/>
                      <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPw ? <EyeOff size={14}/> : <Eye size={14}/>}
                      </button>
                    </div>
                    {password && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex gap-1 flex-1">
                          {[1,2,3,4].map(i => <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= pwStrength ? pwColors[pwStrength] : "bg-gray-200"}`}/>)}
                        </div>
                        <span className={`text-[10px] font-semibold ${pwStrength >= 3 ? "text-emerald-500" : pwStrength === 2 ? "text-amber-500" : "text-rose-500"}`}>{pwLabels[pwStrength]}</span>
                      </div>
                    )}
                  </div>
                  <button onClick={nextStep} disabled={!firstName || !email || !password} className="w-full py-2.5 rounded-xl text-[13px] font-bold text-white disabled:opacity-50 hover:opacity-90 transition-all active:scale-[0.99]" style={{ background:"linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
                    Continue <ChevronRight size={14} className="inline ml-1"/>
                  </button>
                </div>
              </div>
            )}

            {/* Step 2 — Organisation */}
            {step === 2 && (
              <div>
                <h1 className="text-[24px] font-bold text-gray-900 mb-1" style={{ fontFamily:"'Geist',sans-serif" }}>Set up your organisation</h1>
                <p className="text-[13px] text-gray-500 mb-6">Tell us about your business so we can tailor your experience.</p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Organisation Name</label>
                    <input value={orgName} onChange={e => setOrgName(e.target.value)} placeholder="Acme Technologies Pvt. Ltd." className={inputCls}/>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Industry</label>
                    <select value={industry} onChange={e => setIndustry(e.target.value)} className={selectCls}>
                      <option value="">Select industry…</option>
                      {["Software & SaaS","E-commerce & Retail","Financial Services","Healthcare","Education & EdTech","Logistics & Supply Chain","Media & Entertainment","Travel & Hospitality","Manufacturing","Other"].map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Team Size</label>
                    <select value={teamSize} onChange={e => setTeamSize(e.target.value)} className={selectCls}>
                      <option value="">Select size…</option>
                      {["Just me","2–10","11–50","51–200","201–1000","1000+"].map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Website <span className="text-gray-400 normal-case font-normal">(optional)</span></label>
                    <input value={website} onChange={e => setWebsite(e.target.value)} placeholder="https://yourcompany.com" className={inputCls}/>
                  </div>
                  <div className="flex gap-3 pt-1">
                    <button onClick={() => setStep(1)} className="flex-1 py-2.5 rounded-xl text-[13px] font-semibold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-colors">Back</button>
                    <button onClick={nextStep} disabled={!orgName || !industry || !teamSize} className="flex-1 py-2.5 rounded-xl text-[13px] font-bold text-white disabled:opacity-50 hover:opacity-90 transition-all" style={{ background:"linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
                      Continue <ChevronRight size={14} className="inline ml-1"/>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3 — Plan */}
            {step === 3 && (
              <div>
                <div className="text-center mb-7">
                  <h1 className="text-[24px] font-bold text-gray-900 mb-1" style={{ fontFamily:"'Geist',sans-serif" }}>Choose your plan</h1>
                  <p className="text-[13px] text-gray-500">14-day free trial on all plans. Cancel anytime.</p>
                </div>
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {PLANS.map(plan => (
                    <button
                      key={plan.id}
                      onClick={() => setSelectedPlan(plan.id)}
                      className={`relative text-left p-5 rounded-2xl border-2 transition-all ${selectedPlan === plan.id ? "border-indigo-500 bg-indigo-50/60 shadow-lg shadow-indigo-100" : "border-gray-200 hover:border-gray-300 bg-white"}`}
                    >
                      {plan.badge && (
                        <span className={`status-tag absolute -top-2.5 left-4 ${plan.highlight ? "border-indigo-500 bg-indigo-500 text-white" : "border-gray-800 bg-gray-800 text-white"}`}>{plan.badge}</span>
                      )}
                      <p className="text-[15px] font-bold text-gray-900 mb-0.5" style={{ fontFamily:"'Geist',sans-serif" }}>{plan.name}</p>
                      <div className="flex items-baseline gap-0.5 mb-2">
                        <span className="text-[24px] font-black text-gray-900" style={{ fontFamily:"'Geist',sans-serif" }}>{plan.price}</span>
                        {plan.period && <span className="text-[12px] text-gray-500">{plan.period}</span>}
                      </div>
                      <p className="text-[11px] text-gray-500 mb-4 leading-relaxed">{plan.desc}</p>
                      <ul className="space-y-1.5">
                        {plan.features.map(f => (
                          <li key={f} className="flex items-center gap-2 text-[11px] text-gray-600">
                            <CheckCircle2 size={12} className={selectedPlan === plan.id ? "text-indigo-500" : "text-emerald-500"} />
                            {f}
                          </li>
                        ))}
                      </ul>
                      {selectedPlan === plan.id && (
                        <div className="mt-4 flex items-center gap-1 text-[11px] font-semibold text-indigo-600">
                          <CheckCircle2 size={12}/> Selected
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(2)} className="px-6 py-2.5 rounded-xl text-[13px] font-semibold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-colors">Back</button>
                  <button onClick={nextStep} className="flex-1 py-2.5 rounded-xl text-[13px] font-bold text-white hover:opacity-90 transition-all" style={{ background:"linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
                    Start free trial <ChevronRight size={14} className="inline ml-1"/>
                  </button>
                </div>
              </div>
            )}

            {/* Step 4 — Done */}
            {step === 4 && (
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center" style={{ background:"linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
                  <ShieldCheck size={28} className="text-white"/>
                </div>
                <h1 className="text-[26px] font-bold text-gray-900 mb-2" style={{ fontFamily:"'Geist',sans-serif" }}>You're all set!</h1>
                <p className="text-[13px] text-gray-500 mb-2">
                  Welcome to Treflo Pay, <span className="font-semibold text-gray-700">{firstName || "there"}</span>.<br/>
                  Your organisation <span className="font-semibold text-gray-700">{orgName || "workspace"}</span> is ready.
                </p>
                <p className="text-[12px] text-indigo-600 bg-indigo-50 rounded-xl px-4 py-2 inline-block mb-7 border border-indigo-100">
                  14-day free trial started · {PLANS.find(p => p.id === selectedPlan)?.name} plan
                </p>

                <div className="mb-7 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
                  {[
                    { icon: ShieldCheck, title: "KYC Verification", desc: "Complete business verification to unlock full features.", color:"text-indigo-500", bg:"bg-indigo-50" },
                    { icon: Users, title: "Invite your team", desc: "Add team members and assign roles and permissions.", color:"text-violet-500", bg:"bg-violet-50" },
                    { icon: Code2, title: "API Integration", desc: "Connect your product using our developer APIs.", color:"text-emerald-500", bg:"bg-emerald-50" },
                  ].map(({ icon: Icon, title, desc, color, bg }) => (
                    <div key={title} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                      <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}><Icon size={16} className={color}/></div>
                      <p className="text-[12px] font-semibold text-gray-800 mb-1">{title}</p>
                      <p className="text-[11px] text-gray-500 leading-relaxed">{desc}</p>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleFinish}
                  disabled={loading}
                  className="w-full py-3 rounded-xl text-[13px] font-bold text-white hover:opacity-90 transition-all active:scale-[0.99] disabled:opacity-60"
                  style={{ background:"linear-gradient(135deg,#6366F1,#8B5CF6)" }}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeOpacity="0.3"/><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg>
                      Setting up your workspace…
                    </span>
                  ) : "Go to Dashboard →"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

type SignupOnboardingProps = {
  onLogin: () => void;
  onComplete: (kycStatus: KycStatus) => void;
};

const PHONE_COUNTRIES = [
  { iso:"IN", flag:"🇮🇳", dial:"+91", digits:10, placeholder:"98765 43210", name:"India" },
  { iso:"US", flag:"🇺🇸", dial:"+1", digits:10, placeholder:"202 555 0123", name:"United States" },
  { iso:"GB", flag:"🇬🇧", dial:"+44", digits:10, placeholder:"7700 900123", name:"United Kingdom" },
  { iso:"AE", flag:"🇦🇪", dial:"+971", digits:9, placeholder:"50 123 4567", name:"United Arab Emirates" },
  { iso:"SG", flag:"🇸🇬", dial:"+65", digits:8, placeholder:"8123 4567", name:"Singapore" },
];

function InlineOtpPanel({ idPrefix, digits, onDigitsChange, onVerify, onResend, verifying, resending, resendIn, expiresIn, error }: {
  idPrefix: string;
  digits: string[];
  onDigitsChange: (digits: string[]) => void;
  onVerify: () => void;
  onResend: () => void;
  verifying: boolean;
  resending: boolean;
  resendIn: number;
  expiresIn: number;
  error: string;
}) {
  function updateDigit(index: number, rawValue: string) {
    const nextDigit = rawValue.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = nextDigit;
    onDigitsChange(next);
    if (nextDigit && index < 5) document.getElementById(`${idPrefix}-${index + 1}`)?.focus();
  }

  function handleKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) document.getElementById(`${idPrefix}-${index - 1}`)?.focus();
    if (event.key === "ArrowLeft" && index > 0) document.getElementById(`${idPrefix}-${index - 1}`)?.focus();
    if (event.key === "ArrowRight" && index < 5) document.getElementById(`${idPrefix}-${index + 1}`)?.focus();
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    onDigitsChange(Array.from({ length: 6 }, (_, index) => pasted[index] || ""));
    document.getElementById(`${idPrefix}-${Math.min(pasted.length, 6) - 1}`)?.focus();
  }

  return (
    <div className="space-y-4">
      <p className="text-[12px] text-gray-500">{expiresIn > 0 ? `Code expires in ${Math.floor(expiresIn / 60)}:${String(expiresIn % 60).padStart(2, "0")}` : <span className="font-medium text-rose-600">Code expired. Request a new OTP.</span>}</p>
      <div className="flex justify-between gap-2" role="group" aria-label="Six digit verification code">
        {digits.map((digit, index) => (
          <input key={index} id={`${idPrefix}-${index}`} value={digit} onChange={event => updateDigit(index, event.target.value)} onKeyDown={event => handleKeyDown(index, event)} onPaste={handlePaste} inputMode="numeric" autoComplete={index === 0 ? "one-time-code" : "off"} maxLength={1} aria-label={`OTP digit ${index + 1}`} className="h-12 min-w-0 flex-1 rounded-xl border border-gray-300 bg-gray-50 text-center text-[17px] font-bold text-gray-900 outline-none transition-colors focus:border-gray-900 focus:bg-white"/>
        ))}
      </div>
      {error && <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[11px] text-rose-600"><AlertTriangle size={13}/>{error}</div>}
      <button type="button" onClick={onVerify} disabled={digits.some(digit => !digit) || verifying} className="h-[54px] w-full rounded-xl text-[15px] font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/20 active:translate-y-0 disabled:translate-y-0 disabled:opacity-50 disabled:shadow-none" style={{ background:"linear-gradient(135deg,#6366F1,#8B5CF6)" }}>{verifying ? "Verifying…" : "Verify OTP"}</button>
      <p className="text-center text-[12px] text-gray-500">Didn't receive the code? <button type="button" onClick={onResend} disabled={resendIn > 0 || resending} className="cursor-pointer text-[12px] font-semibold text-indigo-600 hover:text-indigo-700 disabled:cursor-not-allowed disabled:text-gray-400">{resending ? "Sending…" : resendIn > 0 ? `Resend in ${resendIn}s` : "Resend OTP"}</button></p>
    </div>
  );
}

function SumsubKycModal({ open, onExit }: { open: boolean; onExit: (status: KycStatus) => void }) {
  const sdkUrl = import.meta.env.VITE_SUMSUB_WEBSDK_URL as string | undefined;

  useEffect(() => {
    if (!open) return;
    function handleMessage(event: MessageEvent) {
      if (!sdkUrl) return;
      let sdkOrigin = "";
      try { sdkOrigin = new URL(sdkUrl).origin; } catch { return; }
      if (event.origin !== sdkOrigin || !event.data || typeof event.data !== "object") return;
      const returnedStatus = normalizeKycStatus(String((event.data as { status?: string }).status || ""));
      if (returnedStatus) onExit(returnedStatus);
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [open, sdkUrl, onExit]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-[2px] sm:p-6" role="dialog" aria-modal="true" aria-labelledby="sumsub-modal-title">
      <div className="flex h-[min(820px,92vh)] w-full max-w-[920px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50"><ShieldCheck size={18} className="text-indigo-600"/></span><div><h2 id="sumsub-modal-title" className="text-[15px] font-semibold text-gray-900">Business verification</h2><p className="mt-0.5 text-[11px] text-gray-500">Secure verification powered by Sumsub</p></div></div>
          <button type="button" onClick={() => onExit("incomplete")} aria-label="Close KYC verification" className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700"><X size={18}/></button>
        </div>
        <div className="min-h-0 flex-1 bg-gray-50">
          {sdkUrl ? <iframe src={sdkUrl} title="Sumsub business verification" className="h-full w-full border-0" allow="camera; microphone; clipboard-read; clipboard-write"/> : <div className="flex h-full items-center justify-center p-6"><div className="max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50"><ExternalLink size={21} className="text-indigo-600"/></span><h3 className="mt-4 text-[17px] font-semibold text-gray-900">Continue securely with Sumsub</h3><p className="mt-2 text-[12px] leading-5 text-gray-500">The public Sumsub demo cannot be embedded because it blocks third-party iframes. Connect a backend-generated WebSDK URL to run verification inside this dialog.</p><button type="button" onClick={() => window.open("https://sumsub.com/free-demo/", "_blank", "noopener,noreferrer")} className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-[12px] font-semibold text-white hover:bg-indigo-700">Open Sumsub demo <ExternalLink size={13}/></button></div></div>}
        </div>
        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-gray-200 px-5 py-3 sm:px-6"><p className="text-[10px] text-gray-500">You can finish later from Settings → Business → Account details.</p><button type="button" onClick={() => onExit("incomplete")} className="text-[12px] font-semibold text-gray-600 hover:text-gray-900">Finish later</button></div>
      </div>
    </div>
  );
}

function WhyKycDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  const reasons = [
    { icon: BadgeCheck, title:"Meet verification requirements", description:"Confirm the legal business and its authorised representatives before money movement is enabled." },
    { icon: ShieldCheck, title:"Protect your account", description:"Reduce impersonation, fraud, and unauthorised access across payments and payouts." },
    { icon: WalletCards, title:"Unlock Treflo Pay features", description:"Activate collections, payouts, settlements, higher limits, and enterprise payment services." },
  ];
  return <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="why-kyc-title"><div className="w-full max-w-[480px] rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><h2 id="why-kyc-title" className="text-[19px] font-semibold text-gray-900">Why does my business need KYC?</h2><p className="mt-1.5 text-[12px] leading-5 text-gray-500">Verification helps Treflo Pay provide secure, compliant business payment services.</p></div><button type="button" onClick={onClose} aria-label="Close" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"><X size={17}/></button></div><div className="mt-6 space-y-4">{reasons.map(({icon:Icon,title,description}) => <div key={title} className="flex gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50"><Icon size={18} className="text-indigo-600"/></span><div><p className="text-[13px] font-semibold text-gray-900">{title}</p><p className="mt-1 text-[11px] leading-4 text-gray-500">{description}</p></div></div>)}</div><button type="button" onClick={onClose} className="mt-6 h-11 w-full rounded-xl bg-indigo-600 text-[13px] font-semibold text-white hover:bg-indigo-700">Got it</button></div></div>;
}

function SignupFlowPage({ onLogin, onComplete }: SignupOnboardingProps) {
  const [onboarding, setOnboarding] = useState<OnboardingState>(() => {
    if (new URLSearchParams(window.location.search).get("resetOnboarding") === "1") {
      writeOnboardingState(DEFAULT_ONBOARDING_STATE);
      return { ...DEFAULT_ONBOARDING_STATE };
    }
    return readOnboardingState();
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [otpExpiresIn, setOtpExpiresIn] = useState(0);
  const [error, setError] = useState("");
  const [sumsubLaunched, setSumsubLaunched] = useState(false);
  const [kycModalOpen, setKycModalOpen] = useState(false);
  const [whyKycOpen, setWhyKycOpen] = useState(false);

  const stage = onboarding.stage;
  const inputCls = "h-[54px] w-full rounded-xl border border-[#8f949b] bg-white px-4 text-[14px] text-gray-900 placeholder:text-gray-500 outline-none transition-colors duration-200 focus:border-gray-900";
  const floatingInputCls = inputCls + " peer pb-1 pt-[18px] placeholder:text-transparent";
  const floatingLabelCls = "pointer-events-none absolute left-4 top-[7px] text-[11px] font-normal text-gray-500 transition-all duration-200 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-[14px] peer-focus:top-[7px] peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:text-gray-700";
  const labelCls = "mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-gray-600";
  const primaryCls = "h-[54px] w-full rounded-xl text-[15px] font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/20 active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none";
  const primaryStyle = { background:"linear-gradient(135deg,#6366F1,#8B5CF6)" };
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(onboarding.email);
  const passwordRequirements = [
    { label:"Lowercase character", valid:/[a-z]/.test(password) },
    { label:"Uppercase character", valid:/[A-Z]/.test(password) },
    { label:"Number", valid:/\d/.test(password) },
    { label:"14 characters minimum", valid:password.length >= 14 },
  ];
  const passwordValid = passwordRequirements.every(item => item.valid);
  const selectedPhoneCountry = PHONE_COUNTRIES.find(country => country.iso === onboarding.phoneCountry) || PHONE_COUNTRIES[0];
  const firstName = onboarding.fullName.trim().split(/\s+/)[0] || "there";

  function patchOnboarding(patch: Partial<OnboardingState>) {
    setOnboarding(current => {
      const next = { ...current, ...patch, updatedAt:new Date().toISOString() };
      writeOnboardingState(next);
      return next;
    });
  }

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  useEffect(() => {
    if (otpExpiresIn <= 0) return;
    const timer = window.setTimeout(() => setOtpExpiresIn(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [otpExpiresIn]);

  useEffect(() => {
    if (stage !== "account_processing") return;
    const timer = window.setTimeout(() => patchOnboarding({ stage:"account_success" }), 1500);
    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (stage !== "email" || emailOtpSent) return;
    setLoading(true);
    const timer = window.setTimeout(() => { setLoading(false); setEmailOtpSent(true); setResendIn(30); setOtpExpiresIn(300); }, 650);
    return () => window.clearTimeout(timer);
  }, [stage, emailOtpSent]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const returnedKycStatus = normalizeKycStatus(params.get("kyc_status") || params.get("sumsubResult"));
    if (!returnedKycStatus) return;
    const next = updateStoredOnboardingState({ stage:"dashboard", kycStatus:returnedKycStatus });
    setOnboarding(next);
    onComplete(returnedKycStatus);
  }, []);

  useEffect(() => {
    if (stage === "dashboard") onComplete(onboarding.kycStatus);
  }, [stage]);

  function submitAccount(event: React.FormEvent) {
    event.preventDefault();
    if (onboarding.fullName.trim().length < 2) return setError("Enter your full legal name.");
    if (!emailValid) return setError("Enter a valid company email address.");
    if (!passwordValid) return setError("Create a password that meets all four requirements.");
    setError(""); setLoading(true);
    window.setTimeout(() => { setLoading(false); patchOnboarding({ stage:"mobile", accountStatus:"completed", mobileVerificationStatus:"in_progress" }); }, 750);
  }

  function sendMobileOtp() {
    if (onboarding.mobile.length !== selectedPhoneCountry.digits) return setError(`Enter a valid ${selectedPhoneCountry.digits}-digit mobile number.`);
    setError(""); setLoading(true);
    window.setTimeout(() => { setLoading(false); setMobileOtpSent(true); setOtpDigits(Array(6).fill("")); setResendIn(30); setOtpExpiresIn(300); }, 650);
  }

  function resendOtp() {
    setResending(true); setError(""); setOtpDigits(Array(6).fill(""));
    window.setTimeout(() => { setResending(false); setResendIn(30); setOtpExpiresIn(300); }, 650);
  }

  function verifyOtp(target: "mobile" | "email") {
    const code = otpDigits.join("");
    if (otpExpiresIn <= 0) return setError("This verification code has expired. Request a new OTP.");
    if (code === "000000") return setError("That code is incorrect. Check the code and try again.");
    if (code.length !== 6) return setError("Enter the complete 6-digit verification code.");
    setError(""); setLoading(true);
    window.setTimeout(() => {
      setLoading(false); setOtpDigits(Array(6).fill(""));
      if (target === "mobile") patchOnboarding({ stage:"account_processing", mobileVerificationStatus:"completed", basicInformationStatus:"not_started" });
      else patchOnboarding({ stage:"kyc_intro", emailVerificationStatus:"completed", kycStatus:"pending" });
    }, 700);
  }

  function submitBusiness(event: React.FormEvent) {
    event.preventDefault();
    if (!onboarding.businessName || !onboarding.businessCategory || !onboarding.industry) return setError("Complete all required business information.");
    setError(""); setLoading(true);
    window.setTimeout(() => { setLoading(false); setEmailOtpSent(false); setOtpDigits(Array(6).fill("")); patchOnboarding({ stage:"email", basicInformationStatus:"completed", emailVerificationStatus:"in_progress" }); }, 700);
  }

  function launchSumsub() {
    patchOnboarding({ kycStatus:"in_progress" });
    setSumsubLaunched(true);
    setKycModalOpen(true);
  }

  function exitSumsub(status: KycStatus) {
    setKycModalOpen(false);
    continueToDashboard(status);
  }

  function continueToDashboard(status: KycStatus = onboarding.kycStatus) {
    patchOnboarding({ stage:"dashboard", kycStatus:status });
    onComplete(status);
  }

  const showOnboardingTimeline = ["account_success","business","email","kyc_intro","kyc_external"].includes(stage);
  const timeline = [
    { label:"Account created", status:onboarding.accountStatus === "completed" ? "done" as const : "in_progress" as const },
    { label:"Business information", status:stage === "account_success" ? "pending" as const : onboarding.basicInformationStatus === "completed" ? "done" as const : onboarding.basicInformationStatus === "in_progress" ? "in_progress" as const : "pending" as const },
    { label:"KYC verification", status:onboarding.kycStatus === "completed" ? "done" as const : onboarding.kycStatus === "in_progress" || stage === "kyc_intro" || stage === "kyc_external" ? "in_progress" as const : "pending" as const },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AuthBrand onboardingTimeline={showOnboardingTimeline ? timeline : undefined}/>
      <div className="auth-form-panel relative flex flex-1 flex-col overflow-y-auto">
        {(stage === "account" || stage === "email" || stage === "kyc_intro") && <header className={`flex min-h-[72px] items-center gap-4 border-b border-gray-100 px-5 py-4 sm:px-8 ${stage === "email" ? "justify-start" : "justify-end"}`}>
          {stage === "account" && <p className="text-right text-[13px] text-gray-500">Already have an account? <button onClick={onLogin} className="text-[13px] font-semibold text-indigo-600 hover:text-indigo-700">Sign in</button></p>}
          {stage === "email" && <button type="button" onClick={() => patchOnboarding({ stage:"business", basicInformationStatus:"in_progress" })} className="flex cursor-pointer items-center gap-1.5 text-[12px] font-semibold text-gray-600 hover:text-gray-900"><ArrowLeft size={14}/> Back</button>}
          {stage === "kyc_intro" && <button type="button" onClick={() => continueToDashboard("pending")} className="cursor-pointer text-[12px] font-semibold text-indigo-600 hover:text-indigo-700">Skip</button>}
        </header>}

        <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[420px]">
            {stage === "account" && <form onSubmit={submitAccount}>
              <h2 className="text-center text-[32px] font-bold leading-[48px] text-gray-900">Welcome to Treflo Pay 👋</h2>
              <p className="mb-8 mt-1 text-center text-[14px] leading-[21px] text-gray-500">We just need a few details to set up your business account.</p>
              <div className="space-y-6">
                <div><div className="relative"><input value={onboarding.fullName} onChange={event => patchOnboarding({ fullName:event.target.value })} placeholder=" " aria-label="Full legal name" className={floatingInputCls}/><label className={floatingLabelCls}>Full legal name</label></div><p className="mt-1.5 text-[11px] leading-[16.5px] text-gray-500">Full name as it appears on identification document</p></div>
                <div><div className="relative"><input value={onboarding.email} onChange={event => patchOnboarding({ email:event.target.value })} type="email" placeholder=" " aria-label="Company email" className={floatingInputCls}/><label className={floatingLabelCls}>Company email</label></div><p className="mt-1.5 text-[11px] leading-[16.5px] text-gray-500">For example 'you@companyname.com'</p></div>
                <div><div className="relative"><input value={password} onChange={event => setPassword(event.target.value)} type={showPassword ? "text" : "password"} placeholder=" " aria-label="Create password" className={floatingInputCls + " pr-12"}/><label className={floatingLabelCls}>Create password</label><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-indigo-600">{showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-x-5">{passwordRequirements.map(requirement => <div key={requirement.label} className={`flex items-center gap-1.5 text-[11px] ${!password ? "text-gray-500" : requirement.valid ? "text-emerald-600" : "text-rose-500"}`}><span className={`flex h-3 w-3 items-center justify-center rounded-full ${!password ? "bg-gray-300" : requirement.valid ? "bg-emerald-500" : "bg-rose-500"}`}>{password && (requirement.valid ? <Check size={8} strokeWidth={3} className="text-white"/> : <X size={8} strokeWidth={3} className="text-white"/>)}</span>{requirement.label}</div>)}</div>
                </div>
                {error && <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[11px] text-rose-600"><AlertTriangle size={13}/>{error}</div>}
                <button type="submit" disabled={loading || !onboarding.fullName || !emailValid || !passwordValid} className={primaryCls} style={primaryStyle}>{loading ? "Creating account…" : "Sign up for free"}</button>
              </div>
            </form>}

            {stage === "mobile" && (!mobileOtpSent ? <div>
              <h2 className="text-[24px] font-bold text-gray-900">Let's verify your contact number</h2>
              <p className="mb-7 mt-2 text-[13px] leading-5 text-gray-500">We'll send a one-time code to confirm your mobile number and secure your account.</p>
              <div className="space-y-5">
                <div className="flex h-[54px] overflow-hidden rounded-xl border border-[#8f949b] bg-white transition-colors focus-within:border-gray-900"><div className="relative flex shrink-0 items-center border-r border-gray-200"><select value={onboarding.phoneCountry} onChange={event => { patchOnboarding({ phoneCountry:event.target.value, mobile:"" }); setError(""); }} aria-label="Country code" className="h-full appearance-none bg-white py-0 pl-3 pr-8 text-[13px] text-gray-700 outline-none">{PHONE_COUNTRIES.map(country => <option key={country.iso} value={country.iso}>{country.flag} {country.dial}</option>)}</select><ChevronDown size={13} className="pointer-events-none absolute right-2.5 text-gray-400"/></div><div className="relative min-w-0 flex-1"><input value={onboarding.mobile} onChange={event => { patchOnboarding({ mobile:event.target.value.replace(/\D/g, "").slice(0, selectedPhoneCountry.digits) }); setError(""); }} inputMode="numeric" autoComplete="tel-national" aria-label="Mobile number" placeholder=" " className="peer h-full w-full bg-white px-4 pb-1 pt-[18px] text-[14px] text-gray-900 outline-none"/><label className="pointer-events-none absolute left-4 top-[7px] text-[11px] font-normal text-gray-500 transition-all duration-200 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-[14px] peer-focus:top-[7px] peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:text-gray-700">Mobile number</label></div></div>
                <button type="button" onClick={sendMobileOtp} disabled={loading || onboarding.mobile.length !== selectedPhoneCountry.digits} className={primaryCls} style={primaryStyle}>{loading ? "Sending OTP…" : "Send OTP"}</button>
                {error && <div role="alert" className="text-[11px] text-rose-600">{error}</div>}
              </div>
            </div> : <div>
              <h2 className="text-[24px] font-bold text-gray-900">Verify your mobile number</h2>
              <p className="mb-6 mt-2 text-[13px] leading-5 text-gray-500">OTP sent to <span className="font-semibold text-gray-700">{selectedPhoneCountry.flag} {selectedPhoneCountry.dial} {onboarding.mobile}</span>. <button type="button" onClick={() => { setMobileOtpSent(false); setOtpExpiresIn(0); setOtpDigits(Array(6).fill("")); setError(""); }} className="cursor-pointer text-[13px] font-semibold text-indigo-600 hover:text-indigo-700">Change number</button></p>
              <InlineOtpPanel idPrefix="mobile-otp" digits={otpDigits} onDigitsChange={setOtpDigits} onVerify={() => verifyOtp("mobile")} onResend={resendOtp} verifying={loading} resending={resending} resendIn={resendIn} expiresIn={otpExpiresIn} error={error}/>
            </div>)}

            {stage === "account_processing" && <div className="text-center"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-[3px] border-indigo-100 border-t-indigo-600"/><h2 className="mt-5 text-[24px] font-bold text-gray-900">Creating your business account</h2><p className="mt-2 text-[13px] text-gray-500">Securing your details and preparing the next step…</p></div>}

            {stage === "account_success" && <div className="text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50"><BadgeCheck size={29} className="text-emerald-500"/></span><h2 className="mt-5 whitespace-nowrap text-[clamp(20px,6vw,24px)] font-bold leading-9 text-gray-900">Great! You’re all set, {firstName}!</h2><p className="mt-2 text-[13px] text-gray-500">Your account is ready to go.</p><div className="mt-6 py-2 text-left lg:hidden">{timeline.map((item, index) => <div key={item.label} className="relative flex min-h-[50px] items-start gap-3 last:min-h-0">{index < timeline.length - 1 && <span className={`absolute left-[10px] top-5 h-[30px] w-px ${item.status === "done" ? "bg-emerald-300" : "bg-gray-300"}`}/>}<span className={`relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${item.status === "done" ? "border-emerald-500 bg-emerald-500 text-white" : item.status === "in_progress" ? "border-indigo-600 bg-white text-indigo-600 ring-4 ring-indigo-50" : "border-gray-300 bg-white text-gray-400"}`}>{item.status === "done" ? <Check size={11} strokeWidth={3}/> : item.status === "in_progress" ? <Clock size={10}/> : <span className="h-1.5 w-1.5 rounded-full bg-current"/>}</span><span className={`text-[12px] font-semibold ${item.status === "pending" ? "text-gray-500" : "text-gray-800"}`}>{item.label}</span></div>)}</div><button type="button" onClick={() => patchOnboarding({ stage:"business", basicInformationStatus:"in_progress" })} className={`${primaryCls} mt-7`} style={primaryStyle}>Continue</button></div>}

            {stage === "business" && <form onSubmit={submitBusiness}>
              <h2 className="mb-1 text-[24px] font-bold text-gray-900">Tell us about your business</h2><p className="mb-6 text-[13px] text-gray-500">Complete your Treflo Pay business account with a few business details.</p>
              <div className="space-y-4">
                <div className="relative"><input value={onboarding.businessName} onChange={event => patchOnboarding({ businessName:event.target.value })} placeholder=" " aria-label="Business name" className={floatingInputCls}/><label className={floatingLabelCls}>Business name</label></div>
                <div className="relative"><select value={onboarding.businessCategory} onChange={event => patchOnboarding({ businessCategory:event.target.value })} aria-label="Business category" className={`${inputCls} peer cursor-pointer appearance-none pb-1 pr-11 pt-[18px]`}><option value="" disabled>Select business category</option>{["Private limited company","Partnership","Sole proprietorship","LLP","Trust / NGO","Other"].map(option => <option key={option}>{option}</option>)}</select><label className={`${floatingLabelCls} top-[7px] translate-y-0 text-[11px] peer-focus:text-gray-700`}>Business category</label><ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"/></div>
                <div className="relative"><select value={onboarding.industry} onChange={event => patchOnboarding({ industry:event.target.value })} aria-label="Industry" className={`${inputCls} peer cursor-pointer appearance-none pb-1 pr-11 pt-[18px]`}><option value="" disabled>Select industry</option>{["Software & SaaS","E-commerce & Retail","Financial Services","Healthcare","Education & EdTech","Logistics & Supply Chain","Media & Entertainment","Travel & Hospitality","Manufacturing"].map(option => <option key={option} value={option}>{option}</option>)}</select><label className={`${floatingLabelCls} top-[7px] translate-y-0 text-[11px] peer-focus:text-gray-700`}>Industry</label><ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"/></div>
                <div className="relative"><input value={onboarding.gstin} onChange={event => patchOnboarding({ gstin:event.target.value.toUpperCase().slice(0, 15) })} placeholder=" " aria-label="GSTIN optional" className={floatingInputCls}/><label className={floatingLabelCls}>GSTIN <span className="text-gray-400">(Optional)</span></label></div>
                {error && <div role="alert" className="text-[11px] text-rose-600">{error}</div>}
                <div className="pt-1"><button type="submit" disabled={loading || !onboarding.businessName || !onboarding.businessCategory || !onboarding.industry} className={primaryCls} style={primaryStyle}>{loading ? "Saving…" : "Continue"}</button></div>
              </div>
            </form>}

            {stage === "email" && <div><h2 className="text-[24px] font-bold text-gray-900">Verify your business email</h2><p className="mb-6 mt-2 text-[13px] leading-5 text-gray-500">Enter the 6-digit code sent to <span className="font-semibold text-gray-700">{onboarding.email}</span>.</p>{loading && !emailOtpSent ? <div className="rounded-xl bg-gray-50 p-5 text-center text-[12px] text-gray-500">Sending verification code…</div> : <InlineOtpPanel idPrefix="email-otp" digits={otpDigits} onDigitsChange={setOtpDigits} onVerify={() => verifyOtp("email")} onResend={resendOtp} verifying={loading} resending={resending} resendIn={resendIn} expiresIn={otpExpiresIn} error={error}/>}</div>}

            {stage === "kyc_intro" && <div><div className="mb-7"><h2 className="text-[26px] font-bold text-gray-900">Activate your business account</h2><p className="mt-2 max-w-md text-[13px] leading-5 text-gray-500">Complete a secure business verification with Sumsub to unlock payments, payouts, settlements, and higher account limits.</p></div><div className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"><div className="border-b border-gray-100 bg-gray-50 px-5 py-4"><div className="flex items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50"><ShieldCheck size={21} className="text-indigo-600"/></span><div><p className="text-[16px] font-semibold text-gray-900">Secure, guided verification</p><p className="mt-1 text-[12px] leading-5 text-gray-500">Have your business and authorised representative details ready. Most applications take only a few minutes.</p></div></div></div><div className="space-y-4 px-5 py-5">{[
                  { icon:BadgeCheck, title:"Verify your business identity", description:"Confirm legal business and representative details." },
                  { icon:ShieldCheck, title:"Keep your information protected", description:"Your verification data is handled securely by Sumsub." },
                  { icon:WalletCards, title:"Activate payments and payouts", description:"Verification unlocks your business account and eligible services." },
                ].map(({icon:Icon,title,description}) => <div key={title} className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50"><Icon size={17} className="text-indigo-600"/></span><div><p className="text-[13px] font-semibold text-gray-800">{title}</p><p className="mt-0.5 text-[11px] leading-4 text-gray-500">{description}</p></div></div>)}</div><div className="border-t border-gray-100 px-5 py-3"><button type="button" onClick={() => setWhyKycOpen(true)} className="text-[12px] font-semibold text-indigo-600 hover:text-indigo-700">Why is this needed?</button></div></div><button type="button" onClick={launchSumsub} className={primaryCls} style={primaryStyle}>Continue to KYC <ChevronRight size={14} className="ml-1 inline"/></button><p className="mt-5 text-center text-[10px] text-gray-400">Identity verification is securely provided by <a href="https://sumsub.com/" target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">Sumsub</a>.</p></div>}

            {stage === "kyc_external" && <div className="text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50"><ShieldCheck size={26} className="text-indigo-600"/></span><h2 className="mt-5 text-[24px] font-bold text-gray-900">KYC verification in progress</h2><p className="mx-auto mt-2 max-w-sm text-[13px] leading-5 text-gray-500">{sumsubLaunched ? "Complete the secure Sumsub verification, then return here. You can use the dashboard while verification is reviewed." : "Your verification can be resumed from the dashboard."}</p><button type="button" onClick={() => continueToDashboard("in_progress")} className={`${primaryCls} mt-6`} style={primaryStyle}>Continue to dashboard</button></div>}
          </div>
        </main>
        {stage === "account" && <LegalLinks className="pb-[22px]"/>}
      </div>
      <WhyKycDialog open={whyKycOpen} onClose={() => setWhyKycOpen(false)}/>
      <SumsubKycModal open={kycModalOpen} onExit={exitSumsub}/>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────────────────────────

export default function App() {
  const [authScreen, setAuthScreen] = useState<AuthScreen | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedAuth = params.get("auth");
    if (normalizeKycStatus(params.get("kyc_status") || params.get("sumsubResult"))) return "signup";
    if (requestedAuth === "login" || requestedAuth === "signup" || requestedAuth === "forgot") return requestedAuth;
    return localStorage.getItem("treflopay_session") === "1" ? null : "login";
  });
  const [page, setPage] = useState<PageId>(() =>
    new URLSearchParams(window.location.search).get("page") === "on-off-ramp"
      ? "on-off-ramp"
      : "dashboard"
  );
  const [settingsView, setSettingsView] = useState<SettingsView>("overview");
  const [settingsNavigationKey, setSettingsNavigationKey] = useState(0);
  const [selectedReport, setSelectedReport] = useState<ReportType>("transactions");
  const [selectedBatch, setSelectedBatch] = useState<typeof BULK_BATCHES[number]>(BULK_BATCHES[0]);
  const [isDark, setIsDark] = useState(() => localStorage.getItem(THEME_STORAGE_KEY) === "dark");
  const [onboardingState, setOnboardingState] = useState<OnboardingState>(() => readOnboardingState());
  const [kycDismissed, setKycDismissed] = useState(() => sessionStorage.getItem("treflopay_kyc_dismissed") === "1");
  const [globalKycModalOpen, setGlobalKycModalOpen] = useState(false);
  const [walletBalance, setWalletBalance] = useState(1245250);
  const [pageLoading, setPageLoading] = useState(true);
  const kycVerified = onboardingState.kycStatus === "completed";
  const isInitialAccount = localStorage.getItem("treflopay_new_account") === "1";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    if (authScreen) return;
    setPageLoading(true);
    const connection = (navigator as Navigator & { connection?: { effectiveType?: string; saveData?: boolean } }).connection;
    const slowConnection = connection?.saveData || connection?.effectiveType === "slow-2g" || connection?.effectiveType === "2g";
    const timer = window.setTimeout(() => setPageLoading(false), slowConnection ? 1100 : 460);
    return () => window.clearTimeout(timer);
  }, [page, settingsNavigationKey, selectedReport, authScreen]);

  function toggleTheme() {
    setIsDark(current => {
      const next = !current;
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
      return next;
    });
  }

  function handleLogin(kycStatus?: KycStatus) {
    localStorage.setItem("treflopay_session", "1");
    sessionStorage.removeItem("treflopay_kyc_dismissed");
    if (kycStatus) {
      localStorage.setItem("treflopay_new_account", "1");
      const nextOnboarding = updateStoredOnboardingState({ stage:"dashboard", kycStatus });
      setOnboardingState(nextOnboarding);
    } else {
      setOnboardingState(readOnboardingState());
    }
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.delete("auth");
    nextUrl.searchParams.delete("kyc_status");
    nextUrl.searchParams.delete("sumsubResult");
    nextUrl.searchParams.delete("resetOnboarding");
    window.history.replaceState({}, "", `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`);
    setKycDismissed(false);
    setAuthScreen(null);
  }
  function handleLogout() {
    localStorage.removeItem("treflopay_session");
    localStorage.removeItem("treflopay_new_account");
    localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    sessionStorage.removeItem("treflopay_kyc_dismissed");
    setOnboardingState({ ...DEFAULT_ONBOARDING_STATE });
    setKycDismissed(false);
    setAuthScreen("login");
  }
  function startNewSignup() {
    localStorage.removeItem("treflopay_session");
    localStorage.removeItem("treflopay_new_account");
    localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    sessionStorage.removeItem("treflopay_kyc_dismissed");
    setOnboardingState({ ...DEFAULT_ONBOARDING_STATE });
    setKycDismissed(false);
    setAuthScreen("signup");
  }
  function addAnotherAccount() {
    setAuthScreen("login");
  }
  function dismissKycNudge() {
    sessionStorage.setItem("treflopay_kyc_dismissed", "1");
    setKycDismissed(true);
  }
  function openKycModal() {
    const next = updateStoredOnboardingState({ stage:"dashboard", kycStatus:"in_progress" });
    setOnboardingState(next);
    setGlobalKycModalOpen(true);
  }
  function closeKycModal(status: KycStatus) {
    const next = updateStoredOnboardingState({ stage:"dashboard", kycStatus:status });
    setOnboardingState(next);
    setGlobalKycModalOpen(false);
  }
  function handlePageChange(nextPage: PageId) {
    if (nextPage === "settings") {
      setSettingsView("overview");
      setSettingsNavigationKey(current => current + 1);
    }
    setPage(nextPage);
  }
  function openSettingsView(view: SettingsView) {
    setSettingsView(view);
    setSettingsNavigationKey(current => current + 1);
    setPage("settings");
  }

  const themeStyle = isDark
    ? {}
    : Object.fromEntries(Object.entries(LIGHT_VARS)) as React.CSSProperties;

  const authContent = authScreen === "login"
    ? <LoginPage onLogin={handleLogin} onSignup={startNewSignup} onForgot={() => setAuthScreen("forgot")} />
    : authScreen === "forgot"
      ? <ForgotPasswordPage onBack={() => setAuthScreen("login")} />
      : authScreen === "signup"
        ? <SignupFlowPage onLogin={() => setAuthScreen("login")} onComplete={handleLogin} />
        : null;

  if (authContent) return (
    <ThemeCtx.Provider value={{ isDark }}>
      <div className={`auth-theme ${isDark ? "auth-theme--dark" : "auth-theme--light"}`} style={{ fontFamily:"'Geist',sans-serif", ...themeStyle, backgroundColor:"var(--background)", color:"var(--foreground)" }}>
        {authContent}
      </div>
    </ThemeCtx.Provider>
  );

  const PAGES: Record<PageId, React.ReactNode> = {
    dashboard:      <DashboardPage onViewAllTransactions={(tab) => setPage(tab === "payin" ? "payin" : "payouts")} isInitialAccount={isInitialAccount} kycStatus={onboardingState.kycStatus} onCompleteKyc={openKycModal} />,
    wallet:         <WalletPage balance={walletBalance} onAddMoney={() => setPage("wallet-add-money")} />,
    "wallet-add-money": <AddMoneyPage currentBalance={walletBalance} onComplete={addedAmount => setWalletBalance(balance => balance + addedAmount)} onBack={() => setPage("wallet")} />,
    "on-off-ramp":  <OnOffRampPage />,
    payin:          <PayinPage />,
    payments:       <PaymentsPage />,
    transactions:   <TransactionsPage />,
    customers:      <CustomersPage />,
    "payment-links":<PaymentLinksPage />,
    "qr-payments":  <QRPaymentsPage />,
    "bulk-payout":  <BulkPayoutPage onCreate={() => setPage("bulk-payout-new")} onView={(batch) => { setSelectedBatch(batch); setPage("bulk-payout-detail"); }} />,
    "bulk-payout-new": <NewBulkPayoutPage onBack={() => setPage("bulk-payout")} />,
    "bulk-payout-detail": <BulkPayoutDetailPage batch={selectedBatch} onBack={() => setPage("bulk-payout")} />,
    refunds:        <RefundsPage />,
    settlements:    <SettlementsPage />,
    payouts:        <PayoutsPage />,
    reports:        <ReportsPage openReport={(type) => { setSelectedReport(type); setPage("report-detail"); }} />,
    "report-detail": <IndividualReportPage reportType={selectedReport} onBack={() => setPage("reports")} />,
    analytics:      <AnalyticsPage />,
    "api-keys":     <APIKeysPage />,
    "webhooks-ip":  <WebhooksIPPage />,
    developers:     <DevelopersPage />,
    team:           <TeamPage />,
    settings:       <SettingsExperiencePage initialView={settingsView} navigationKey={settingsNavigationKey} kycStatus={onboardingState.kycStatus} onOpenKyc={openKycModal} isDark={isDark} onToggleTheme={toggleTheme} />,
    help:           <HelpSupportPage />,
  };

  return (
    <ThemeCtx.Provider value={{ isDark }}>
      <div
        className="treflo-app flex h-dvh overflow-hidden"
        style={{ fontFamily:"'Geist',sans-serif", ...themeStyle, backgroundColor:"var(--background)", color:"var(--foreground)" }}
      >
        <Sidebar active={page} setActive={handlePageChange} onLogout={handleLogout} onAddAccount={addAnotherAccount} />
        <div className="relative flex-1 flex flex-col min-w-0 overflow-hidden">
          <TopNav isDark={isDark} activePage={page} setActivePage={handlePageChange} openSettingsView={openSettingsView} onLogout={handleLogout} onAddAccount={addAnotherAccount} />
          {pageLoading ? <PageDataSkeleton/> : <PageMotion motionKey={`${page}-${settingsNavigationKey}-${selectedReport}`}>{PAGES[page]}</PageMotion>}
        </div>

        {!kycVerified && !kycDismissed && !isInitialAccount && page !== "dashboard" && page !== "on-off-ramp" && (
          <KYCToast
            onDismiss={dismissKycNudge}
            onComplete={openKycModal}
          />
        )}

        <AskDex />
        <SumsubKycModal open={globalKycModalOpen} onExit={closeKycModal}/>
      </div>
    </ThemeCtx.Provider>
  );
}
