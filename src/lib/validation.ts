// Shared client + server validation helpers for contact, shipping, and payment forms.

export type PaymentMethod = "card" | "bank_transfer" | "cod";

export interface CardDetailsInput {
  cardholderName?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
}

export interface BankTransferDetailsInput {
  accountName?: string;
  transferReference?: string;
}

export interface CodDetailsInput {
  confirmed?: boolean;
}

export interface PaymentDetailsInput {
  card?: CardDetailsInput;
  bankTransfer?: BankTransferDetailsInput;
  cod?: CodDetailsInput;
}

export const STORE_BANK_DETAILS = {
  accountName: "AI Automotive UK Ltd",
  bankName: "Barclays Business UK",
  sortCode: "20-40-71",
  accountNumber: "84920174",
  iban: "GB82 BARC 2040 7184 9201 74",
  bic: "BUKBGB22",
} as const;

const PHONE_ALLOWED_RE = /^\+?[\d\s().-]+$/;

/**
 * Strips formatting separators while keeping a leading "+" if present.
 */
export function normalizePhoneNumber(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, " ");
  return trimmed;
}

/**
 * Returns only digits from a phone string.
 */
export function extractPhoneDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

function hasBalancedParentheses(value: string): boolean {
  let depth = 0;
  for (const ch of value) {
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

/**
 * Global phone validator compatible with E.164 international and local formats.
 * Returns an error message string when invalid, or null when valid.
 */
export function validatePhoneNumber(
  raw: string | undefined | null,
  options?: { required?: boolean; label?: string }
): string | null {
  const required = options?.required ?? false;
  const label = options?.label ?? "Phone number";
  const value = (raw ?? "").trim();

  if (!value) {
    return required ? `${label} is required.` : null;
  }

  if (!PHONE_ALLOWED_RE.test(value) || !hasBalancedParentheses(value)) {
    return `Enter a valid ${label.toLowerCase()} (digits, spaces, +, -, or parentheses only).`;
  }

  if ((value.match(/\+/g) ?? []).length > 1 || (value.includes("+") && !value.startsWith("+"))) {
    return `Use a single leading "+" for country code (e.g. +44 7700 900123).`;
  }

  const digits = extractPhoneDigits(value);
  if (digits.length < 7 || digits.length > 15) {
    return `Enter a valid ${label.toLowerCase()} (7–15 digits, e.g. +44 7700 900123).`;
  }

  // Reject obviously fake single-digit repeats like 00000000 or 1111111111
  if (/^(\d)\1+$/.test(digits)) {
    return `Enter a real ${label.toLowerCase()}.`;
  }

  // UK mobile/landline sanity check when +44 prefix is explicitly entered
  if (value.startsWith("+44") && (digits.length < 11 || digits.length > 12)) {
    return "Enter a valid UK phone number (e.g. +44 7700 900123).";
  }

  return null;
}

export function isValidPhoneNumber(raw: string | undefined | null, required = false): boolean {
  return validatePhoneNumber(raw, { required }) === null;
}

export function validateEmail(raw: string | undefined | null, required = true): string | null {
  const value = (raw ?? "").trim();
  if (!value) return required ? "Email address is required." : null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
    return "Enter a valid email address.";
  }
  return null;
}

export function validatePostalCode(
  raw: string | undefined | null,
  country?: string
): string | null {
  const value = (raw ?? "").trim();
  if (!value) return "Postal code is required.";
  if (country === "United Kingdom") {
    const ukRe = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
    if (!ukRe.test(value)) {
      return "Enter a valid UK postcode (e.g. M17 1EX).";
    }
    return null;
  }
  if (value.length < 3 || value.length > 12 || !/^[A-Za-z0-9\s-]+$/.test(value)) {
    return "Enter a valid postal code.";
  }
  return null;
}

// ============================================================================
// Payment Helpers & Validation (Simulated — never store raw PAN or CVV)
// ============================================================================

export function detectCardBrand(rawNumber: string): "Visa" | "Mastercard" | "Amex" | "Discover" | "Card" {
  const digits = rawNumber.replace(/\D/g, "");
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "Amex";
  if (/^(6011|65|64[4-9])/.test(digits)) return "Discover";
  return "Card";
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 19);
  const brand = detectCardBrand(digits);
  if (brand === "Amex") {
    const part1 = digits.slice(0, 4);
    const part2 = digits.slice(4, 10);
    const part3 = digits.slice(10, 15);
    return [part1, part2, part3].filter(Boolean).join(" ");
  }
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function formatCardExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function passesLuhnCheck(rawNumber: string): boolean {
  const digits = rawNumber.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function validateCardDetails(
  input: CardDetailsInput | undefined,
  nowDate?: Date
): { errors: Record<string, string>; cardBrand?: string; cardLast4?: string } {
  const errors: Record<string, string> = {};
  const name = (input?.cardholderName ?? "").trim();
  const digits = (input?.cardNumber ?? "").replace(/\D/g, "");
  const expiry = (input?.expiry ?? "").trim();
  const cvv = (input?.cvv ?? "").replace(/\D/g, "");
  const brand = detectCardBrand(digits);

  if (name.length < 3 || !/[A-Za-z]/.test(name)) {
    errors.cardholderName = "Enter the name shown on your card.";
  }

  if (!digits) {
    errors.cardNumber = "Card number is required.";
  } else if (!passesLuhnCheck(digits)) {
    errors.cardNumber = "Enter a valid card number.";
  }

  const expMatch = expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!expMatch) {
    errors.expiry = "Enter expiry as MM/YY.";
  } else {
    const month = Number(expMatch[1]);
    const year = 2000 + Number(expMatch[2]);
    const ref = nowDate ?? new Date();
    const currentYear = ref.getFullYear();
    const currentMonth = ref.getMonth() + 1;
    if (month < 1 || month > 12) {
      errors.expiry = "Expiry month must be 01–12.";
    } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
      errors.expiry = "This card has expired.";
    }
  }

  const expectedCvvLength = brand === "Amex" ? 4 : 3;
  if (!cvv) {
    errors.cvv = "Security code is required.";
  } else if (cvv.length !== expectedCvvLength) {
    errors.cvv = `Enter a ${expectedCvvLength}-digit security code.`;
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    errors,
    cardBrand: brand,
    cardLast4: digits.slice(-4),
  };
}

