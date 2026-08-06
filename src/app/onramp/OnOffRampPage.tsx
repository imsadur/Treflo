import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BadgeCheck,
  Bell,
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
type Step = "quote" | "review" | "processing" | "success";
type AssetCode = "USDT" | "USDC" | "ETH" | "BTC";
type NetworkCode = "BEP20" | "ERC20" | "Polygon" | "TRC20" | "Bitcoin";
type RampView = "account" | "buy" | "sell" | "orders" | "order-detail" | "help" | "notifications";
type OrderStatus = "Completed" | "Processing" | "Failed";
type VerificationStatus = "verified" | "pending" | "rejected";
type KybState = "not-started" | "started" | "submitted" | "approved" | "rejected";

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

function formatCompactINR(value: number) {
  if (value >= 100000) return `₹${(value / 100000).toFixed(value % 100000 ? 1 : 0)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(value % 1000 ? 1 : 0)}k`;
  return formatINR(value, 0);
}

function truncateAddress(address: string) {
  return `${address.slice(0, 8)}…${address.slice(-6)}`;
}

function initialKybState(): KybState {
  const requestedState = new URLSearchParams(window.location.search).get("kyb");
  return requestedState === "started" || requestedState === "submitted" || requestedState === "approved" || requestedState === "rejected" ? requestedState : "not-started";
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
  const [view, setView] = useState<RampView>(() => new URLSearchParams(window.location.search).has("kyb") ? "account" : "buy");
  const [selectedOrder, setSelectedOrder] = useState<RampOrder | null>(null);
  const [processingPhase, setProcessingPhase] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationReturnView, setNotificationReturnView] = useState<RampView>("buy");
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [modalOpen, setModalOpen] = useState(true);
  const [walletSheetOpen, setWalletSheetOpen] = useState(false);
  const [liveRates, setLiveRates] = useState<Record<AssetCode, number>>(() => Object.fromEntries(ASSETS.map(item => [item.code, item.buyRate])) as Record<AssetCode, number>);
  const [rateStatus, setRateStatus] = useState<"loading" | "live" | "fallback">("loading");
  const [walletBalance, setWalletBalance] = useState(100000);
  const [assetBalances, setAssetBalances] = useState<Record<AssetCode, number>>({ USDT:250, USDC:125, ETH:0.85, BTC:0.025 });
  const [kycStatus] = useState<VerificationStatus>("verified");
  const [kybState, setKybState] = useState<KybState>(initialKybState);
  const [kybModalOpen, setKybModalOpen] = useState(false);
  const [additionalVerificationOpen, setAdditionalVerificationOpen] = useState(false);
  const kybStatus: VerificationStatus = kybState === "approved" ? "verified" : kybState === "rejected" ? "rejected" : "pending";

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
  const fiatReceived = Math.max(0, parsedCrypto * rate - platformFee - tdsFee - networkFeeFiat);
  const totalFees = mode === "buy" ? platformFee + gatewayFee + networkFeeFiat : platformFee + tdsFee + networkFeeFiat;
  const hasLowBalance = mode === "buy" && parsedFiat > walletBalance;
  const availableCrypto = assetBalances[assetCode];
  const hasLowCryptoBalance = mode === "sell" && parsedCrypto > availableCrypto;
  const hasNoAmount = mode === "buy" ? parsedFiat <= 0 : parsedCrypto <= 0;
  const needsEnhancedVerification = mode === "buy" && parsedFiat > 50000 && kybState !== "approved";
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
      if (parsedFiat > 500000) return "Maximum purchase amount for this transaction is ₹5,00,000.";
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
    if (step !== "quote") return;
    void refreshQuote();
    const timer = window.setInterval(() => void refreshQuote(false), 60000);
    return () => window.clearInterval(timer);
  }, [step]);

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

  function openNotifications() {
    setNotificationReturnView(view === "sell" ? "sell" : "buy");
    setMenuOpen(false);
    setView("notifications");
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
    if (needsEnhancedVerification) {
      setError("");
      setAdditionalVerificationOpen(true);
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
    if (!quoteAge) {
      setError("This quote expired. Go back and refresh the price before confirming.");
      return;
    }
    setError("");
    setStep("processing");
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
    setQuoteAge(42);
    if (walletBalance > 50000 && kybState !== "approved") {
      setAdditionalVerificationOpen(true);
      return;
    }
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
    const availablePlatformFee = Math.max(2, availableCrypto * rate * 0.0025);
    const availableTdsFee = availableCrypto * rate * 0.01;
    const availablePayout = Math.max(0, availableCrypto * rate - availablePlatformFee - availableTdsFee - networkFeeFiat);
    setCryptoAmount(String(availableCrypto));
    setQuoteAge(42);
    if (availablePayout < 500) {
      setError(`Your available ${assetCode} balance is below the ₹500 minimum payout.`);
      return;
    }
    if (availablePayout > 200000) {
      setError("Your available balance exceeds the ₹2,00,000 transaction limit. Enter a smaller amount.");
      return;
    }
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
  }

  const primaryLabel = mode === "buy" ? "Confirm & Buy" : "Confirm & Sell";
  const primaryActionClass = mode === "sell"
    ? "bg-gradient-to-br from-rose-500 to-red-600 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose-500/20 active:translate-y-0"
    : "bg-gradient-to-br from-indigo-500 to-violet-600 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/20 active:translate-y-0";
  const flowBarTitle = view === "buy" || view === "sell"
    ? step === "review"
      ? "Review order"
      : step === "processing"
        ? "Order status"
        : step === "success"
          ? "Order confirmed"
          : null
    : null;
  const pageTitle = view === "order-detail"
    ? "Order details"
    : flowBarTitle ?? ({ account:"My Account", buy:"Buy crypto", sell:"Sell crypto", orders:"Order history", help:"Help & Support", notifications:"Notifications" } as const)[view as Exclude<RampView, "order-detail">];
  const showBackNavigation = view === "order-detail" || view === "notifications" || Boolean(flowBarTitle);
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
                    onClick={() => view === "notifications" ? setView(notificationReturnView) : view === "order-detail" ? setView("orders") : step === "success" ? resetFlow(mode) : step === "processing" ? setStep("review") : goBack()}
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
                  {showHomeLogo ? (
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={openNotifications} aria-label="Open notifications" className="relative flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"><Bell size={18}/>{!notificationsRead && <span className="absolute right-[7px] top-[7px] h-2 w-2 rounded-full border-2 border-card bg-rose-500"/>}</button>
                      <button type="button" onClick={() => { setMenuOpen(false); setModalOpen(false); }} aria-label="Close ramp" className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted/50 hover:text-foreground"><X size={17}/></button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => { setMenuOpen(false); setModalOpen(false); }} aria-label="Close ramp" className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted/50 hover:text-foreground"><X size={17}/></button>
                  )}
                </>
              )}
            </header>

            <AnimatePresence>
              {menuOpen && (
              <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} className="absolute inset-x-0 bottom-0 top-[86px] z-20 bg-slate-950/35 backdrop-blur-[1px]" onClick={() => setMenuOpen(false)}>
                <motion.nav initial={{ x:-32, opacity:0 }} animate={{ x:0, opacity:1 }} exit={{ x:-24, opacity:0 }} transition={{ duration:0.22, ease:"easeOut" }} className="flex h-full w-[84%] max-w-[330px] flex-col border-r border-border bg-card px-5 pb-5 pt-4 shadow-2xl" onClick={event => event.stopPropagation()}>
                  <button type="button" onClick={() => openView("account")} className="mb-6 w-full rounded-2xl border border-border bg-muted/25 p-4 text-left transition-all hover:border-indigo-500/30 hover:bg-indigo-500/[0.04] active:scale-[0.99]">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500 text-[15px] font-bold text-white">AL</span>
                      <div className="min-w-0 flex-1"><p className="truncate text-[14px] font-semibold text-foreground">Ardour Labs Pvt. Ltd.</p><p className="mt-0.5 text-[11px] text-muted-foreground">Business account</p></div>
                      <ChevronRight size={18} className="flex-shrink-0 text-muted-foreground"/>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2"><VerificationBadge label="KYC" status={kycStatus}/><VerificationBadge label="KYB" status={kybStatus}/></div>
                  </button>
                  <div className="space-y-1.5">
                    {([
                      ["buy","Buy",CreditCard],
                      ["sell","Sell",Landmark],
                      ["orders","Orders",FileText],
                    ] as [RampView, string, typeof Building2][]).map(([id,label,Icon]) => (
                      <button key={id} type="button" onClick={() => openView(id)} className={`group flex h-[50px] w-full items-center gap-3 rounded-xl px-3 text-left text-[14px] font-medium transition-colors ${view === id ? "text-indigo-600" : "text-foreground hover:text-indigo-500"}`}>
                        <Icon size={19} className={`transition-colors ${view === id ? "text-indigo-500" : "text-muted-foreground group-hover:text-indigo-500"}`}/><span className="flex-1">{label}</span><ChevronRight size={17} className={`transition-colors ${view === id ? "text-indigo-500" : "text-muted-foreground group-hover:text-indigo-500"}`}/>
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
                <div className="flex min-h-full flex-col">
                  <section className="px-6 pb-5 sm:px-9">
                  <div className="mx-auto grid h-12 w-[286px] grid-cols-2 rounded-full bg-muted p-[3px]">
                    {(["buy","sell"] as Mode[]).map(item => (
                      <button key={item} type="button" onClick={() => resetFlow(item)} className={`rounded-full text-[16px] font-medium transition-colors ${mode === item ? item === "sell" ? "bg-rose-500 text-white shadow-sm" : "bg-indigo-500 text-white shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{item === "buy" ? "Buy" : "Sell"}</button>
                    ))}
                  </div>

                  <div className="mt-6 space-y-5">
                    <div>
                      <label className="mb-2 block text-[14px] font-medium text-foreground">{mode === "buy" ? "You pay" : "You sell"}</label>
                      <div className="flex h-[78px] items-center rounded-xl border border-gray-200 bg-white px-4 transition-colors duration-200 focus-within:border-gray-900 dark:border-border dark:bg-card dark:focus-within:border-foreground">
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
                      {hasNoAmount && <p className="mt-2 text-[11px] text-muted-foreground">Enter amount to continue</p>}
                    </div>

                    <div>
                      <label className="mb-2 block text-[14px] font-medium text-foreground">You get</label>
                      <div className="flex h-[78px] items-center rounded-xl border border-gray-200 bg-white px-4 transition-colors duration-200 dark:border-border dark:bg-card">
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
                      <label className="mb-2 block text-[14px] font-medium text-foreground">{mode === "buy" ? "Pay using" : "Selling from"}</label>
                      <div className="flex h-[78px] items-center rounded-xl border border-gray-200 bg-white px-4 transition-colors duration-200 dark:border-border dark:bg-card">
                        {mode === "buy" ? (
                          <><div className="min-w-0 flex-1"><p className="text-[18px] font-medium text-foreground">VPA</p><p className="truncate text-[11px] text-muted-foreground">{activeVpa}</p></div><span className="flex items-center gap-2 rounded-full bg-muted px-3 py-2.5 text-[14px] font-medium text-foreground"><Wallet size={18}/>{formatCompactINR(walletBalance)}</span></>
                        ) : (
                          <><img src={ASSET_MARKS[assetCode]} alt="" className="mr-3 h-7 w-7 flex-shrink-0 object-contain"/><div className="min-w-0 flex-1"><p className="truncate text-[16px] font-medium text-foreground">{truncateAddress(walletAddress)}</p><p className="mt-0.5 truncate text-[11px] uppercase tracking-[0.04em] text-muted-foreground">{network} wallet · {formatCrypto(availableCrypto, assetCode)} {assetCode} available</p></div><button type="button" onClick={() => copy(walletAddress, "quote-sell-wallet")} aria-label="Copy sell wallet address" className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">{copied === "quote-sell-wallet" ? <Check size={17} className="text-emerald-500"/> : <Copy size={17}/>}</button></>
                        )}
                      </div>
                    </div>
                  </div>

                  </section>
                  <footer className="mt-auto bg-card px-6 pt-4 sm:px-9">
                    {error && <div className="mb-3"><ErrorMessage message={error}/></div>}
                    <button type="button" disabled={hasNoAmount} onClick={quoteError ? nextFromQuote : hasLowBalance ? addBalance : needsEnhancedVerification ? nextFromQuote : hasLowCryptoBalance ? addCryptoBalance : nextFromQuote} className={`h-[54px] w-full rounded-xl text-[16px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none ${primaryActionClass}`}>{quoteError ? "Proceed" : hasLowBalance ? "Add balance" : needsEnhancedVerification ? "Proceed" : hasLowCryptoBalance ? `Add ${assetCode}` : "Proceed"}</button>
                    {hasLowBalance && !quoteError && <button type="button" onClick={buyWithAvailableBalance} className="mt-3 h-[54px] w-full rounded-xl border border-input bg-card text-[14px] font-semibold text-foreground transition-colors hover:bg-muted">Buy with available {formatINR(walletBalance, 0)}</button>}
                    {hasLowCryptoBalance && !quoteError && <button type="button" onClick={sellWithAvailableBalance} className="mt-3 h-[54px] w-full rounded-xl border border-input bg-card text-[14px] font-semibold text-foreground transition-colors hover:bg-muted">Sell available {formatCrypto(availableCrypto, assetCode)} {assetCode}</button>}
                    <ComplianceFooter/>
                  </footer>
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
                    <p className="mb-2 text-[14px] font-medium text-foreground">{mode === "buy" ? "Sending to" : "Receive funds in"}</p>
                    <div className="flex h-[74px] items-center rounded-xl bg-muted/45 px-4">
                      <Wallet size={20} className="mr-3 flex-shrink-0 text-muted-foreground"/>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[16px] font-medium text-foreground">{mode === "buy" ? truncateAddress(walletAddress) : activeVpa}</p>
                        <p className="mt-0.5 truncate text-[11px] font-medium uppercase tracking-[0.04em] text-muted-foreground">{mode === "buy" ? `${network} network` : "VPA payout"}</p>
                      </div>
                      <button type="button" onClick={() => copy(mode === "buy" ? walletAddress : activeVpa, "review-wallet")} aria-label={mode === "buy" ? "Copy wallet address" : "Copy VPA"} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-card hover:text-foreground">{copied === "review-wallet" ? <Check size={17} className="text-emerald-500"/> : <Copy size={17}/>}</button>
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

              {step === "processing" && (
                <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.28, ease:"easeOut" }} className="flex min-h-full flex-col px-8 pb-6 pt-10 text-center">
                  <motion.div animate={{ scale:[1, 1.035, 1] }} transition={{ duration:1.8, repeat:Infinity, ease:"easeInOut" }} className="relative mx-auto h-[76px] w-[76px] rounded-full p-[3px] transition-all duration-700" style={{ background:`conic-gradient(${mode === "sell" ? "#ef4444" : "var(--brand)"} ${processingPhase * 33.34}%, var(--border) 0)` }}>
                    <span className="flex h-full w-full items-center justify-center rounded-full bg-card text-foreground"><Clock size={25}/></span>
                  </motion.div>
                  <h2 className="mt-6 text-[20px] font-semibold text-foreground">{mode === "buy" ? "Placing your order" : "Processing your payout"}</h2>
                  <p className="mx-auto mt-2 max-w-[310px] text-[11px] leading-5 text-muted-foreground">{mode === "buy" ? `Sit tight — we’re converting ${formatINR(parsedFiat)} into ${assetCode} and sending it to your wallet.` : `We’re debiting ${formatCrypto(parsedCrypto, assetCode)} ${assetCode} from your wallet and sending INR to ${activeVpa}.`}</p>
                  <div className="mx-auto mt-8 max-w-[300px] text-left">
                    {(mode === "buy" ? ["Payment received",`Converting to ${assetCode}`,"Sending to your wallet"] : ["Sell order placed",`Debiting ${assetCode} wallet`,"Sending INR to your VPA"]).map((label, index) => {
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
                  <p className="mx-auto mt-1.5 max-w-xs text-[14px] leading-5 text-muted-foreground">{mode === "buy" ? "Your crypto has landed in your wallet." : "Your INR payout has been credited to your registered VPA."}</p>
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

              {view === "notifications" && (
                <div className="px-6 pb-6 pt-2 sm:px-9">
                  <div className="flex items-center justify-between"><p className="text-[12px] text-muted-foreground">Your latest account and product activity.</p><button type="button" onClick={() => setNotificationsRead(true)} className="text-[11px] font-semibold text-indigo-500 hover:text-indigo-400">Mark all read</button></div>
                  <section className="mt-6"><p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Today</p><div className="overflow-hidden rounded-2xl border border-border bg-card">
                    <NotificationItem icon={ArrowUp} tone="indigo" title="Buy order completed" description="0.005539 ETH was credited to your wallet." time="10:42 AM" unread={!notificationsRead}/>
                    {kybState === "approved" ? (
                      <NotificationItem icon={BadgeCheck} tone="emerald" title="Higher limit unlocked" description="Your KYB is approved. You can now buy up to ₹5,00,000 per day." time="9:20 AM" unread={!notificationsRead}/>
                    ) : kybState === "submitted" ? (
                      <NotificationItem icon={Clock} tone="slate" title="KYB verification under review" description="Your documents were submitted securely. Review usually completes within 30 minutes." time="9:20 AM" unread={!notificationsRead}/>
                    ) : (
                      <NotificationItem icon={ShieldCheck} tone="indigo" title="Unlock higher purchase limits" description="Complete one-time KYB verification to buy more than ₹50,000." time="9:20 AM" unread={!notificationsRead}/>
                    )}
                    <NotificationItem icon={RefreshCw} tone="slate" title="Live prices refreshed" description="Your crypto prices and INR estimates are up to date." time="8:55 AM"/>
                  </div></section>
                  <section className="mt-6"><p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Earlier</p><div className="overflow-hidden rounded-2xl border border-border bg-card">
                    <NotificationItem icon={ArrowDown} tone="rose" title="Sell order completed" description="₹625.79 was sent to your registered VPA." time="Yesterday"/>
                    <NotificationItem icon={ShieldCheck} tone="indigo" title="Security reminder" description="Never share an OTP or wallet recovery phrase with anyone." time="02 Aug"/>
                  </div></section>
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
                <div className="space-y-6 px-6 pb-6 pt-2 sm:px-9">
                  <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500"><Building2 size={21}/></span>
                      <div className="min-w-0 flex-1"><div className="flex items-center gap-1.5"><p className="truncate text-[16px] font-semibold text-foreground">Ardour Labs Private Limited</p>{kybState === "approved" && <BadgeCheck size={17} className="flex-shrink-0 text-emerald-500" aria-label="Verified business"/>}</div><p className="mt-1 text-[11px] text-muted-foreground">CIN U72900KA2017PTC103112</p></div>
                    </div>
                    <div className="mt-5 grid grid-cols-3 divide-x divide-border rounded-xl bg-muted/30 px-1 py-3.5">
                      <AccountMetric label="Account type" value="Business"/>
                      <AccountMetric label="Country" value="India"/>
                      <AccountMetric label="Daily limit" value={kybState === "approved" ? "₹5L" : "₹50K"}/>
                    </div>
                  </section>

                  <section>
                    <div className="mb-3"><div className="flex items-center justify-between"><h3 className="text-[15px] font-semibold text-foreground">Verification</h3><span className="text-[11px] text-muted-foreground">{kybState === "approved" ? "2 of 2 complete" : "1 of 2 complete"}</span></div><p className="mt-1 text-[10px] text-muted-foreground">KYB verifies your business before higher purchase limits are enabled.</p></div>
                    <div className="overflow-hidden rounded-2xl border border-border bg-card">
                      <VerificationRow title="KYC verification" description="Authorised person identity" status={kycStatus}/>
                      <VerificationRow title="KYB verification" description={kybState === "approved" ? "Business verification complete" : kybState === "rejected" ? "Additional information is required" : kybState === "submitted" ? "Documents submitted to Perfios" : kybState === "started" ? "Verification started with Perfios" : "Company ownership and registration"} status={kybStatus} actionLabel={kybState === "not-started" ? "Complete KYB" : kybState === "started" ? "Continue KYB" : kybState === "rejected" ? "Retry verification" : undefined} onAction={() => setKybModalOpen(true)}/>
                    </div>
                  </section>

                  {kybState === "submitted" && (
                    <motion.section initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.045] p-4">
                      <div className="flex items-start gap-3"><span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600"><FileText size={17}/></span><div><h3 className="text-[14px] font-semibold text-foreground">KYB Verification Submitted</h3><p className="mt-1 text-[11px] leading-5 text-muted-foreground">Your documents have been securely submitted for review.</p></div></div>
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-card p-3"><p className="text-[10px] text-muted-foreground">Status</p><p className="mt-1.5 inline-flex items-center gap-2 text-[12px] font-semibold text-foreground"><span className="h-2 w-2 rounded-full bg-amber-400"/>Under Review</p></div>
                        <div className="rounded-xl bg-card p-3"><p className="text-[10px] text-muted-foreground">Estimated review time</p><p className="mt-1.5 text-[12px] font-semibold text-foreground">Usually within 30 minutes</p></div>
                      </div>
                      <div className="mt-4 border-t border-amber-500/15 pt-3 text-[11px] leading-5 text-muted-foreground"><p>Your purchase limit will automatically increase once verification is approved.</p><p className="mt-1">We’ll notify you as soon as verification is complete.</p></div>
                      <button type="button" onClick={() => setKybState("approved")} className="mt-3 h-9 rounded-lg border border-amber-500/25 bg-card px-3 text-[11px] font-semibold text-amber-700 transition-colors hover:bg-amber-500/5">Refresh status</button>
                    </motion.section>
                  )}

                  {kybState === "approved" && (
                    <motion.section initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.05] p-5 text-center">
                      <motion.span initial={{ scale:0.65 }} animate={{ scale:1 }} transition={{ type:"spring", stiffness:260, damping:18 }} className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600"><BadgeCheck size={26}/></motion.span>
                      <h3 className="mt-3 text-[16px] font-semibold text-foreground">Verification Complete</h3>
                      <p className="mx-auto mt-1.5 max-w-[300px] text-[11px] leading-5 text-muted-foreground">Your account is now approved for higher purchase limits.</p>
                      <div className="mt-4 rounded-xl bg-card px-4 py-3"><p className="text-[10px] text-muted-foreground">New Limit</p><p className="mt-1 text-[18px] font-bold text-foreground">₹5,00,000/day</p></div>
                      {parsedFiat > 50000 && <button type="button" onClick={() => { setView("buy"); setStep("quote"); setError(""); setQuoteAge(42); }} className="mt-4 h-11 w-full rounded-xl bg-emerald-500 text-[13px] font-semibold text-white transition-colors hover:bg-emerald-400">Continue ₹{new Intl.NumberFormat("en-IN").format(parsedFiat)} purchase</button>}
                    </motion.section>
                  )}

                  {kybState === "rejected" && (
                    <motion.section initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.045] p-4">
                      <div className="flex gap-3"><span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500"><AlertTriangle size={18}/></span><div><h3 className="text-[14px] font-semibold text-foreground">Verification needs attention</h3><p className="mt-1 text-[11px] leading-5 text-muted-foreground">Perfios could not verify one or more documents. Review the details and submit them again.</p></div></div>
                      <button type="button" onClick={() => setKybModalOpen(true)} className="mt-4 h-10 rounded-lg bg-rose-500 px-4 text-[12px] font-semibold text-white hover:bg-rose-400">Review and retry</button>
                    </motion.section>
                  )}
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
            <AnimatePresence>
              {additionalVerificationOpen && (
                <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} className="absolute inset-0 z-50 flex items-end bg-slate-950/45 backdrop-blur-[2px] sm:items-center sm:justify-center sm:p-5" onClick={() => setAdditionalVerificationOpen(false)}>
                  <motion.section initial={{ y:30, opacity:0 }} animate={{ y:0, opacity:1 }} exit={{ y:24, opacity:0 }} transition={{ duration:0.24, ease:"easeOut" }} role="dialog" aria-modal="true" aria-labelledby="additional-verification-title" className="w-full rounded-t-[24px] bg-card px-6 pb-6 pt-3 shadow-2xl sm:max-w-[410px] sm:rounded-[22px] sm:p-6" onClick={event => event.stopPropagation()}>
                    <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border sm:hidden"/>
                    <div className="flex items-start justify-between gap-4"><span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500"><ShieldCheck size={22}/></span><button type="button" onClick={() => setAdditionalVerificationOpen(false)} aria-label="Close additional verification" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"><X size={17}/></button></div>

                    <h2 id="additional-verification-title" className="mt-4 text-[20px] font-semibold leading-7 text-foreground">{kybState === "submitted" ? "Verification under review" : kybState === "rejected" ? "Verification needs attention" : "Additional Verification Required"}</h2>
                    <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{kybState === "submitted" ? "Your KYB documents are being reviewed. Higher purchases will unlock automatically after approval." : kybState === "rejected" ? "Update the requested details with Perfios to unlock purchases above ₹50,000." : "To buy more than ₹50,000, regulations require one-time enhanced verification."}</p>

                    {kybState === "submitted" ? (
                      <div className="mt-5 flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3.5"><div><p className="text-[11px] text-muted-foreground">Current status</p><p className="mt-1 inline-flex items-center gap-2 text-[13px] font-semibold text-foreground"><span className="h-2 w-2 rounded-full bg-amber-400"/>Under Review</p></div><div className="text-right"><p className="text-[11px] text-muted-foreground">Usually within</p><p className="mt-1 text-[13px] font-semibold text-foreground">30 minutes</p></div></div>
                    ) : (
                      <div className="mt-5 space-y-3 rounded-2xl bg-muted/30 p-4">
                        {["Takes around 3–5 minutes","Secure document upload","Once approved, you can purchase higher amounts","This is required only once"].map(item => <div key={item} className="flex items-start gap-2.5 text-[12px] leading-5 text-foreground"><span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600"><Check size={12} strokeWidth={2.5}/></span>{item}</div>)}
                      </div>
                    )}

                    <div className="mt-6 space-y-2.5">
                      <button type="button" onClick={() => { setAdditionalVerificationOpen(false); if (kybState === "submitted") setView("account"); else setKybModalOpen(true); }} className="h-[52px] w-full rounded-xl bg-indigo-500 text-[15px] font-semibold text-white transition-colors hover:bg-indigo-400">{kybState === "submitted" ? "View verification status" : kybState === "started" ? "Continue Verification" : kybState === "rejected" ? "Retry Verification" : "Complete Verification"}</button>
                      <button type="button" onClick={() => { setFiatAmount("50000"); setQuoteAge(42); setError(""); setAdditionalVerificationOpen(false); }} className="h-[50px] w-full rounded-xl border border-input bg-card text-[14px] font-semibold text-foreground transition-colors hover:bg-muted">Buy ₹50,000 instead</button>
                      <button type="button" onClick={() => setAdditionalVerificationOpen(false)} className="h-10 w-full rounded-xl text-[12px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground">Not now</button>
                    </div>
                  </motion.section>
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {kybModalOpen && (
                <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} className="absolute inset-0 z-[60] flex items-end bg-slate-950/45 backdrop-blur-[2px] sm:items-center sm:justify-center sm:p-5" onClick={() => setKybModalOpen(false)}>
                  <motion.section initial={{ y:28, opacity:0 }} animate={{ y:0, opacity:1 }} exit={{ y:24, opacity:0 }} transition={{ duration:0.24, ease:"easeOut" }} role="dialog" aria-modal="true" aria-labelledby="kyb-modal-title" className="flex max-h-full w-full flex-col rounded-t-[24px] bg-card px-6 pb-6 pt-3 shadow-2xl sm:max-w-[410px] sm:rounded-[22px] sm:p-6" onClick={event => event.stopPropagation()}>
                    <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border sm:hidden"/>
                    <div className="flex items-start justify-between gap-4">
                      <div><h2 id="kyb-modal-title" className="text-[20px] font-semibold leading-7 text-foreground">Verify your KYB details</h2><p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">Complete a quick one-time verification to unlock higher purchase limits.</p></div>
                      <button type="button" onClick={() => setKybModalOpen(false)} aria-label="Close KYB verification" className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"><X size={17}/></button>
                    </div>

                    <div className="mt-6 rounded-2xl border border-border bg-muted/20 p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Verification partner</p>
                      <div className="mt-3 flex items-center gap-3"><span className="flex h-12 w-28 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white"><img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBxzFUT4sS6YTE2rb26_o9cqctmYctzjVM0IHUiKea4yWHnUORmD7KUzU&s=10" alt="Perfios logo" className="h-28 w-28 max-w-none object-contain"/></span><div><p className="text-[16px] font-semibold text-foreground">Perfios</p><p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">Trusted business verification</p></div></div>
                      <div className="mt-4 grid gap-2.5 border-t border-border pt-4">
                        {["Secure","Encrypted","RBI-compliant documentation"].map(item => <div key={item} className="flex items-center gap-2 text-[12px] text-foreground"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600"><Check size={12} strokeWidth={2.5}/></span>{item}</div>)}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/35 px-4 py-3.5"><div><p className="text-[11px] text-muted-foreground">Estimated time</p><p className="mt-0.5 text-[14px] font-semibold text-foreground">3–5 minutes</p></div><Clock size={20} className="text-indigo-500"/></div>

                    <div className="mt-6 space-y-2.5">
                      <button type="button" onClick={() => { setKybState(kybState === "started" ? "submitted" : "started"); setKybModalOpen(false); }} className="h-[52px] w-full rounded-xl bg-indigo-500 text-[15px] font-semibold text-white transition-colors hover:bg-indigo-400">{kybState === "started" ? "Continue Verification" : kybState === "rejected" ? "Retry Verification" : "Start Verification"}</button>
                      <button type="button" onClick={() => setKybModalOpen(false)} className="h-11 w-full rounded-xl text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">I will do it later</button>
                    </div>
                  </motion.section>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      )}
    </div>
  );
}

function NotificationItem({ icon: Icon, tone, title, description, time, unread = false }: { icon: typeof Bell; tone: "indigo" | "emerald" | "rose" | "slate"; title: string; description: string; time: string; unread?: boolean }) {
  const iconTone = tone === "emerald" ? "bg-emerald-500/10 text-emerald-500" : tone === "rose" ? "bg-rose-500/10 text-rose-500" : tone === "slate" ? "bg-muted text-muted-foreground" : "bg-indigo-500/10 text-indigo-500";
  return <div className="relative flex min-h-[88px] gap-3 border-b border-border px-4 py-4 last:border-b-0"><span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${iconTone}`}><Icon size={18}/></span><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><p className="text-[13px] font-semibold text-foreground">{title}</p><span className="flex-shrink-0 text-[9px] text-muted-foreground">{time}</span></div><p className="mt-1 text-[11px] leading-4 text-muted-foreground">{description}</p></div>{unread && <span className="absolute right-3 top-3 h-1.5 w-1.5 rounded-full bg-indigo-500"/>}</div>;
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
  return <span title={`${label} ${status}`} aria-label={`${label} ${status}`} className={`inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-semibold uppercase tracking-[0.04em] ${tone}`}>{status === "verified" ? <BadgeCheck size={14}/> : status === "pending" ? <Clock size={12}/> : <X size={12}/>} {label}</span>;
}

function VerificationRow({ title, description, status, actionLabel, onAction }: { title: string; description: string; status: VerificationStatus; actionLabel?: string; onAction?: () => void }) {
  const statusTone = status === "verified" ? "text-emerald-600" : status === "pending" ? "text-amber-600" : "text-rose-600";
  return <div className="border-b border-border px-4 py-4 last:border-b-0"><div className="flex items-start justify-between gap-3"><div><p className="text-[14px] font-semibold text-foreground">{title}</p><p className="mt-1 text-[11px] leading-4 text-muted-foreground">{description}</p></div><span className={`inline-flex flex-shrink-0 items-center gap-1.5 text-[11px] font-semibold capitalize ${statusTone}`}>{status === "verified" ? <BadgeCheck size={15}/> : status === "pending" ? <Clock size={13}/> : <X size={13}/>} {status}</span></div>{actionLabel && <button type="button" onClick={onAction} className="mt-3 h-10 rounded-lg bg-indigo-500/10 px-4 text-[12px] font-semibold text-indigo-600 transition-colors hover:bg-indigo-500/15">{actionLabel}</button>}</div>;
}

function AccountMetric({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0 px-2 text-center"><p className="truncate text-[9px] text-muted-foreground">{label}</p><p className="mt-1 truncate text-[12px] font-semibold text-foreground">{value}</p></div>;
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
