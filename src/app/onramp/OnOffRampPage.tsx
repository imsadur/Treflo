import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Coins,
  Copy,
  CreditCard,
  FileText,
  HelpCircle,
  Landmark,
  Menu,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import trefloPayDarkLogo from "../../../trefloPayLogo.svg";
import trefloPayLightLogo from "../../../trefloPayLogo_LM.svg";

type Mode = "buy" | "sell";
type Step = "quote" | "destination" | "review" | "transfer" | "processing" | "success";
type AssetCode = "USDT" | "USDC" | "ETH" | "BTC";
type NetworkCode = "BEP20" | "ERC20" | "Polygon" | "TRC20" | "Bitcoin";
type RampView = "account" | "buy" | "sell" | "orders" | "help";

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

const NETWORK_FEES: Record<NetworkCode, number> = {
  BEP20: 0.01,
  ERC20: 2.8,
  Polygon: 0.04,
  TRC20: 1,
  Bitcoin: 0.00004,
};

const SAVED_WALLETS = [
  { id:"treasury", label:"Treasury wallet", address:"0x742d35Cc6634C0532925a3b844Bc454e4438f44e", meta:"Used 4 days ago" },
  { id:"operations", label:"Operations wallet", address:"0x5F0A77b917E312b25B0C5e8D58FC9b1d4E0f8A21", meta:"Used 3 weeks ago" },
];

