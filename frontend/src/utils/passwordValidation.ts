export interface PasswordRule {
  key: string;
  test: (p: string) => boolean;
}

export const PASSWORD_RULES: PasswordRule[] = [
  { key: "auth.passwordRules.minLength", test: (p) => p.length >= 8 },
  { key: "auth.passwordRules.uppercase", test: (p) => /[A-Z]/.test(p) },
  { key: "auth.passwordRules.number",    test: (p) => /[0-9]/.test(p) },
  { key: "auth.passwordRules.special",   test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export function failingRules(password: string): string[] {
  return PASSWORD_RULES.filter((r) => !r.test(password)).map((r) => r.key);
}

export function isPasswordValid(password: string): boolean {
  return failingRules(password).length === 0;
}
