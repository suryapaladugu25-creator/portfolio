const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

/** Strip unsafe ASCII control characters from single-line strings */
export function sanitizeLine(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\x00-\x1F\x7F]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Strip unsafe ASCII control characters from multi-line text while keeping newlines */
export function sanitizeMultiline(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
}

/** Allow only http(s), mailto, or root-relative paths to prevent javascript: URLs */
export function getSafeUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function validateContactForm(input: ContactFormInput): {
  valid: boolean;
  error?: string;
  sanitized: ContactFormInput;
} {
  const sanitized: ContactFormInput = {
    name: sanitizeLine(input.name),
    email: sanitizeLine(input.email).toLowerCase(),
    subject: sanitizeLine(input.subject),
    message: sanitizeMultiline(input.message),
  };

  if (!sanitized.name) {
    return { valid: false, error: 'Please enter your full name.', sanitized };
  }
  if (sanitized.name.length < 2 || sanitized.name.length > 120) {
    return {
      valid: false,
      error: 'Full name must be between 2 and 120 characters.',
      sanitized,
    };
  }

  if (!sanitized.email) {
    return { valid: false, error: 'Please enter your email address.', sanitized };
  }
  if (sanitized.email.length > 254 || !EMAIL_REGEX.test(sanitized.email)) {
    return {
      valid: false,
      error: 'Please enter a valid email address (e.g., recruiter@company.com).',
      sanitized,
    };
  }

  if (sanitized.subject.length > 200) {
    return {
      valid: false,
      error: 'Subject must be 200 characters or fewer.',
      sanitized,
    };
  }

  if (!sanitized.message) {
    return { valid: false, error: 'Please enter a message.', sanitized };
  }
  if (sanitized.message.length < 10) {
    return {
      valid: false,
      error: 'Please write at least 10 characters so I have enough context to reply.',
      sanitized,
    };
  }
  if (sanitized.message.length > 4000) {
    return {
      valid: false,
      error: 'Message must be 4000 characters or fewer.',
      sanitized,
    };
  }

  return { valid: true, sanitized };
}

const LAST_SUBMIT_KEY = 'surya_contact_last_submit';
export const CONTACT_COOLDOWN_MS = 5_000;

export function getRemainingCooldownSeconds(): number {
  try {
    const raw = localStorage.getItem(LAST_SUBMIT_KEY);
    if (!raw) return 0;
    const elapsed = Date.now() - Number(raw);
    if (Number.isNaN(elapsed) || elapsed >= CONTACT_COOLDOWN_MS) return 0;
    return Math.ceil((CONTACT_COOLDOWN_MS - elapsed) / 1000);
  } catch {
    return 0;
  }
}

export function markContactSubmitted(): void {
  try {
    localStorage.setItem(LAST_SUBMIT_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
}

