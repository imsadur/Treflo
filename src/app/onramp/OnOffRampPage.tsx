import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Building2,
  Check,
  ChevronRight,
  Clock,
  Coins,
  Copy,
  CreditCard,
  Download,
  FileText,
  Info,
  Landmark,
  Menu,
  RefreshCw,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import inrMark from "../../assets/onramp/inr.png";
import usdtMark from "../../assets/onramp/usdt.png";
import usdcMark from "../../assets/onramp/usdc.png";
import ethMark from "../../assets/onramp/eth.png";
import btcMark from "../../assets/onramp/btc.png";
import trefloPayDarkLogo from "../../../trefloPayLogo.svg";
import trefloPayLightLogo from "../../../trefloPayLogo_LM.svg";

type Mode = "buy" | "sell";
type Step = "quote" | "review" | "transfer" | "processing" | "success";
type AssetCode = "USDT" | "USDC" | "ETH" | "BTC";
type NetworkCode = "BEP20" | "ERC20" | "Polygon" | "TRC20" | "Bitcoin";
type RampView = "account" | "buy" | "sell" | "orders" | "order-detail" | "help";
type OrderStatus = "Completed" | "Processing" | "Failed";
type VerificationStatus = "verified" | "pending" | "rejected";

type RampOrder = {
  id: string;
  mode: "Buy" | "Sell";
  asset: AssetCode;
  cryptoAmount: string;
  fiatAmount: string;
  historyAmount: string;
  status: OrderStatus;
  time: string;
  date: string;
  group: "Today" | "Yesterday" | "Earlier";
  paymentMethod: string;
  network: NetworkCode;
  fees: string;
};

type Asset = {
  code: AssetCode;
  name: string;
  buyRate: number;
  sellRate: number;
  networks: NetworkCode[];
};

const ASSETS: Asset[] = [
  { code:"USDT", name:"Tether", buyRate:105, sellRate:93, networks:["BEP20"] },
  { code:"USDC", name:"USD Coin", buyRate:104.5, sellRate:92.5, networks:["BEP20"] },
  { code:"ETH", name:"Ethereum", buyRate:305000, sellRate:296400, networks:["BEP20"] },
  { code:"BTC", name:"Bitcoin", buyRate:8900000, sellRate:8720000, networks:["BEP20"] },
];

const COINGECKO_IDS: Record<AssetCode, string> = {
  USDT:"tether",
  USDC:"usd-coin",
  ETH:"ethereum",
  BTC:"bitcoin",
};

const ASSET_MARKS: Record<AssetCode, string> = {
  USDT:usdtMark,
  USDC:usdcMark,
  ETH:ethMark,
  BTC:btcMark,
};

const SAVED_WALLETS = [
  { id:"treasury", label:"Treasury wallet", address:"0x742d35Cc6634C0532925a3b844Bc454e4438f44e", meta:"Used 4 days ago" },
  { id:"operations", label:"Operations wallet", address:"0x5F0A77b917E312b25B0C5e8D58FC9b1d4E0f8A21", meta:"Used 3 weeks ago" },
];

const RECENT_ORDERS: RampOrder[] = [
  { id:"TZ8841205", mode:"Buy", asset:"USDT", cryptoAmount:"5.95 USDT", fiatAmount:"₹630.00", historyAmount:"+5.95 USDT", status:"Completed", time:"10:42 AM", date:"04 Aug, 10:42 AM", group:"Today", paymentMethod:"VPA · payments@ardourlabs", network:"BEP20", fees:"₹4.21" },
  { id:"TZ8841168", mode:"Sell", asset:"USDT", cryptoAmount:"6.75 USDT", fiatAmount:"₹625.79", historyAmount:"+₹625.79", status:"Completed", time:"09:10 AM", date:"04 Aug, 09:10 AM", group:"Today", paymentMethod:"HDFC Bank · •••• 4821", network:"BEP20", fees:"₹7.80" },
  { id:"TZ8804281", mode:"Buy", asset:"USDT", cryptoAmount:"12.40 USDT", fiatAmount:"₹1,302.00", historyAmount:"+12.40 USDT", status:"Processing", time:"06:05 PM", date:"03 Aug, 06:05 PM", group:"Yesterday", paymentMethod:"VPA · payments@ardourlabs", network:"BEP20", fees:"₹8.24" },
  { id:"TZ8798312", mode:"Buy", asset:"USDT", cryptoAmount:"2.10 USDT", fiatAmount:"₹221.50", historyAmount:"₹221.50", status:"Failed", time:"11:22 AM", date:"03 Aug, 11:22 AM", group:"Yesterday", paymentMethod:"Payment declined by bank", network:"BEP20", fees:"₹0.00" },
];

function formatINR(value: number, maximumFractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits,
  }).format(Number.isFinite(value) ? value : 0);
}

function formatCrypto(value: number, asset: AssetCode) {
  const digits = asset === "BTC" || asset === "ETH" ? 6 : 2;
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: Math.min(2, digits),
  }).format(Math.max(0, Number.isFinite(value) ? value : 0));
}

function truncateAddress(address: string) {
  return `${address.slice(0, 8)}…${address.slice(-6)}`;
}

function AssetMark({ code }: { code: AssetCode }) {
  return <img src={ASSET_MARKS[code]} alt={`${code} logo`} className="h-8 w-8 flex-shrink-0 object-contain"/>;
}

function StatusBadge({ status }: { status: string }) {
  const style = status === "Completed"
    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
    : status === "Processing"
      ? "border-indigo-500/20 bg-indigo-500/10 text-indigo-500"
      : "border-rose-500/20 bg-rose-500/10 text-rose-500";
  return <span className={`status-tag ${style}`}>{status}</span>;
}