const RECENT_ORDERS = [
  { id:"RMP-28419", mode:"Buy", asset:"USDT", amount:"₹25,000", status:"Completed", time:"Today, 10:42" },
  { id:"RMP-28388", mode:"Sell", asset:"USDC", amount:"₹74,280", status:"Processing", time:"Yesterday" },
  { id:"RMP-28261", mode:"Buy", asset:"ETH", amount:"₹18,500", status:"Completed", time:"28 Jul" },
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
  return (
    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
      <Coins size={15}/>
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const style = status === "Completed"
    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
    : status === "Processing"
      ? "border-indigo-500/20 bg-indigo-500/10 text-indigo-500"
      : "border-amber-500/20 bg-amber-500/10 text-amber-500";
  return <span className={`status-tag ${style}`}>{status}</span>;
}

export function OnOffRampPage() {
  const [mode, setMode] = useState<Mode>("buy");
  const [step, setStep] = useState<Step>("quote");
  const [assetCode, setAssetCode] = useState<AssetCode>("USDT");
  const [network, setNetwork] = useState<NetworkCode>("BEP20");
  const [fiatAmount, setFiatAmount] = useState("25000");
  const [cryptoAmount, setCryptoAmount] = useState("250");
  const [showFees, setShowFees] = useState(false);
  const [walletAddress, setWalletAddress] = useState(SAVED_WALLETS[0].address);
  const [selectedWallet, setSelectedWallet] = useState(SAVED_WALLETS[0].id);
  const [bankAccount, setBankAccount] = useState("hdfc");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [quoteAge, setQuoteAge] = useState(42);
  const [view, setView] = useState<RampView>("buy");
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(true);
  const [walletSheetOpen, setWalletSheetOpen] = useState(false);

  const asset = ASSETS.find(item => item.code === assetCode) ?? ASSETS[0];
  const rate = mode === "buy" ? asset.buyRate : asset.sellRate;
  const parsedFiat = Number(fiatAmount.replace(/,/g, "")) || 0;
  const parsedCrypto = Number(cryptoAmount.replace(/,/g, "")) || 0;
  const platformFee = mode === "buy" ? Math.max(2, parsedFiat * 0.0025) : Math.max(2, parsedCrypto * rate * 0.0025);
  const gatewayFee = mode === "buy" ? Math.max(2, parsedFiat * 0.0025) : 0;
  const tdsFee = mode === "sell" ? parsedCrypto * rate * 0.01 : 0;
  const networkFeeCrypto = NETWORK_FEES[network] ?? 0;
  const networkFeeFiat = networkFeeCrypto * rate;
  const cryptoReceived = Math.max(0, (parsedFiat - platformFee - gatewayFee - networkFeeFiat) / rate);
  const fiatReceived = Math.max(0, parsedCrypto * rate - platformFee - tdsFee);
  const totalFees = mode === "buy" ? platformFee + gatewayFee + networkFeeFiat : platformFee + tdsFee;
  const currentOrder = {
    id:"RMP-28483",
    mode: mode === "buy" ? "Buy" : "Sell",
    asset:assetCode,
    amount:mode === "buy" ? formatINR(parsedFiat, 0) : formatINR(fiatReceived, 0),
    status:mode === "buy" ? "Completed" : "Processing",
    time:"Just now",
  };
  const visibleOrders = step === "success" ? [currentOrder, ...RECENT_ORDERS] : RECENT_ORDERS;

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
    if (step !== "processing") return;
    const timer = window.setTimeout(() => setStep("success"), 2300);
    return () => window.clearTimeout(timer);
  }, [step]);

  function resetFlow(nextMode: Mode = mode) {
    setMode(nextMode);
    setView(nextMode);
    setStep("quote");
    setConfirmed(false);
    setError("");
    setShowFees(false);
    setQuoteAge(42);
    if (nextMode === "buy") {
      setFiatAmount("25000");
    } else {
      setCryptoAmount("250");
    }
  }

  function openView(nextView: RampView) {
    setMenuOpen(false);
    setView(nextView);
    if (nextView === "buy" || nextView === "sell") resetFlow(nextView);
  }

  function changeAsset(nextCode: AssetCode) {
    const nextAsset = ASSETS.find(item => item.code === nextCode) ?? ASSETS[0];
    setAssetCode(nextCode);
    setNetwork(nextAsset.networks[0]);
    setQuoteAge(42);
    setError("");
  }

  function refreshQuote() {
    setQuoteAge(42);
    setError("");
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
    setStep("destination");
  }

  function validateDestination() {
    if (mode === "sell") {
      if (!bankAccount) {
        setError("Choose a verified bank account for the INR payout.");
        return;
      }
      setError("");
      setStep("review");
      return;
    }

    const validEvm = /^0x[a-fA-F0-9]{40}$/.test(walletAddress.trim());
    const validTron = /^T[a-zA-Z0-9]{33}$/.test(walletAddress.trim());
    const validBitcoin = /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,59}$/.test(walletAddress.trim());
    const valid = network === "TRC20" ? validTron : network === "Bitcoin" ? validBitcoin : validEvm;
    if (!valid) {
      setError(`Enter a valid ${network} wallet address.`);
      return;
    }
    setError("");
    setStep("review");
  }

  function confirmOrder() {
    if (!confirmed) {
      setError("Confirm the quote and destination details before continuing.");
      return;
    }
    setError("");
    setStep(mode === "buy" ? "processing" : "transfer");
  }

  async function copy(value: string, key: string) {
    await navigator.clipboard.writeText(value);
    setCopied(key);
    window.setTimeout(() => setCopied(""), 1600);
  }

  function goBack() {
    setError("");
    setConfirmed(false);
    if (step === "destination") setStep("quote");
    else if (step === "review") setStep(mode === "buy" ? "quote" : "destination");
    else if (step === "transfer") setStep("review");
  }

  const primaryLabel = mode === "buy" ? "Confirm & Buy" : "Confirm & Sell";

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
          <section className="relative flex h-full w-full flex-col overflow-hidden bg-card shadow-2xl sm:h-[min(820px,calc(100vh-40px))] sm:max-w-[430px] sm:rounded-[28px] sm:border sm:border-border">
            <header className="relative z-30 flex h-16 flex-shrink-0 items-center justify-between border-b border-border bg-card px-4">
              <button type="button" onClick={() => setMenuOpen(open => !open)} aria-label="Open menu" className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-foreground hover:bg-muted/50">
                {menuOpen ? <X size={17}/> : <Menu size={18}/>} 
              </button>
              <div className="flex items-center justify-center">
                <img src={trefloPayLightLogo} width={88} height={36} alt="Treflo Pay" className="h-9 w-auto dark:hidden"/>
                <img src={trefloPayDarkLogo} width={88} height={36} alt="Treflo Pay" className="hidden h-9 w-auto dark:block"/>
              </div>
              <button type="button" onClick={() => { setMenuOpen(false); setModalOpen(false); }} aria-label="Close ramp" className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted/50 hover:text-foreground"><X size={17}/></button>
            </header>

            {menuOpen && (
              <div className="absolute inset-x-0 bottom-0 top-16 z-20 bg-slate-950/25" onClick={() => setMenuOpen(false)}>
                <nav className="h-full w-[78%] max-w-[300px] border-r border-border bg-card p-4 shadow-xl" onClick={event => event.stopPropagation()}>
                  <div className="mb-4 rounded-2xl bg-muted/45 p-3">
                    <p className="text-[11px] font-medium text-foreground">Ardour Labs Pvt. Ltd.</p>
                    <p className="mt-1 text-[9px] text-muted-foreground">KYC verified business account</p>
                  </div>
                  <div className="space-y-1">
                    {([
                      ["account","Account",UserRound],
                      ["buy","Buy",CreditCard],
                      ["sell","Sell",Landmark],
                      ["orders","Orders",FileText],
                      ["help","Help & Support",HelpCircle],
                    ] as [RampView, string, typeof UserRound][]).map(([id,label,Icon]) => (
                      <button key={id} type="button" onClick={() => openView(id)} className={`flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[12px] transition-colors ${view === id ? "bg-indigo-500/10 text-indigo-600" : "text-foreground hover:bg-muted/50"}`}>
                        <Icon size={16}/><span className="flex-1">{label}</span><ChevronRight size={14} className="text-muted-foreground"/>
                      </button>
                    ))}
                  </div>
                  <div className="absolute bottom-5 left-4 right-[22%] flex items-start gap-2 border-t border-border pt-4"><ShieldCheck size={14} className="mt-0.5 flex-shrink-0 text-emerald-500"/><p className="text-[9px] leading-4 text-muted-foreground">FIU-IND registered VDA service flow</p></div>
                </nav>
              </div>
            )}

            <main className="min-h-0 flex-1 overflow-y-auto bg-card" style={{ scrollbarWidth:"thin" }}>
              {(view === "buy" || view === "sell") && (
                <div>
                  {(step === "quote" || step === "destination" || step === "transfer") && (
                  <div className="border-b border-border px-5 py-4">
                    <div><h1 className="text-[18px] font-semibold text-foreground">{mode === "buy" ? "Buy crypto" : "Sell crypto"}</h1><p className="mt-1 text-[10px] text-muted-foreground">Fast, compliant INR settlement</p></div>
                    <div className="mt-4 grid grid-cols-2 rounded-xl bg-muted p-1">
                      {(["buy","sell"] as Mode[]).map(item => (
                        <button key={item} type="button" onClick={() => resetFlow(item)} className={`rounded-lg px-4 py-2 text-[11px] font-medium transition-colors ${mode === item ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{item === "buy" ? "Buy" : "Sell"}</button>
                      ))}
                    </div>
                  </div>
                  )}

              {step === "quote" && (
                <div className="space-y-5 p-5">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-[11px] font-medium text-foreground">{mode === "buy" ? "You pay" : "You sell"}</label>
                      <span className="text-[10px] text-muted-foreground">{mode === "buy" ? "Limit ₹500–₹50K" : "Minimum payout ₹500"}</span>
                    </div>
                    <div className="flex min-h-[74px] items-center rounded-2xl border border-input bg-muted/25 p-3 focus-within:border-foreground/60">
                      <div className="min-w-0 flex-1">
                        <input
                          value={mode === "buy" ? fiatAmount : cryptoAmount}
                          onChange={event => {
                            const value = event.target.value.replace(/[^\d.]/g, "");
                            mode === "buy" ? setFiatAmount(value) : setCryptoAmount(value);
                            setQuoteAge(42);
                            setError("");
                          }}
                          inputMode="decimal"
                          aria-label={mode === "buy" ? "INR amount to pay" : `${assetCode} amount to sell`}
                          className="w-full bg-transparent text-[25px] font-semibold text-foreground outline-none"
                        />
                        {mode === "sell" && <p className="mt-1 text-[10px] text-muted-foreground">≈ {formatINR(fiatReceived)}</p>}
                      </div>
                      {mode === "buy" ? (
                        <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/10 text-[10px] text-emerald-600">₹</span>
                          <span className="text-[12px] font-medium text-foreground">INR</span>
                        </div>
                      ) : (
                        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-2">
                          <AssetMark code={assetCode}/>
                          <select value={assetCode} onChange={event => changeAsset(event.target.value as AssetCode)} className="cursor-pointer bg-transparent text-[12px] font-medium text-foreground outline-none">
                            {ASSETS.map(item => <option key={item.code} value={item.code}>{item.code}</option>)}
                          </select>
                        </label>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[11px] font-medium text-foreground">{mode === "buy" ? "You receive" : "You get"}</label>
                    <div className="flex min-h-[74px] items-center rounded-2xl border border-border bg-muted/25 p-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-[25px] font-semibold text-foreground">{mode === "buy" ? formatCrypto(cryptoReceived, assetCode) : formatINR(fiatReceived, 0)}</p>
                      </div>
                      {mode === "buy" ? (
                        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-2">
                          <AssetMark code={assetCode}/>
                          <select value={assetCode} onChange={event => changeAsset(event.target.value as AssetCode)} className="cursor-pointer bg-transparent text-[12px] font-medium text-foreground outline-none">
                            {ASSETS.map(item => <option key={item.code} value={item.code}>{item.code}</option>)}
                          </select>
                        </label>
                      ) : (
                        <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/10 text-[10px] text-emerald-600">₹</span>
                          <span className="text-[12px] font-medium text-foreground">INR</span>
                        </div>
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between px-1 text-[10px] text-muted-foreground">
                      <span>Network · BEP20</span><span>1 {assetCode} = {formatINR(rate)}</span>
                    </div>
                  </div>

                  {mode === "buy" ? (
                    <div className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Pay using</label>
                        <div className="rounded-xl border border-input bg-card px-3.5 py-2.5"><p className="text-[12px] font-medium text-foreground">VPA</p><p className="mt-0.5 text-[10px] text-muted-foreground">payments@ardourlabs</p></div>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Destination wallet</label>
                        <button type="button" onClick={() => setWalletSheetOpen(true)} className="flex w-full items-center gap-3 rounded-xl border border-input bg-card px-3.5 py-3 text-left hover:bg-muted/25">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500"><Wallet size={14}/></span>
                          <span className="min-w-0 flex-1"><span className="block text-[11px] font-medium text-foreground">{SAVED_WALLETS.find(item => item.id === selectedWallet)?.label ?? "Custom wallet"}</span><span className="mt-0.5 block text-[9px] text-muted-foreground">{truncateAddress(walletAddress)} · BEP20</span></span>
                          <ChevronRight size={15} className="text-muted-foreground"/>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div><label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Settlement</label><div className="flex h-11 items-center gap-2 rounded-xl border border-border bg-muted/25 px-3 text-[12px] text-foreground"><Landmark size={13} className="text-muted-foreground"/> Verified bank account</div></div>
                  )}

                  <div className="overflow-hidden rounded-2xl border border-border bg-muted/20">
                    <button type="button" onClick={() => setShowFees(show => !show)} className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left">
                      <div>
                        <p className="text-[11px] text-muted-foreground">{mode === "buy" ? "You pay" : "Estimated payout"}</p>
                        <p className="mt-0.5 text-[13px] font-semibold text-foreground">{mode === "buy" ? formatINR(parsedFiat) : formatINR(fiatReceived)}</p>
                      </div>
                      <span className="text-[11px] font-medium text-indigo-500">{showFees ? "Hide fees" : "View fee details"}</span>
                    </button>
                    {showFees && (
                      <div className="space-y-2.5 border-t border-border px-4 py-3 text-[11px]">
                        <div className="flex justify-between text-muted-foreground"><span>Platform fee</span><span className="text-foreground">{formatINR(platformFee)}</span></div>
                        {mode === "buy" && <div className="flex justify-between text-muted-foreground"><span>Network fee · {formatCrypto(networkFeeCrypto, assetCode)} {assetCode}</span><span className="text-foreground">{formatINR(networkFeeFiat)}</span></div>}
                        {mode === "buy" && <div className="flex justify-between text-muted-foreground"><span>VPA processing fee</span><span className="text-foreground">{formatINR(gatewayFee)}</span></div>}
                        {mode === "sell" && <div className="flex justify-between text-muted-foreground"><span>1% TDS</span><span className="text-foreground">{formatINR(tdsFee)}</span></div>}
                        <div className="flex justify-between border-t border-dashed border-border pt-2.5 font-medium text-foreground"><span>Total fees</span><span>{formatINR(totalFees)}</span></div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between px-1">
                    <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"><Clock size={12}/> Quote {quoteAge ? `refreshes in 00:${String(quoteAge).padStart(2,"0")}` : "expired"}</span>
                    <button type="button" onClick={refreshQuote} className="inline-flex items-center gap-1 text-[10px] font-medium text-indigo-500"><RefreshCw size={11}/>Refresh</button>
                  </div>

                  {error && <ErrorMessage message={error}/>}
                  <PrimaryButton onClick={nextFromQuote} label="Continue" icon={<ArrowRight size={14}/>}/>
                </div>
              )}

              {step === "destination" && (
                <div className="space-y-5 p-5">
                  <FlowHeading
                    title={mode === "buy" ? "Choose a destination wallet" : "Choose your payout account"}
                    description={mode === "buy" ? `Your ${assetCode} will be sent on the ${network} network.` : "INR will be deposited only to a bank account verified against your KYC name."}
                  />

                  {mode === "buy" ? (
                    <>
                      <div className="space-y-2">
                        {SAVED_WALLETS.map(item => {
                          const selected = selectedWallet === item.id;
                          return (
                            <button key={item.id} type="button" onClick={() => { setSelectedWallet(item.id); setWalletAddress(item.address); setError(""); }} className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${selected ? "border-indigo-500/45 bg-indigo-500/5" : "border-border bg-card hover:bg-muted/30"}`}>
                              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${selected ? "bg-indigo-500 text-white" : "bg-muted text-muted-foreground"}`}><Wallet size={15}/></span>
                              <span className="min-w-0 flex-1"><span className="block text-[12px] font-medium text-foreground">{item.label}</span><span className="mt-0.5 block text-[10px] text-muted-foreground">{truncateAddress(item.address)} · {item.meta}</span></span>
                              <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${selected ? "border-indigo-500 bg-indigo-500 text-white" : "border-border"}`}>{selected && <Check size={10}/>}</span>
                            </button>
                          );
                        })}
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Wallet address</label>
                        <textarea value={walletAddress} onChange={event => { setWalletAddress(event.target.value); setSelectedWallet(""); setError(""); }} rows={3} className="w-full resize-none rounded-xl border border-input bg-card px-3.5 py-3 font-mono text-[12px] leading-5 text-foreground outline-none focus:border-foreground/60"/>
                      </div>
                      <div className="flex gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                        <AlertTriangle size={14} className="mt-0.5 flex-shrink-0 text-amber-500"/>
                        <p className="text-[10px] leading-4 text-muted-foreground">Only send to a wallet that supports {assetCode} on {network}. Transfers to an incompatible network cannot be reversed.</p>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-2">
                      {[
                        { id:"hdfc", bank:"HDFC Bank", account:"•••• 4821", holder:"Ardour Labs Private Limited", primary:true },
                        { id:"icici", bank:"ICICI Bank", account:"•••• 9084", holder:"Ardour Labs Private Limited", primary:false },
                      ].map(item => {
                        const selected = bankAccount === item.id;
                        return (
                          <button key={item.id} type="button" onClick={() => { setBankAccount(item.id); setError(""); }} className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${selected ? "border-indigo-500/45 bg-indigo-500/5" : "border-border bg-card hover:bg-muted/30"}`}>
                            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${selected ? "bg-indigo-500 text-white" : "bg-muted text-muted-foreground"}`}><Landmark size={15}/></span>
                            <span className="min-w-0 flex-1"><span className="flex items-center gap-2 text-[12px] font-medium text-foreground">{item.bank} {item.primary && <span className="status-tag border-indigo-500/20 bg-indigo-500/10 text-indigo-500">Primary</span>}</span><span className="mt-0.5 block text-[10px] text-muted-foreground">{item.account} · {item.holder}</span></span>
                            <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${selected ? "border-indigo-500 bg-indigo-500 text-white" : "border-border"}`}>{selected && <Check size={10}/>}</span>
                          </button>
                        );
                      })}
                      <button type="button" className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-input py-3 text-[11px] font-medium text-indigo-500"><Landmark size={13}/>Add another verified account</button>
                    </div>
                  )}

                  {error && <ErrorMessage message={error}/>}
                  <FlowActions onBack={goBack} onContinue={validateDestination}/>
                </div>
              )}

              {step === "review" && (
                <div className="space-y-5 p-5">
                  <FlowHeading title="Review your order" description="Rates are locked for this order after you confirm."/>
                  <div className="overflow-hidden rounded-2xl border border-border">
                    <SummaryRow label={mode === "buy" ? "You pay" : "You sell"} value={mode === "buy" ? formatINR(parsedFiat) : `${formatCrypto(parsedCrypto, assetCode)} ${assetCode}`}/>
                    <SummaryRow label={mode === "buy" ? "You receive" : "You receive"} value={mode === "buy" ? `${formatCrypto(cryptoReceived, assetCode)} ${assetCode}` : formatINR(fiatReceived)}/>
                    <SummaryRow label="Rate" value={`1 ${assetCode} = ${formatINR(rate)}`}/>
                    <SummaryRow label="Network" value={network}/>
                    {mode === "buy" && <SummaryRow label="Pay using" value="VPA · payments@ardourlabs"/>}
                    <SummaryRow label={mode === "buy" ? "Destination" : "Payout account"} value={mode === "buy" ? truncateAddress(walletAddress) : bankAccount === "hdfc" ? "HDFC Bank · •••• 4821" : "ICICI Bank · •••• 9084"}/>
                    <SummaryRow label="Total fees and taxes" value={formatINR(totalFees)} last/>
                  </div>

                  <button type="button" onClick={() => { setConfirmed(value => !value); setError(""); }} className="flex w-full items-start gap-3 rounded-xl border border-border bg-muted/20 p-3 text-left">
                    <span className={`mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border ${confirmed ? "border-indigo-500 bg-indigo-500 text-white" : "border-input bg-card"}`}>{confirmed && <Check size={11}/>}</span>
                    <span className="text-[10px] leading-4 text-muted-foreground">I confirm the amount, network, and destination are correct. I understand completed blockchain transfers cannot be reversed.</span>
                  </button>

                  {error && <ErrorMessage message={error}/>}
                  <FlowActions onBack={goBack} onContinue={confirmOrder} continueLabel={primaryLabel}/>
                </div>
              )}

              {step === "transfer" && mode === "sell" && (
                <div className="space-y-5 p-5">
                  <FlowHeading
                    title={`Deposit ${formatCrypto(parsedCrypto, assetCode)} ${assetCode}`}
                    description={`Send the exact amount on ${network}. We’ll transfer INR after the deposit is confirmed.`}
                  />
                  <div className="space-y-4">
                      <div className="rounded-2xl border border-border bg-muted/20 p-5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Treflo deposit address · {network}</p>
                        <div className="mt-3 flex items-center gap-2 rounded-xl border border-border bg-card p-3">
                          <p className="min-w-0 flex-1 break-all font-mono text-[11px] leading-5 text-foreground">0xf18d064ec3ab7b9e900e4daa89798d29e8b4eab5</p>
                          <button type="button" onClick={() => copy("0xf18d064ec3ab7b9e900e4daa89798d29e8b4eab5", "deposit")} className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground">{copied === "deposit" ? <Check size={13} className="text-emerald-500"/> : <Copy size={13}/>}</button>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
                          <div><p className="text-[10px] text-muted-foreground">Send exactly</p><p className="mt-1 text-[13px] font-semibold text-foreground">{formatCrypto(parsedCrypto, assetCode)} {assetCode}</p></div>
                          <div><p className="text-[10px] text-muted-foreground">Address expires</p><p className="mt-1 text-[12px] font-medium text-foreground">29:58 minutes</p></div>
                        </div>
                      </div>
                      <div className="flex gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3"><AlertTriangle size={14} className="mt-0.5 flex-shrink-0 text-amber-500"/><p className="text-[10px] leading-4 text-muted-foreground">Send only {assetCode} on {network}. A different asset, network, or amount may require manual recovery and additional fees.</p></div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"><Clock size={12}/>Order expires in 29:58</span>
                    <span className="status-tag border-amber-500/20 bg-amber-500/10 text-amber-500">Awaiting deposit</span>
                  </div>
                  <FlowActions onBack={goBack} onContinue={() => setStep("processing")} continueLabel="I’ve sent the crypto"/>
                </div>
              )}

              {step === "processing" && (
                <div className="px-5 py-16 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500"><RefreshCw size={21} className="animate-spin"/></span>
                  <h2 className="mt-4 text-[18px] font-semibold text-foreground">{mode === "buy" ? "Authorizing your VPA" : "Confirming your blockchain deposit"}</h2>
                  <p className="mx-auto mt-2 max-w-md text-[11px] leading-5 text-muted-foreground">{mode === "buy" ? "Your linked VPA is being charged securely. No manual payment is required." : "Deposit detected. We’re selling the asset and initiating the INR payout."}</p>
                  <div className="mx-auto mt-7 max-w-md overflow-hidden rounded-2xl border border-border text-left">
                    {(mode === "buy"
                      ? [["VPA authorization","Completed"],["Purchasing crypto","In progress"],["Sending to wallet","Waiting"]]
                      : [["Deposit found","Completed"],["Selling crypto","In progress"],["Sending INR to bank","Waiting"]]
                    ).map(([label,status], index) => (
                      <div key={label} className={`flex items-center justify-between px-4 py-3 ${index ? "border-t border-border" : ""}`}>
                        <span className="text-[11px] text-foreground">{label}</span>
                        <span className={`text-[10px] font-medium ${status === "Completed" ? "text-emerald-500" : status === "In progress" ? "text-indigo-500" : "text-muted-foreground"}`}>{status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step === "success" && (
                <div className="px-5 py-10 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500"><CheckCircle2 size={27}/></span>
                  <h2 className="mt-4 text-[20px] font-semibold text-foreground">{mode === "buy" ? "Purchase completed" : "Payout initiated"}</h2>
                  <p className="mx-auto mt-2 max-w-xs text-[11px] leading-5 text-muted-foreground">{mode === "buy" ? "Your USDT has been delivered successfully." : `${formatINR(fiatReceived)} is being transferred to your verified bank account.`}</p>
                  <div className="mx-auto mt-6 max-w-md rounded-2xl border border-border bg-muted/20 p-4 text-left">
                    <div className="border-b border-border pb-4 text-center"><p className="text-[10px] text-muted-foreground">You received</p><p className="mt-1 text-[24px] font-semibold text-foreground">{mode === "buy" ? `${formatCrypto(cryptoReceived, assetCode)} ${assetCode}` : formatINR(fiatReceived)}</p><p className="mt-1 text-[10px] text-emerald-600">Completed</p></div>
                    <div className="space-y-3 pt-4"><SummaryLine label="Paid from" value={mode === "buy" ? "payments@ardourlabs" : `${formatCrypto(parsedCrypto, assetCode)} ${assetCode}`}/><SummaryLine label={mode === "buy" ? "Destination" : "Payout account"} value={mode === "buy" ? truncateAddress(walletAddress) : "HDFC Bank · •••• 4821"}/><SummaryLine label="Network" value="BEP20"/><SummaryLine label="Order ID" value="RMP-28483"/></div>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => resetFlow(mode)} className="h-10 rounded-xl border border-border bg-card px-4 text-[11px] font-medium text-foreground hover:bg-muted">{mode === "buy" ? "Buy again" : "Sell again"}</button>
                    <button type="button" onClick={() => setView("orders")} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-4 text-[11px] font-medium text-white hover:bg-indigo-400">View order <ChevronRight size={13}/></button>
                  </div>
                </div>
              )}
                </div>
              )}

              {view === "orders" && (
                <div className="p-5">
                  <div className="mb-5"><h1 className="text-[18px] font-semibold text-foreground">Orders</h1><p className="mt-1 text-[10px] text-muted-foreground">Track all buy and sell transactions.</p></div>
                  <div className="overflow-hidden rounded-2xl border border-border">
                    {visibleOrders.map((order, index) => (
                      <button key={`${order.id}-${index}`} type="button" className="flex w-full items-center gap-3 border-t border-border px-4 py-3.5 text-left first:border-t-0 hover:bg-muted/30">
                        <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${order.mode === "Buy" ? "bg-indigo-500/10 text-indigo-500" : "bg-emerald-500/10 text-emerald-500"}`}>{order.mode === "Buy" ? <CreditCard size={15}/> : <Landmark size={15}/>}</span>
                        <span className="min-w-0 flex-1"><span className="block text-[11px] font-medium text-foreground">{order.mode} {order.asset}</span><span className="mt-0.5 block text-[9px] text-muted-foreground">{order.id} · {order.time}</span></span>
                        <span className="text-right"><span className="block text-[11px] font-medium text-foreground">{order.amount}</span><span className="mt-1 block"><StatusBadge status={order.status}/></span></span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {view === "account" && (
                <div className="space-y-4 p-5">
                  <div><h1 className="text-[18px] font-semibold text-foreground">Account</h1><p className="mt-1 text-[10px] text-muted-foreground">Business and verification details.</p></div>
                  <div className="rounded-2xl border border-border p-4">
                    <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500"><Building2 size={18}/></span><div><p className="text-[12px] font-medium text-foreground">Ardour Labs Private Limited</p><p className="mt-1 text-[9px] text-muted-foreground">CIN U72900KA2017PTC103112</p></div></div>
                    <div className="mt-4 border-t border-border pt-4"><SummaryLine label="Verification" value="KYC verified"/><div className="mt-3"><SummaryLine label="Daily ramp limit" value="₹2,00,000"/></div></div>
                  </div>
                  <div className="flex gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3"><ShieldCheck size={14} className="flex-shrink-0 text-emerald-500"/><p className="text-[10px] leading-4 text-muted-foreground">FIU-IND registered VDA service provider flow.</p></div>
                </div>
              )}

              {view === "help" && (
                <div className="space-y-4 p-5">
                  <div><h1 className="text-[18px] font-semibold text-foreground">Help & Support</h1><p className="mt-1 text-[10px] text-muted-foreground">Get help with your ramp transactions.</p></div>
                  {["Track an order","Payment or deposit issue","Wallet and network help","Fees, limits and compliance"].map(item => (
                    <button key={item} type="button" className="flex h-12 w-full items-center justify-between rounded-xl border border-border px-4 text-left text-[11px] font-medium text-foreground hover:bg-muted/30"><span>{item}</span><ChevronRight size={14} className="text-muted-foreground"/></button>
                  ))}
                  <button type="button" className="h-11 w-full rounded-xl bg-indigo-500 text-[12px] font-medium text-white hover:bg-indigo-400">Contact support</button>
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
            <footer className="flex h-11 flex-shrink-0 items-center justify-center gap-2 border-t border-border bg-card px-4 text-[9px] text-muted-foreground"><span>Powered by Ardour Labs</span><span className="inline-flex items-center gap-1 text-emerald-600"><ShieldCheck size={11}/> Secure</span></footer>
          </section>
        </div>
      )}
    </div>
  );
}

function FlowHeading({ title, description }: { title: string; description: string }) {
  return <div><h2 className="text-[17px] font-semibold text-foreground">{title}</h2><p className="mt-1 text-[11px] leading-5 text-muted-foreground">{description}</p></div>;
}

function ErrorMessage({ message }: { message: string }) {
  return <div className="flex gap-2 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-[10px] leading-4 text-rose-500"><AlertTriangle size={13} className="mt-0.5 flex-shrink-0"/>{message}</div>;
}

function PrimaryButton({ onClick, label, icon }: { onClick: () => void; label: string; icon?: React.ReactNode }) {
  return <button type="button" onClick={onClick} className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-4 text-[12px] font-medium text-white transition-colors hover:bg-indigo-400">{label}{icon}</button>;
}

function FlowActions({ onBack, onContinue, continueLabel = "Continue" }: { onBack: () => void; onContinue: () => void; continueLabel?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 pt-1">
      <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-[11px] font-medium text-foreground hover:bg-muted"><ArrowLeft size={13}/>Back</button>
      <button type="button" onClick={onContinue} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-indigo-500 px-5 text-[11px] font-medium text-white hover:bg-indigo-400">{continueLabel}<ArrowRight size={13}/></button>
    </div>
  );
}

function SummaryRow({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return <div className={`flex items-center justify-between gap-4 px-4 py-3 text-[11px] ${last ? "" : "border-b border-border"}`}><span className="text-muted-foreground">{label}</span><span className="text-right font-medium text-foreground">{value}</span></div>;
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4 text-[10px]"><span className="text-muted-foreground">{label}</span><span className="text-right font-medium text-foreground">{value}</span></div>;
}
