/**
 * P0-12 — Disposable email domain blocklist
 * Static list of the most common throwaway email providers.
 * Update by adding domains below — no infra required.
 */
const DISPOSABLE_DOMAINS = new Set([
  // Major disposable providers
  'mailinator.com', 'guerrillamail.com', 'yopmail.com', 'tempmail.com',
  'throwaway.email', 'trashmail.com', 'temp-mail.org', 'getairmail.com',
  'fakeinbox.com', 'maildrop.cc', 'dispostable.com', 'spamgourmet.com',
  '10minutemail.com', '10minutemail.net', '10minutemail.org',
  'mailnull.com', 'mohmal.com', 'spam4.me',
  'temporary-mail.com', 'tempr.email', 'discard.email',
  // Guerrillamail variants
  'guerrillamail.info', 'guerrillamail.biz', 'guerrillamail.de',
  'guerrillamail.net', 'guerrillamail.org', 'guerrillamailblock.com',
  'sharklasers.com', 'grr.la',
  // Fake name generator domains
  'armyspy.com', 'cuvox.de', 'dayrep.com', 'einrot.com',
  'fleckens.hu', 'gustr.com', 'jourrapide.com', 'rhyta.com',
  'superrito.com', 'teleworm.us', 'inoutmail.com',
  // Other common ones
  'spamoff.de', 'spamcero.com', 'spamfree24.org', 'spamfree.eu',
  'spambob.com', 'mailme.lv', 'mailscrap.com', 'mailnew.com',
  'trbvm.com', 'nwytg.com', 'emkei.cz', 'notmailinator.com',
  'trashmail.me', 'trashmail.at', 'trashmail.io', 'trashmail.net',
  'throwam.com', 'throwam.net', 'getnada.com', 'mailsac.com',
  'yopmail.fr', 'cool.fr.nf', 'jetable.fr.nf', 'nospam.ze.tc',
  'nomail.xl.cx', 'mega.zik.dj', 'speed.1s.fr', 'courriel.fr.nf',
  'moncourrier.fr.nf', 'monemail.fr.nf', 'monmail.fr.nf',
  'filzmail.com', 'tempinbox.com', 'tempinbox.net',
  'spaml.de', 'spaml.com', 'spamgap.com',
  'anonbox.net', 'sogetthis.com', 'spamherelots.com',
  'mailnesia.com', 'mailexpire.com', 'spoofmail.de',
  'uggsrock.com', 'wegwerfmail.de', 'wegwerfmail.info',
  'wegwerfmail.net', 'wegwerfmail.org',
]);

/**
 * Returns true if the email uses a known disposable/throwaway domain.
 * Check is case-insensitive.
 */
export function isDisposableEmail(email: string): boolean {
  const domain = email.toLowerCase().split('@')[1];
  if (!domain) return false;
  return DISPOSABLE_DOMAINS.has(domain);
}