export function OnOffRampPage() {
  const [mode, setMode] = useState<Mode>("buy");
  const [step, setStep] = useState<Step>("quote");
  const [assetCode, setAssetCode] = useState<AssetCode>("USDT");
  const [network, setNetwork] = useState<NetworkCode>("BEP20");
  const [fiatAmount, setFiatAmount] = useState("1000");
  const [cryptoAmount, setCryptoAmount] = useState("250");
  const [showFees, setShowFees] = useState(false);
  const [walletAddress, setWalletAddress] = useState(SAVED_WALLETS[0].address);
  const [selectedWallet, setSelectedWallet] = useState(SAVED_WALLETS[0].id);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [quoteAge, setQuoteAge] = useState(42);
  const [view, setView] = useState<RampView>("buy");
  const [selectedOrder, setSelectedOrder] = useState<RampOrder | null>(null);
  const [processingPhase, setProcessingPhase] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(true);
  const [walletSheetOpen, setWalletSheetOpen] = useState(false);
  const [liveRates, setLiveRates] = useState<Record<AssetCode, number>>(() => Object.fromEntries(ASSETS.map(item => [item.code, item.buyRate])) as Record<AssetCode, number>);
  const [rateStatus, setRateStatus] = useState<"loading" | "live" | "fallback">("loading");
  const [walletBalance, setWalletBalance] = useState(20500);
  const [assetBalances, setAssetBalances] = useState<Record<AssetCode, number>>({ USDT:250, USDC:125, ETH:0.85, BTC:0.025 });
  const [kycStatus] = useState<VerificationStatus>("verified");
  const [kybStatus, setKybStatus] = useState<VerificationStatus>("pending");
  const [documentsRequired, setDocumentsRequired] = useState(true);

  const asset = ASSETS.find(item => item.code === assetCode) ?? ASSETS[0];
  const spotRate = liveRates[assetCode] || asset.buyRate;
  const rate = mode === "sell" ? spotRate * 0.99 : spotRate;
  const parsedFiat = Number(fiatAmount.replace(/,/g, "")) || 0;
  const parsedCrypto = Number(cryptoAmount.replace(/,/g, "")) || 0;
  const platformFee = mode === "buy" ? Math.max(2, parsedFiat * 0.0025) : Math.max(2, parsedCrypto * rate * 0.0025);
  const gatewayFee = mode === "buy" ? Math.max(2, parsedFiat * 0.0025) : 0;
  const tdsFee = mode === "sell" ? parsedCrypto * rate * 0.01 : 0;
  const networkFeeFiat = 10;
  const networkFeeCrypto = rate > 0 ? networkFeeFiat / rate : 0;
  const cryptoReceived = Math.max(0, (parsedFiat - platformFee - gatewayFee - networkFeeFiat) / rate);
  const fiatReceived = Math.max(0, parsedCrypto * rate - platformFee - tdsFee);
  const totalFees = mode === "buy" ? platformFee + gatewayFee + networkFeeFiat : platformFee + tdsFee + networkFeeFiat;
  const hasLowBalance = mode === "buy" && parsedFiat > walletBalance;
  const availableCrypto = assetBalances[assetCode];
  const hasLowCryptoBalance = mode === "sell" && parsedCrypto > availableCrypto;
  const hasNoAmount = mode === "buy" ? parsedFiat <= 0 : parsedCrypto <= 0;
  const activeVpa = "121virtualpayid@HDFC";
  const currentOrder: RampOrder = {
    id:"TZ8841283",
    mode: mode === "buy" ? "Buy" : "Sell",
    asset:assetCode,
    cryptoAmount:`${formatCrypto(mode === "buy" ? cryptoReceived : parsedCrypto, assetCode)} ${assetCode}`,
    fiatAmount:mode === "buy" ? formatINR(parsedFiat) : formatINR(fiatReceived),
    historyAmount:mode === "buy" ? `+${formatCrypto(cryptoReceived, assetCode)} ${assetCode}` : `+${formatINR(fiatReceived)}`,
    status:"Completed",
    time:"Just now",
    date:"04 Aug, 10:42 AM",
    group:"Today",
    paymentMethod:`VPA · ${activeVpa}`,
    network,
    fees:formatINR(totalFees),
  };
  const visibleOrders = step === "success" ? [currentOrder, ...RECENT_ORDERS] : RECENT_ORDERS;
  const detailOrder = selectedOrder ?? RECENT_ORDERS[0];

  const quoteError = useMemo(() => {
    if (mode === "buy") {
      if (!parsedFiat) return "Enter an amount to continue.";
      if (parsedFiat < 500) return "Minimum purchase amount is ₹500.";
      if (parsedFiat > 50000) return "Maximum purchase amount for this transaction is ₹50,000.";
    } else {
      if (!parsedCrypto) return "Enter an amount to continue.";
      if (fiatReceived < 500) return `Minimum payout is ₹500. Increase the ${assetCode} amount.`;
      if (fiatReceived > 200000) return "Maximum payout for this transaction is ₹2,00,000.";
    }
    return "";
  }, [assetCode, fiatReceived, mode, parsedCrypto, parsedFiat]);

  useEffect(() => {
    const timer = window.setInterval(() => setQuoteAge(age => age > 0 ? age - 1 : 0), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    void refreshQuote();
    const timer = window.setInterval(() => void refreshQuote(false), 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (step !== "processing") return;
    setProcessingPhase(1);
    const second = window.setTimeout(() => setProcessingPhase(2), 1100);
    const third = window.setTimeout(() => setProcessingPhase(3), 2200);
    const complete = window.setTimeout(() => {
      if (mode === "buy") setWalletBalance(current => Math.max(0, current - parsedFiat));
      else setAssetBalances(current => ({ ...current, [assetCode]:Math.max(0, current[assetCode] - parsedCrypto) }));
      setStep("success");
    }, 3400);
    return () => { window.clearTimeout(second); window.clearTimeout(third); window.clearTimeout(complete); };
  }, [step]);

  function resetFlow(nextMode: Mode = mode) {
    setMode(nextMode);
    setView(nextMode);
    setStep("quote");
    setError("");
    setShowFees(false);
    setQuoteAge(42);
    setProcessingPhase(1);
    setSelectedOrder(null);
    if (nextMode === "buy") {
      setFiatAmount("1000");
    } else {
      setCryptoAmount("250");
    }
  }

  function openView(nextView: RampView) {
    setMenuOpen(false);
    setView(nextView);
    if (nextView === "orders") setSelectedOrder(null);
    if (nextView === "buy" || nextView === "sell") resetFlow(nextView);
  }

  function openOrder(order: RampOrder) {
    setSelectedOrder(order);
    setView("order-detail");
  }

  function openOrderHistory(order?: RampOrder) {
    setSelectedOrder(order ?? null);
    setMenuOpen(false);
    setView("orders");
  }

  function downloadReceipt(order: RampOrder) {
    const receipt = [
      "Treflo Pay · Order receipt",
      `Order ID: ${order.id}`,
      `Status: ${order.status}`,
      `Type: ${order.mode}`,
      `Asset amount: ${order.cryptoAmount}`,
      `Fiat amount: ${order.fiatAmount}`,
      `Date: ${order.date}`,
      `Payment method: ${order.paymentMethod}`,
      `Network: ${order.network}`,
      `Total fees: ${order.fees}`,
    ].join("\n");
    const url = URL.createObjectURL(new Blob([receipt], { type:"text/plain" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `treflo-order-${order.id}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function changeAsset(nextCode: AssetCode) {
    const nextAsset = ASSETS.find(item => item.code === nextCode) ?? ASSETS[0];
    setAssetCode(nextCode);
    setNetwork(nextAsset.networks[0]);
    setQuoteAge(42);
    setError("");
  }

  async function refreshQuote(showLoading = true) {
    if (showLoading) setRateStatus("loading");
    try {
      const ids = Object.values(COINGECKO_IDS).join(",");
      const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=inr`);
      if (!response.ok) throw new Error("Price service unavailable");
      const prices = await response.json() as Record<string, { inr?: number }>;
      const nextRates = Object.fromEntries(Object.entries(COINGECKO_IDS).map(([code, id]) => [code, prices[id]?.inr])) as Record<AssetCode, number | undefined>;
      if (Object.values(nextRates).some(value => !value)) throw new Error("Incomplete price response");
      setLiveRates(nextRates as Record<AssetCode, number>);
      setRateStatus("live");
      setQuoteAge(42);
      setError("");
    } catch {
      setRateStatus("fallback");
    }
  }

  function nextFromQuote() {
    if (quoteError) {
      setError(quoteError);
      return;
    }
    if (!quoteAge) {
      setError("This quote expired. Refresh it before continuing.");
      return;
    }
    if (mode === "buy") {
      const validWallet = /^0x[a-fA-F0-9]{40}$/.test(walletAddress.trim());
      if (!validWallet) {
        setError("Choose a valid BEP20 destination wallet.");
        return;
      }
      setError("");
      setStep("review");
      return;
    }
    setError("");
    setStep("review");
  }

  function confirmOrder() {
    setError("");
    setStep(mode === "buy" ? "processing" : "transfer");
  }

  function addBalance() {
    setWalletBalance(Math.max(walletBalance, parsedFiat));
    setError("");
  }

  function buyWithAvailableBalance() {
    if (walletBalance < 500) {
      setError("Add at least ₹500 to place a buy order.");
      return;
    }
    setFiatAmount(String(walletBalance));
    setError("");
    setStep("review");
  }

  function addCryptoBalance() {
    setAssetBalances(current => ({ ...current, [assetCode]:Math.max(current[assetCode], parsedCrypto) }));
    setError("");
  }

  function sellWithAvailableBalance() {
    if (availableCrypto <= 0) {
      setError(`Add ${assetCode} to continue.`);
      return;
    }
    setCryptoAmount(String(availableCrypto));
    setError("");
    setStep("review");
  }

  async function copy(value: string, key: string) {
    await navigator.clipboard.writeText(value);
    setCopied(key);
    window.setTimeout(() => setCopied(""), 1600);
  }

  function goBack() {
    setError("");
    if (step === "review") setStep("quote");
    else if (step === "transfer") setStep("review");
  }

  const primaryLabel = mode === "buy" ? "Confirm & Buy" : "Confirm & Sell";
  const primaryActionClass = mode === "sell"
    ? "bg-gradient-to-br from-rose-500 to-red-600 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose-500/20 active:translate-y-0"
    : "bg-gradient-to-br from-indigo-500 to-violet-600 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/20 active:translate-y-0";
  const flowBarTitle = view === "buy" || view === "sell"
    ? step === "review"
      ? "Review order"
      : step === "transfer"
        ? "Complete transfer"
      : step === "processing"
        ? "Order status"
        : step === "success"
          ? "Order confirmed"
          : null
    : null;
  const pageTitle = view === "order-detail"
    ? "Order details"
    : flowBarTitle ?? ({ account:"My Account", buy:"Buy crypto", sell:"Sell crypto", orders:"Order history", help:"Help & Support" } as const)[view as Exclude<RampView, "order-detail">];
  const showBackNavigation = view === "order-detail" || Boolean(flowBarTitle);
  const showHomeLogo = (view === "buy" || view === "sell") && step === "quote";
  const detailTone = detailOrder.status === "Failed" ? "rose" : detailOrder.mode === "Sell" ? "rose" : "indigo";
  const detailHeadline = detailOrder.status === "Failed"
    ? "Order failed"
    : detailOrder.status === "Processing"
      ? "Order in progress"
      : detailOrder.mode === "Buy" ? `${detailOrder.asset} credited` : "INR credited";

  return (
    <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-muted/35 p-4 sm:p-6">
      {!modalOpen && (
        <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500"><Coins size={20}/></span>
          <h1 className="mt-4 text-[18px] font-semibold text-foreground">On / Off Ramp</h1>
          <p className="mt-2 text-[11px] leading-5 text-muted-foreground">Buy or sell digital assets through Ardour Labs.</p>
          <button type="button" onClick={() => setModalOpen(true)} className="mt-5 h-10 rounded-xl bg-indigo-500 px-5 text-[12px] font-medium text-white hover:bg-indigo-400">Open ramp</button>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/45 p-0 backdrop-blur-[2px] sm:p-5">
          <section className="relative flex h-full w-full flex-col overflow-hidden bg-card shadow-2xl sm:h-[min(894px,calc(100vh-40px))] sm:max-w-[480px] sm:rounded-[24px] sm:border sm:border-border" style={{ fontFamily:"'Geist', sans-serif" }}>
            <header className="relative z-30 flex h-[86px] flex-shrink-0 items-center justify-between bg-card px-6">
              {showBackNavigation ? (
                <>
                  <button
                    type="button"
                    onClick={() => view === "order-detail" ? setView("orders") : step === "success" ? resetFlow(mode) : step === "processing" ? setStep("review") : goBack()}
                    aria-label="Go back"
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-foreground hover:bg-muted/50"
                  >
                    <ArrowLeft size={22}/>
                  </button>
                  <h1 className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[18px] font-semibold text-foreground">{pageTitle}</h1>
                  <span className="h-10 w-10"/>
                </>
              ) : (
                <>
                  <button type="button" onClick={() => setMenuOpen(open => !open)} aria-label="Open menu" className="flex h-9 w-9 items-center justify-center rounded-xl text-foreground hover:bg-muted/50">
                    {menuOpen ? <X size={17}/> : <Menu size={18}/>}
                  </button>
                  {showHomeLogo ? (
                    <div className="absolute left-1/2 -translate-x-1/2" aria-label="Treflo Pay">
                      <img src={trefloPayLightLogo} alt="Treflo Pay" className="h-[42px] w-[80px] object-contain dark:hidden"/>
                      <img src={trefloPayDarkLogo} alt="Treflo Pay" className="hidden h-[42px] w-[80px] object-contain dark:block"/>
                    </div>
                  ) : (
                    <h1 className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[18px] font-semibold text-foreground">{pageTitle}</h1>
                  )}
                  <button type="button" onClick={() => { setMenuOpen(false); setModalOpen(false); }} aria-label="Close ramp" className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted/50 hover:text-foreground"><X size={17}/></button>
                </>
              )}
            </header>

            <AnimatePresence>
              {menuOpen && (
              <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} className="absolute inset-x-0 bottom-0 top-[86px] z-20 bg-slate-950/35 backdrop-blur-[1px]" onClick={() => setMenuOpen(false)}>
                <motion.nav initial={{ x:-32, opacity:0 }} animate={{ x:0, opacity:1 }} exit={{ x:-24, opacity:0 }} transition={{ duration:0.22, ease:"easeOut" }} className="flex h-full w-[84%] max-w-[330px] flex-col border-r border-border bg-card px-5 pb-5 pt-4 shadow-2xl" onClick={event => event.stopPropagation()}>
                  <button type="button" onClick={() => openView("account")} className="mb-6 w-full rounded-2xl border border-border bg-muted/30 p-4 text-left transition-all hover:border-indigo-500/30 hover:bg-indigo-500/[0.05] active:scale-[0.99]">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500 text-[15px] font-bold text-white">AL</span>
                      <div className="min-w-0 flex-1"><p className="truncate text-[14px] font-semibold text-foreground">Ardour Labs Pvt. Ltd.</p><p className="mt-0.5 text-[11px] text-muted-foreground">Business account</p></div>
                      <ChevronRight size={18} className="flex-shrink-0 text-muted-foreground"/>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2"><VerificationBadge label="KYC" status={kycStatus}/><VerificationBadge label="KYB" status={kybStatus}/></div>
                  </button>
                  <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Menu</p>
                  <div className="space-y-1.5">
                    {([
                      ["buy","Buy",CreditCard],
                      ["sell","Sell",Landmark],
                      ["orders","Orders",FileText],
                    ] as [RampView, string, typeof Building2][]).map(([id,label,Icon]) => (
                      <button key={id} type="button" onClick={() => openView(id)} className={`flex h-[52px] w-full items-center gap-3 rounded-xl px-3 text-left text-[14px] font-medium transition-all ${view === id ? "bg-indigo-500/10 text-indigo-600" : "text-foreground hover:bg-muted/50"}`}>
                        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${view === id ? "bg-indigo-500 text-white" : "bg-muted text-muted-foreground"}`}><Icon size={18}/></span><span className="flex-1">{label}</span><ChevronRight size={17} className={view === id ? "text-indigo-500" : "text-muted-foreground"}/>
                      </button>
                    ))}
                  </div>
                  <div className="mt-auto rounded-xl bg-muted/35 p-3"><p className="text-[11px] leading-4 text-muted-foreground">Need help with an order?</p><button type="button" onClick={() => openView("help")} className="mt-1.5 text-[13px] font-semibold text-indigo-500">Contact support</button></div>
                </motion.nav>
              </motion.div>
              )}
            </AnimatePresence>

            <main className="min-h-0 flex-1 overflow-y-auto bg-card" style={{ scrollbarWidth:"thin" }}>
              {(view === "buy" || view === "sell") && (
                <div className="min-h-full">
              {step === "quote" && (
                <div className="flex min-h-full flex-col px-6 pb-6 sm:px-9">
                  <div className="mx-auto grid h-12 w-[286px] grid-cols-2 rounded-full bg-muted p-[3px]">
                    {(["buy","sell"] as Mode[]).map(item => (
                      <button key={item} type="button" onClick={() => resetFlow(item)} className={`rounded-full text-[16px] font-medium transition-colors ${mode === item ? item === "sell" ? "bg-rose-500 text-white shadow-sm" : "bg-indigo-500 text-white shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{item === "buy" ? "Buy" : "Sell"}</button>
                    ))}
                  </div>

                  <div className="mt-6 space-y-5">
                    <div>
                      <label className="mb-2 block text-[14px] font-medium text-foreground">{mode === "buy" ? "You pay" : "You sell"}</label>
                      <div className="flex h-[78px] items-center rounded-xl border border-[#8f949b] bg-white px-4 transition-colors duration-200 focus-within:border-gray-900 dark:border-input dark:bg-card dark:focus-within:border-foreground">
                        <input
                          value={mode === "buy" ? fiatAmount : cryptoAmount}
                          onChange={event => {
                            const cleaned = event.target.value.replace(/[^\d.]/g, "");
                            const [whole, ...decimal] = cleaned.split(".");
                            const value = decimal.length ? `${whole}.${decimal.join("")}` : whole;
                            mode === "buy" ? setFiatAmount(value) : setCryptoAmount(value);
                            setQuoteAge(42);
                            setError("");
                          }}
                          inputMode="decimal"
                          aria-label={mode === "buy" ? "INR amount to pay" : `${assetCode} amount to sell`}
                          placeholder="0.00"
                          className="min-w-0 flex-1 bg-transparent text-[26px] font-semibold text-gray-950 outline-none placeholder:text-gray-400 dark:text-foreground dark:placeholder:text-muted-foreground"
                        />
                        {mode === "buy" ? (
                          <span className="flex items-center gap-2 rounded-full bg-muted px-3 py-2.5 text-[14px] font-medium text-foreground"><img src={inrMark} alt="" className="h-[18px] w-[18px]"/>INR</span>
                        ) : (
                          <label className="flex items-center gap-2 rounded-full bg-muted px-3 py-2.5"><img src={ASSET_MARKS[assetCode]} alt="" className="h-[18px] w-[18px] object-contain"/><select value={assetCode} onChange={event => changeAsset(event.target.value as AssetCode)} className="bg-transparent text-[14px] font-medium text-foreground outline-none">{ASSETS.map(item => <option key={item.code}>{item.code}</option>)}</select></label>
                        )}
                      </div>
                      {hasLowBalance && (
                        <div className="mt-2 flex items-start gap-1.5 text-[12px] leading-5 text-amber-600 dark:text-amber-400">
                          <AlertTriangle size={15} className="mt-0.5 flex-shrink-0"/>
                          <span>Low balance. Add {formatINR(parsedFiat - walletBalance)} or buy with your available {formatINR(walletBalance)}.</span>
                        </div>
                      )}
                      {hasLowCryptoBalance && (
                        <div className="mt-2 flex items-start gap-1.5 text-[12px] leading-5 text-amber-600 dark:text-amber-400">
                          <AlertTriangle size={15} className="mt-0.5 flex-shrink-0"/>
                          <span>Low {assetCode} balance. You have {formatCrypto(availableCrypto, assetCode)} {assetCode} available.</span>
                        </div>
                      )}
                      {mode === "sell" && !hasLowCryptoBalance && !hasNoAmount && <p className="mt-2 text-[11px] text-muted-foreground">Available balance: {formatCrypto(availableCrypto, assetCode)} {assetCode}</p>}
                      {hasNoAmount && <p className="mt-2 text-[11px] text-muted-foreground">Enter amount to continue</p>}
                    </div>

                    <div>
                      <label className="mb-2 block text-[14px] font-medium text-foreground">You get</label>
                      <div className="flex h-[78px] items-center rounded-xl border border-[#8f949b] bg-white px-4 transition-colors duration-200 dark:border-input dark:bg-card">
                        <output aria-live="polite" aria-label="Calculated amount you receive" className="min-w-0 flex-1 text-[26px] font-semibold text-gray-950 dark:text-foreground">{mode === "buy" ? formatCrypto(cryptoReceived, assetCode) : formatINR(fiatReceived, 0)}</output>
                        {mode === "buy" ? (
                          <label className="flex items-center gap-2 rounded-full bg-muted px-3 py-2.5"><img src={ASSET_MARKS[assetCode]} alt="" className="h-[18px] w-[18px] object-contain"/><select value={assetCode} onChange={event => changeAsset(event.target.value as AssetCode)} className="bg-transparent text-[14px] font-medium text-foreground outline-none">{ASSETS.map(item => <option key={item.code}>{item.code}</option>)}</select></label>
                        ) : (
                          <span className="flex items-center gap-2 rounded-full bg-muted px-3 py-2.5 text-[14px] font-medium text-foreground"><img src={inrMark} alt="" className="h-[18px] w-[18px]"/>INR</span>
                        )}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[12px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">1 {assetCode} = {formatINR(rate, rate < 1000 ? 2 : 0)}<button type="button" onClick={() => void refreshQuote()} aria-label="Refresh live crypto price" title={rateStatus === "live" ? "Live price · refresh" : "Refresh price"} className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><RefreshCw size={13} className={rateStatus === "loading" ? "animate-spin" : ""}/></button></span>
                        <span>Fee {formatINR(networkFeeFiat)}</span>
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-[14px] font-medium text-foreground">{mode === "buy" ? "Pay using" : "Receive using"}</label>
                      <div className="flex h-[78px] items-center rounded-xl border border-[#8f949b] bg-white px-4 transition-colors duration-200 dark:border-input dark:bg-card">
                        <div className="min-w-0 flex-1"><p className="text-[18px] font-medium text-foreground">VPA</p><p className="truncate text-[11px] text-muted-foreground">{activeVpa}</p></div>
                        <span className="flex items-center gap-2 rounded-full bg-muted px-3 py-2.5 text-[14px] font-medium text-foreground"><Wallet size={18}/>{walletBalance >= 1000 ? `₹${(walletBalance / 1000).toFixed(walletBalance % 1000 ? 1 : 0)}k` : formatINR(walletBalance, 0)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto pt-8">
                    {error && <div className="mb-3"><ErrorMessage message={error}/></div>}
                    <button type="button" disabled={hasNoAmount} onClick={hasLowBalance ? addBalance : hasLowCryptoBalance ? addCryptoBalance : nextFromQuote} className={`h-[54px] w-full rounded-xl text-[16px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none ${primaryActionClass}`}>{hasLowBalance ? "Add balance" : hasLowCryptoBalance ? `Add ${assetCode}` : "Proceed"}</button>
                    {hasLowBalance && <button type="button" onClick={buyWithAvailableBalance} className="mt-3 h-[54px] w-full rounded-xl border border-input bg-card text-[14px] font-semibold text-foreground transition-colors hover:bg-muted">Buy with available {formatINR(walletBalance, 0)}</button>}
                    {hasLowCryptoBalance && <button type="button" onClick={sellWithAvailableBalance} className="mt-3 h-[54px] w-full rounded-xl border border-input bg-card text-[14px] font-semibold text-foreground transition-colors hover:bg-muted">Sell available {formatCrypto(availableCrypto, assetCode)} {assetCode}</button>}
                    <ComplianceFooter/>
                  </div>
                </div>
              )}

              {step === "review" && (
                <div className="flex min-h-full flex-col px-6 pb-6 pt-5 sm:px-9">
                  <section>
                    <p className="text-[16px] font-medium text-foreground">You are {mode === "buy" ? "buying" : "selling"}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <img src={ASSET_MARKS[assetCode]} alt="" className="h-9 w-9 flex-shrink-0 object-contain"/>
                      <div className="flex min-w-0 items-baseline gap-x-2 whitespace-nowrap">
                        <p className="text-[24px] font-bold text-foreground">{mode === "buy" ? formatCrypto(cryptoReceived, assetCode) : formatCrypto(parsedCrypto, assetCode)} {assetCode}</p>
                        <p className="text-[16px] text-muted-foreground">for {mode === "buy" ? formatINR(parsedFiat) : formatINR(fiatReceived)}</p>
                      </div>
                    </div>
                    <div className="mt-3 inline-flex h-8 items-center gap-2 rounded-lg bg-amber-500/10 px-3 text-[13px] text-amber-700 dark:text-amber-300">
                      <Clock size={15}/> Rate locked for 00:{String(quoteAge).padStart(2, "0")}
                    </div>
                  </section>

                  <section className="mt-7">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[15px] font-medium uppercase tracking-[0.04em] text-muted-foreground">Summary</p>
                      <button type="button" onClick={() => setShowFees(value => !value)} aria-expanded={showFees} className={`text-[14px] font-medium ${mode === "sell" ? "text-rose-500 hover:text-rose-400" : "text-indigo-500 hover:text-indigo-400"}`}>{showFees ? "Hide breakdown" : "Fee breakdown"}</button>
                    </div>
                    <div className="rounded-2xl border border-border px-[19px] py-4 text-[14px]">
                      <div className="flex items-center justify-between py-1.5"><span className="text-muted-foreground">{assetCode} price</span><span className="font-medium text-foreground">{formatINR(rate, rate < 1000 ? 2 : 0)}</span></div>
                      <AnimatePresence initial={false}>
                        {showFees && (
                          <motion.div initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.22, ease:"easeOut" }} className="overflow-hidden">
                            <div className="flex items-center justify-between py-1.5"><span className="text-muted-foreground">Platform fee</span><span className="font-medium text-foreground">{formatINR(platformFee)}</span></div>
                            <div className="flex items-center justify-between py-1.5"><span className="text-muted-foreground">Network fee ({formatCrypto(networkFeeCrypto, assetCode)} {assetCode.toLowerCase()})</span><span className="font-medium text-foreground">{formatINR(networkFeeFiat)}</span></div>
                            {mode === "buy" ? (
                              <div className="flex items-center justify-between py-1.5"><span className="text-muted-foreground">Payment gateway fee</span><span className="font-medium text-foreground">{formatINR(gatewayFee)}</span></div>
                            ) : (
                              <div className="flex items-center justify-between py-1.5"><span className="text-muted-foreground">TDS</span><span className="font-medium text-foreground">{formatINR(tdsFee)}</span></div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <div className="mt-2 flex items-center justify-between border-t border-dashed border-border pt-3"><span className="font-semibold text-foreground">Total fee</span><span className="font-bold text-foreground">{formatINR(totalFees)}</span></div>
                    </div>
                  </section>

                  <div className="mt-4 flex gap-3 rounded-xl bg-indigo-500/[0.06] px-4 py-3.5">
                    <Info size={18} className="mt-0.5 flex-shrink-0 text-indigo-500"/>
                    <p className="text-[13px] leading-5 text-muted-foreground">Crypto price may shift up to 1% before your rate lock expires.</p>
                  </div>

                  <section className="mt-5">
                    <p className="mb-2 text-[14px] font-medium text-foreground">{mode === "buy" ? "Sending to" : "Receiving using"}</p>
                    <div className="flex h-[74px] items-center rounded-xl bg-muted/45 px-4">
                      <Wallet size={20} className="mr-3 flex-shrink-0 text-muted-foreground"/>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[16px] font-medium text-foreground">{mode === "buy" ? truncateAddress(walletAddress) : activeVpa}</p>
                        <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.04em] text-muted-foreground">{mode === "buy" ? `${network} network` : "VPA payout"}</p>
                      </div>
                      {mode === "buy" && <button type="button" onClick={() => copy(walletAddress, "review-wallet")} aria-label="Copy wallet address" className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-card hover:text-foreground">{copied === "review-wallet" ? <Check size={17} className="text-emerald-500"/> : <Copy size={17}/>}</button>}
                    </div>
                  </section>

                  <div className="mt-auto pt-7">
                    {error && <div className="mb-3"><ErrorMessage message={error}/></div>}
                    <div className="mb-3 flex items-center justify-between px-1 text-[13px] font-semibold text-muted-foreground">
                      <p>~15 mins estimated</p>
                      <p className="whitespace-nowrap">Total {mode === "buy" ? formatINR(parsedFiat) : `${formatCrypto(parsedCrypto, assetCode)} ${assetCode}`}</p>
                    </div>
                    <button type="button" onClick={confirmOrder} className={`h-[54px] w-full rounded-xl text-[16px] font-bold text-white transition-colors ${primaryActionClass}`}>{primaryLabel}</button>
                  </div>
                </div>
              )}

              {step === "transfer" && mode === "sell" && (
                <div className="flex min-h-full flex-col px-6 pb-6 pt-4 sm:px-9">
                  <div>
                    <h2 className="text-[19px] font-semibold text-foreground">Send {formatCrypto(parsedCrypto, assetCode)} {assetCode}</h2>
                    <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">Transfer the exact amount to this {network} address. Your INR payout starts after confirmation.</p>

                    <div className="mt-6">
                      <label className="mb-2 block text-[14px] font-medium text-foreground">Deposit address</label>
                      <div className="flex min-h-[88px] items-center gap-3 rounded-xl border border-[#8f949b] bg-white px-4 dark:border-input dark:bg-card">
                        <img src={ASSET_MARKS[assetCode]} alt="" className="h-8 w-8 flex-shrink-0 object-contain"/>
                        <p className="min-w-0 flex-1 break-all text-[13px] font-medium leading-5 text-foreground">0xf18d064ec3ab7b9e900e4daa89798d29e8b4eab5</p>
                        <button type="button" onClick={() => copy("0xf18d064ec3ab7b9e900e4daa89798d29e8b4eab5", "deposit")} aria-label="Copy deposit address" className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground hover:text-foreground">{copied === "deposit" ? <Check size={17} className="text-emerald-500"/> : <Copy size={17}/>}</button>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-rose-500/[0.06] p-4"><p className="text-[12px] text-muted-foreground">Send exactly</p><p className="mt-1.5 text-[16px] font-semibold text-foreground">{formatCrypto(parsedCrypto, assetCode)} {assetCode}</p></div>
                      <div className="rounded-xl bg-muted/45 p-4"><p className="text-[12px] text-muted-foreground">Address expires</p><p className="mt-1.5 text-[16px] font-semibold text-foreground">29:58</p></div>
                    </div>

                    <div className="mt-5 flex gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4"><AlertTriangle size={17} className="mt-0.5 flex-shrink-0 text-amber-500"/><p className="text-[12px] leading-5 text-muted-foreground">Send only {assetCode} on {network}. Using another asset, network, or amount may delay recovery.</p></div>

                    <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground"><Clock size={14}/>Expires in 29:58</span>
                      <span className="status-tag border-amber-500/20 bg-amber-500/10 text-amber-500">Awaiting deposit</span>
                    </div>
                  </div>
                  <div className="mt-auto pt-6">
                    <button type="button" onClick={() => setStep("processing")} className={`h-[54px] w-full rounded-xl text-[16px] font-bold text-white ${primaryActionClass}`}>I’ve sent the crypto</button>
                  </div>
                </div>
              )}

              {step === "processing" && (
                <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.28, ease:"easeOut" }} className="flex min-h-full flex-col px-8 pb-6 pt-10 text-center">
                  <motion.div animate={{ scale:[1, 1.035, 1] }} transition={{ duration:1.8, repeat:Infinity, ease:"easeInOut" }} className="relative mx-auto h-[76px] w-[76px] rounded-full p-[3px] transition-all duration-700" style={{ background:`conic-gradient(${mode === "sell" ? "#ef4444" : "var(--brand)"} ${processingPhase * 33.34}%, var(--border) 0)` }}>
                    <span className="flex h-full w-full items-center justify-center rounded-full bg-card text-foreground"><Clock size={25}/></span>
                  </motion.div>
                  <h2 className="mt-6 text-[20px] font-semibold text-foreground">{mode === "buy" ? "Placing your order" : "Processing your payout"}</h2>
                  <p className="mx-auto mt-2 max-w-[310px] text-[11px] leading-5 text-muted-foreground">{mode === "buy" ? `Sit tight — we’re converting ${formatINR(parsedFiat)} into ${assetCode} and sending it to your wallet.` : `Your deposit is confirmed. We’re converting ${assetCode} into INR and sending it to your bank.`}</p>
                  <div className="mx-auto mt-8 max-w-[300px] text-left">
                    {(mode === "buy" ? ["Payment received",`Converting to ${assetCode}`,"Sending to your wallet"] : ["Deposit received","Converting to INR","Sending to your bank"]).map((label, index) => {
                      const complete = index < processingPhase;
                      const active = index === processingPhase;
                      return (
                        <motion.div key={label} animate={{ opacity:complete || active ? 1 : 0.48, x:active ? 3 : 0 }} transition={{ duration:0.3 }} className="relative flex min-h-11 items-start gap-3">
                          {index < 2 && (
                            <span className={`absolute left-[13px] top-7 h-[20px] w-px ${complete ? "bg-emerald-500/45" : "bg-border"}`}/>
                          )}
                          <span className={`relative z-10 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border text-[10px] ${complete ? "border-emerald-500 bg-emerald-500 text-white" : active ? mode === "sell" ? "border-rose-500 bg-rose-500/10 text-rose-500" : "border-indigo-500 bg-indigo-500/10 text-indigo-500" : "border-border bg-card text-muted-foreground"}`}>{complete ? <Check size={13}/> : active ? <span className="h-2 w-2 animate-pulse rounded-full bg-current"/> : ""}</span>
                          <span className={`pt-1 text-[11px] font-medium ${complete || active ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                  <span className="mx-auto mt-7 inline-flex rounded-full border border-border bg-muted/35 px-3 py-1.5 text-[10px] text-muted-foreground">ORDER #{currentOrder.id}</span>
                </motion.div>
              )}

              {step === "success" && (
                <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.35, ease:"easeOut" }} className="flex min-h-full flex-col px-6 pb-6 pt-[42px] text-center sm:px-9">
                  <motion.span initial={{ scale:0.55, rotate:-18 }} animate={{ scale:1, rotate:0 }} transition={{ type:"spring", stiffness:260, damping:17, delay:0.08 }} className={`mx-auto flex h-[69px] w-[69px] items-center justify-center rounded-full ${mode === "sell" ? "bg-rose-500/10 text-rose-500" : "bg-indigo-500/10 text-indigo-500"}`}><Check size={32} strokeWidth={2.4}/></motion.span>
                  <h2 className="mt-5 text-[20px] font-semibold text-foreground">{mode === "buy" ? `${assetCode} credited` : `${assetCode} redeemed`}</h2>
                  <p className="mx-auto mt-1.5 max-w-xs text-[14px] leading-5 text-muted-foreground">{mode === "buy" ? "Your crypto has landed in your wallet." : "Your INR payout has been credited to your bank account."}</p>
                  <div className={`mx-auto mt-7 flex min-h-[142px] w-full max-w-md flex-col items-center justify-center rounded-2xl px-6 py-6 ${mode === "sell" ? "bg-rose-500/[0.07]" : "bg-indigo-500/[0.06]"}`}>
                    <p className="text-[14px] font-medium uppercase tracking-[0.04em] text-muted-foreground">You received</p>
                    <p className="mt-1.5 text-[28px] font-bold text-foreground">{mode === "buy" ? `${formatCrypto(cryptoReceived, assetCode)} ${assetCode}` : formatINR(fiatReceived)}</p>
                    <p className="mt-1.5 text-[17px] text-muted-foreground">for {mode === "buy" ? formatINR(parsedFiat) : `${formatCrypto(parsedCrypto, assetCode)} ${assetCode}`}</p>
                  </div>
                  <div className="mt-6 divide-y divide-dashed divide-border text-left">
                    <SummaryDetailRow label="Order ID" value={`#${currentOrder.id}`}/>
                    <SummaryDetailRow label="Completed" value={currentOrder.date}/>
                    <SummaryDetailRow label="Network" value={network}/>
                  </div>
                  <div className="mt-auto space-y-3 pt-7">
                    <button type="button" onClick={() => openOrderHistory(currentOrder)} className={`inline-flex h-[54px] w-full items-center justify-center gap-1.5 rounded-xl px-4 text-[16px] font-bold text-white ${primaryActionClass}`}>View Order</button>
                    <button type="button" onClick={() => resetFlow(mode)} className="h-[54px] w-full rounded-xl border border-input bg-card px-4 text-[16px] font-medium text-foreground hover:bg-muted">{mode === "buy" ? "Buy More" : "Sell More"}</button>
                  </div>
                </motion.div>
              )}
                </div>
              )}

              {view === "orders" && (
                <div className="px-5 pb-5 pt-3">
                  <div className="space-y-6">
                    {(["Today","Yesterday","Earlier"] as const).map(group => {
                      const groupOrders = visibleOrders.filter(order => order.group === group);
                      if (!groupOrders.length) return null;
                      return <section key={group}><p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{group}</p><div className="space-y-1.5">{groupOrders.map((order, index) => (
                        <button key={`${order.id}-${index}`} type="button" onClick={() => openOrder(order)} className={`flex w-full items-center gap-3.5 rounded-xl border px-3.5 py-4 text-left transition-colors ${order.status === "Failed" ? "border-rose-500/25 bg-rose-500/5 hover:bg-rose-500/10" : "border-transparent hover:border-border hover:bg-muted/30"}`}>
                          <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${order.status === "Failed" ? "bg-rose-500/10 text-rose-500" : order.mode === "Buy" ? "bg-indigo-500/10 text-indigo-500" : "bg-rose-500/10 text-rose-500"}`}>{order.status === "Failed" ? <X size={17}/> : order.mode === "Buy" ? <ArrowUp size={17}/> : <ArrowDown size={17}/>}</span>
                          <span className="min-w-0 flex-1"><span className="block text-[14px] font-semibold text-foreground">{order.mode === "Buy" ? "Bought" : "Sold"} {order.asset}</span><span className="mt-1 block text-[12px] text-muted-foreground">{order.time} · {order.network}</span></span>
                          <span className="text-right"><span className="block text-[14px] font-semibold text-foreground">{order.historyAmount}</span><span className="mt-1.5 block"><StatusBadge status={order.status}/></span></span>
                        </button>
                      ))}</div></section>;
                    })}
                  </div>
                </div>
              )}

              {view === "order-detail" && (
                <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} className="flex min-h-full flex-col px-6 pb-6 pt-5 sm:px-9">
                  <div className="text-center">
                    <motion.span initial={{ scale:0.7 }} animate={{ scale:1 }} transition={{ type:"spring", stiffness:260, damping:19 }} className={`mx-auto flex h-[69px] w-[69px] items-center justify-center rounded-full ${detailTone === "rose" ? "bg-rose-500/10 text-rose-500" : "bg-indigo-500/10 text-indigo-500"}`}>{detailOrder.status === "Failed" ? <X size={30}/> : detailOrder.status === "Processing" ? <RefreshCw size={26} className="animate-spin"/> : <Check size={31}/>}</motion.span>
                    <h2 className="mt-4 text-[20px] font-semibold text-foreground">{detailHeadline}</h2>
                    <div className="mt-2"><StatusBadge status={detailOrder.status}/></div>
                    <p className="mx-auto mt-2 max-w-[310px] text-[13px] leading-5 text-muted-foreground">{detailOrder.status === "Failed" ? "Your payment could not be completed. No funds were deducted." : detailOrder.status === "Processing" ? "This order is still being processed. We’ll update it automatically." : "This order was completed successfully."}</p>
                  </div>

                  <div className={`mt-6 flex min-h-[142px] flex-col items-center justify-center rounded-2xl px-6 py-6 text-center ${detailTone === "rose" ? "bg-rose-500/[0.07]" : "bg-indigo-500/[0.06]"}`}>
                    <p className="text-[14px] font-medium uppercase tracking-[0.04em] text-muted-foreground">You received</p>
                    <p className="mt-1.5 text-[28px] font-bold text-foreground">{detailOrder.mode === "Buy" ? detailOrder.cryptoAmount : detailOrder.fiatAmount}</p>
                    <p className="mt-1.5 text-[17px] text-muted-foreground">for {detailOrder.mode === "Buy" ? detailOrder.fiatAmount : detailOrder.cryptoAmount}</p>
                  </div>

                  <div className="mt-6 divide-y divide-dashed divide-border border-y border-border py-1">
                    <SummaryDetailRow label="Order ID" value={`#${detailOrder.id}`}/>
                    <SummaryDetailRow label="Type" value={detailOrder.mode}/>
                    <SummaryDetailRow label={detailOrder.status === "Completed" ? "Completed" : "Updated"} value={detailOrder.date}/>
                    <SummaryDetailRow label="Payment method" value={detailOrder.paymentMethod}/>
                    <SummaryDetailRow label="Network" value={detailOrder.network}/>
                    <SummaryDetailRow label="Total fees" value={detailOrder.fees}/>
                  </div>

                  <div className="mt-auto pt-6">
                    <div className={detailOrder.status === "Completed" ? "" : "grid grid-cols-2 gap-3"}>
                      <button type="button" onClick={() => downloadReceipt(detailOrder)} className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-input bg-card px-3 text-[13px] font-semibold text-foreground hover:bg-muted"><Download size={16}/>Download receipt</button>
                      {detailOrder.status !== "Completed" && <button type="button" onClick={() => setView("help")} className={`h-[52px] rounded-xl px-3 text-[13px] font-semibold text-white ${detailOrder.status === "Failed" ? "bg-rose-500 hover:bg-rose-400" : "bg-indigo-500 hover:bg-indigo-400"}`}>Get help</button>}
                    </div>
                  </div>
                </motion.div>
              )}

              {view === "account" && (
                <div className="space-y-5 px-6 pb-6 pt-3 sm:px-9">
                  <div><h2 className="text-[19px] font-semibold text-foreground">Business account</h2><p className="mt-1 text-[13px] leading-5 text-muted-foreground">Manage identity checks, transaction limits, and company details.</p></div>

                  <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-start gap-3.5"><span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500"><Building2 size={21}/></span><div className="min-w-0"><p className="text-[16px] font-semibold text-foreground">Ardour Labs Private Limited</p><p className="mt-1 text-[12px] text-muted-foreground">CIN U72900KA2017PTC103112</p></div></div>
                    <div className="mt-5 divide-y divide-border border-y border-border">
                      <AccountDetailRow label="Account type" value="Business"/>
                      <AccountDetailRow label="Registered country" value="India"/>
                      <AccountDetailRow label="Daily ramp limit" value={kybStatus === "verified" && !documentsRequired ? "₹2,00,000" : "₹50,000"}/>
                    </div>
                  </div>

                  <section>
                    <h3 className="mb-2.5 text-[14px] font-semibold text-foreground">Verification status</h3>
                    <div className="overflow-hidden rounded-2xl border border-border bg-card">
                      <VerificationRow title="KYC verification" description="Authorised person identity" status={kycStatus}/>
                      <VerificationRow title="KYB verification" description="Company ownership and registration" status={kybStatus}/>
                    </div>
                  </section>

                  {(kybStatus !== "verified" || documentsRequired) && (
                    <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-4">
                      <div className="flex gap-3"><AlertTriangle size={19} className="mt-0.5 flex-shrink-0 text-amber-500"/><div><p className="text-[14px] font-semibold text-foreground">Action required</p><p className="mt-1 text-[12px] leading-5 text-muted-foreground">{kybStatus !== "verified" ? "Complete KYB to unlock business transactions and higher limits." : "Upload additional documents to place Buy orders above ₹50,000."}</p></div></div>
                      <button type="button" onClick={() => kybStatus !== "verified" ? setKybStatus("verified") : setDocumentsRequired(false)} className="mt-4 h-[48px] w-full rounded-xl bg-indigo-500 text-[14px] font-semibold text-white transition-colors hover:bg-indigo-400">{kybStatus !== "verified" ? "Complete KYB" : "Upload documents"}</button>
                    </div>
                  )}

                  {kybStatus === "verified" && !documentsRequired && <div className="flex gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4"><ShieldCheck size={19} className="flex-shrink-0 text-emerald-500"/><div><p className="text-[14px] font-semibold text-foreground">Account fully verified</p><p className="mt-1 text-[12px] leading-5 text-muted-foreground">Your business can use the full daily ramp limit.</p></div></div>}
                </div>
              )}

              {view === "help" && (
                <div className="flex min-h-full flex-col px-6 pb-6 pt-3 sm:px-9">
                  <div><h2 className="text-[19px] font-semibold text-foreground">How can we help?</h2><p className="mt-1 text-[13px] leading-5 text-muted-foreground">Get help with your ramp transactions.</p></div>
                  <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    {[
                      ["Track an order","Check processing status and delivery",FileText],
                      ["Payment or deposit issue","Resolve failed or delayed payments",CreditCard],
                      ["Wallet and network help","Addresses, networks, and transfers",Wallet],
                      ["Fees, limits and compliance","Pricing, limits, KYC and KYB",ShieldCheck],
                    ].map(([title,description,Icon], index) => (
                      <button key={title as string} type="button" className={`flex min-h-[72px] w-full items-center gap-3 px-4 text-left transition-colors hover:bg-muted/35 ${index ? "border-t border-border" : ""}`}>
                        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500"><Icon size={18}/></span>
                        <span className="min-w-0 flex-1"><span className="block text-[14px] font-semibold text-foreground">{title}</span><span className="mt-1 block text-[11px] leading-4 text-muted-foreground">{description}</span></span><ChevronRight size={17} className="flex-shrink-0 text-muted-foreground"/>
                      </button>
                    ))}
                  </div>
                  <div className="mt-auto pt-7"><p className="mb-3 text-center text-[12px] text-muted-foreground">Still need help? Our support team is available 24×7.</p><button type="button" className="h-[52px] w-full rounded-xl bg-indigo-500 text-[15px] font-semibold text-white hover:bg-indigo-400">Contact support</button></div>
                </div>
              )}
            </main>
            {walletSheetOpen && (
              <div className="absolute inset-0 z-40 flex items-end bg-slate-950/40" onClick={() => setWalletSheetOpen(false)}>
                <div className="w-full rounded-t-[24px] bg-card p-5 shadow-2xl" onClick={event => event.stopPropagation()}>
                  <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border"/>
                  <div className="flex items-start justify-between"><div><h2 className="text-[16px] font-semibold text-foreground">Destination wallet</h2><p className="mt-1 text-[10px] text-muted-foreground">Choose where your USDT will be sent on BEP20.</p></div><button type="button" onClick={() => setWalletSheetOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"><X size={15}/></button></div>
                  <div className="mt-5 space-y-2">
                    {SAVED_WALLETS.map(item => {
                      const selected = selectedWallet === item.id;
                      return (
                        <button key={item.id} type="button" onClick={() => { setSelectedWallet(item.id); setWalletAddress(item.address); setWalletSheetOpen(false); setError(""); }} className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left ${selected ? "border-indigo-500/45 bg-indigo-500/5" : "border-border hover:bg-muted/30"}`}>
                          <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${selected ? "bg-indigo-500 text-white" : "bg-muted text-muted-foreground"}`}><Wallet size={15}/></span>
                          <span className="min-w-0 flex-1"><span className="block text-[11px] font-medium text-foreground">{item.label}</span><span className="mt-0.5 block text-[9px] text-muted-foreground">{truncateAddress(item.address)} · {item.meta}</span></span>
                          <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${selected ? "border-indigo-500 bg-indigo-500 text-white" : "border-border"}`}>{selected && <Check size={10}/>}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return <div className="flex gap-2 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-[10px] leading-4 text-rose-500"><AlertTriangle size={13} className="mt-0.5 flex-shrink-0"/>{message}</div>;
}

function VerificationBadge({ label, status }: { label: string; status: VerificationStatus }) {
  const tone = status === "verified"
    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
    : status === "pending"
      ? "border-amber-500/25 bg-amber-500/10 text-amber-600"
      : "border-rose-500/25 bg-rose-500/10 text-rose-600";
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.04em] ${tone}`}>{status === "verified" ? <Check size={11}/> : status === "pending" ? <Clock size={11}/> : <X size={11}/>} {label} {status}</span>;
}

function VerificationRow({ title, description, status }: { title: string; description: string; status: VerificationStatus }) {
  return <div className="flex min-h-[76px] items-center justify-between gap-3 border-b border-border px-4 last:border-b-0"><div><p className="text-[14px] font-semibold text-foreground">{title}</p><p className="mt-1 text-[11px] text-muted-foreground">{description}</p></div><VerificationBadge label="" status={status}/></div>;
}

function AccountDetailRow({ label, value }: { label: string; value: string }) {
  return <div className="flex min-h-[48px] items-center justify-between gap-4 text-[13px]"><span className="text-muted-foreground">{label}</span><span className="text-right font-semibold text-foreground">{value}</span></div>;
}

function ComplianceFooter() {
  return (
    <div className="mt-4 space-y-1 text-center text-[11px] text-muted-foreground">
      <p>Powered by Ardour Labs</p>
      <p className="flex items-center justify-center gap-1.5"><ShieldCheck size={14} className="text-emerald-500"/>FIU-IND registered VDA Service Provider</p>
    </div>
  );
}

function SummaryRow({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return <div className={`flex items-center justify-between gap-4 px-4 py-3 text-[11px] ${last ? "" : "border-b border-border"}`}><span className="text-muted-foreground">{label}</span><span className="text-right font-medium text-foreground">{value}</span></div>;
}

function SummaryDetailRow({ label, value }: { label: string; value: string }) {
  return <div className="flex min-h-[48px] items-center justify-between gap-4 px-0.5 text-[13px]"><span className="text-muted-foreground">{label}</span><span className="max-w-[65%] text-right font-semibold text-foreground">{value}</span></div>;
}