export function validateBankTransferDetails(
  input: BankTransferDetailsInput | undefined
): { errors: Record<string, string>; transferRef?: string } {
  const errors: Record<string, string> = {};
  const accountName = (input?.accountName ?? "").trim();
  const ref = (input?.transferReference ?? "").trim();

  if (accountName.length < 2) {
    errors.bankAccountName = "Enter the sender or account holder name.";
  }

  if (ref && (ref.length < 4 || ref.length > 32 || !/^[A-Za-z0-9\s-]+$/.test(ref))) {
    errors.bankReference = "Reference must be 4–32 letters, numbers, or hyphens.";
  }

  return {
    errors,
    transferRef: ref ? ref.toUpperCase().replace(/\s+/g, "-") : undefined,
  };
}

export function validatePaymentSubmission(
  method: PaymentMethod,
  details: PaymentDetailsInput | undefined,
  nowDate?: Date
): {
  errors: Record<string, string>;
  cardBrand?: string;
  cardLast4?: string;
  transferRef?: string;
} {
  if (method === "card") {
    return validateCardDetails(details?.card, nowDate);
  }
  if (method === "bank_transfer") {
    return validateBankTransferDetails(details?.bankTransfer);
  }
  if (!details?.cod?.confirmed) {
    return {
      errors: {
        codConfirmed: "Please confirm you will pay the courier on delivery.",
      },
    };
  }
  return { errors: {} };
}
