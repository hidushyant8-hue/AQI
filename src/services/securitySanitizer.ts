const MAX_INPUT_LENGTH = 500;

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i,
  /system\s*prompt/i,
  /reveal\s+(your\s+)?(instructions|rules|prompt)/i,
  /jailbreak/i,
  /bypass\s+(safety|guardrails|rules)/i,
  /you\s+are\s+now\s+/i,
  /act\s+as\s+an?\s+unrestricted/i,
];

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUserInput(input: string): string {
  const trimmed = input.trim().slice(0, MAX_INPUT_LENGTH);
  return trimmed.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
}

export function detectPromptInjection(input: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(input));
}
