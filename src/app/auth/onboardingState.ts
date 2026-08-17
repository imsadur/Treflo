export type ProgressStatus = "not_started" | "in_progress" | "completed" | "failed";
export type KycStatus = "pending" | "in_progress" | "completed" | "incomplete" | "failed";
export type OnboardingStage =
  | "account"
  | "mobile"
  | "account_processing"
  | "account_success"
  | "business"
  | "email"
  | "kyc_intro"
  | "kyc_external"
  | "dashboard";

export type OnboardingState = {
  stage: OnboardingStage;
  accountStatus: ProgressStatus;
  mobileVerificationStatus: ProgressStatus;
  basicInformationStatus: ProgressStatus;
  emailVerificationStatus: ProgressStatus;
  kycStatus: KycStatus;
  fullName: string;
  email: string;
  phoneCountry: string;
  mobile: string;
  businessName: string;
  businessCategory: string;
  industry: string;
  gstin: string;
  updatedAt: string;
};

export const ONBOARDING_STORAGE_KEY = "treflopay_onboarding_v2";

export const DEFAULT_ONBOARDING_STATE: OnboardingState = {
  stage: "account",
  accountStatus: "not_started",
  mobileVerificationStatus: "not_started",
  basicInformationStatus: "not_started",
  emailVerificationStatus: "not_started",
  kycStatus: "pending",
  fullName: "",
  email: "",
  phoneCountry: "IN",
  mobile: "",
  businessName: "",
  businessCategory: "",
  industry: "",
  gstin: "",
  updatedAt: new Date(0).toISOString(),
};

export function readOnboardingState(): OnboardingState {
  try {
    const stored = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!stored) return { ...DEFAULT_ONBOARDING_STATE };
    return { ...DEFAULT_ONBOARDING_STATE, ...JSON.parse(stored) } as OnboardingState;
  } catch {
    return { ...DEFAULT_ONBOARDING_STATE };
  }
}

export function writeOnboardingState(state: OnboardingState) {
  localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify({ ...state, updatedAt: new Date().toISOString() }));
}

export function updateStoredOnboardingState(patch: Partial<OnboardingState>) {
  const next = { ...readOnboardingState(), ...patch, updatedAt: new Date().toISOString() };
  writeOnboardingState(next);
  return next;
}

export function normalizeKycStatus(value: string | null): KycStatus | null {
  if (!value) return null;
  const normalized = value.toLowerCase();
  if (normalized === "approved" || normalized === "complete" || normalized === "completed") return "completed";
  if (normalized === "pending" || normalized === "in_progress" || normalized === "processing") return "in_progress";
  if (normalized === "incomplete") return "incomplete";
  if (normalized === "failed" || normalized === "rejected") return "failed";
  return null;
}
