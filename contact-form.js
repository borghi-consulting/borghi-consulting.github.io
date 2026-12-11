// Fields of the "Send us a message" Google Form (created by Hive Manager, 44_Contact_Message.gs).
// Titles and entry ids must match that form; tools/check_form_sync.mjs verifies it.
export const ACTION = 'https://docs.google.com/forms/d/e/1FAIpQLScSY3C0Z_aTJrRXNsz4h8aIZWAsiFYI_IGUt-12YBs8U68ShA/formResponse';
export const CONSENT = 'I consent to Borghi Consulting using my personal data to provide the requested services, in accordance with applicable privacy laws and regulations.';
export const FIELDS = {
  name: { entry: 1838873318, title: 'Full name', required: true, max: 120 },
  email: { entry: 591548575, title: 'Email', required: true, max: 160 },
  phone: { entry: 1241663528, title: 'Mobile', required: false, max: 40 },
  message: { entry: 327336176, title: 'Your message', required: true, max: 3000 },
  consent: { entry: 1247439222, title: 'Data Usage Consent', required: true, options: [CONSENT] }
};
export function validField(key, v) {
  const d = FIELDS[key];
  if (key === 'consent') return v === CONSENT;
  if (v === undefined || v === '') return !d.required;
  if (typeof v !== 'string' || v.length > d.max) return false;
  if (key === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  return !d.required || v.trim().length > 0;
}
