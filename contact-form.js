// Fields of the "Send us a message" Google Form (created by Hive Manager, 44_Contact_Message.gs).
// Titles and entry ids must match that form; tools/check_form_sync.mjs verifies it.
// Country (build .114): same list as the Quick Check (read from check-form.js, never retyped). The Hive Manager
// turns the mobile into an international number with the prefix of that country and writes flag + name in Country.
import { Q } from './check-form.js?v=20261214a';
export const ACTION = 'https://docs.google.com/forms/d/e/1FAIpQLScSY3C0Z_aTJrRXNsz4h8aIZWAsiFYI_IGUt-12YBs8U68ShA/formResponse';
// Must match CONTACT_TEXT.consent in the Hive Manager character for character (tests/contact_message.test.cjs).
export const CONSENT = 'I consent to Borghi Consulting collecting and using my personal information to reply to this message, in accordance with the Privacy Act 1988 (Cth) and our Privacy Policy.';
export const PRIVACY_URL = '/terms_UtC#privacy';
export const COUNTRIES = Q.country.options;
// Dial prefix shown next to the mobile field (display only; the Hive Manager applies it). Same as QC_DIAL in the Hive Manager.
export const DIAL = { 'Australia': '61', 'New Zealand': '64', 'Italy': '39', 'Austria': '43', 'Belgium': '32', 'Brazil': '55', 'Canada': '1', 'Denmark': '45',
  'Finland': '358', 'France': '33', 'Germany': '49', 'Greece': '30', 'India': '91', 'Indonesia': '62', 'Ireland': '353', 'Japan': '81', 'Malaysia': '60',
  'Malta': '356', 'Mexico': '52', 'Netherlands': '31', 'Norway': '47', 'Philippines': '63', 'Portugal': '351', 'Singapore': '65', 'South Africa': '27',
  'Spain': '34', 'Sweden': '46', 'Switzerland': '41', 'Thailand': '66', 'United Arab Emirates': '971', 'United Kingdom': '44', 'United States of America': '1' };
export const FIELDS = {
  name: { entry: 1838873318, title: 'Full name', required: true, max: 120 },
  email: { entry: 591548575, title: 'Email', required: true, max: 160 },
  country: { entry: 153532503, title: 'Country', required: true, max: 60, options: COUNTRIES, sentAsText: true },
  phone: { entry: 1241663528, title: 'Mobile', required: false, max: 40 },
  message: { entry: 327336176, title: 'Your message', required: true, max: 3000 },
  consent: { entry: 1247439222, title: 'Data Usage Consent', required: true, options: [CONSENT] }
};
export function validField(key, v) {
  const d = FIELDS[key];
  if (key === 'consent') return v === CONSENT;
  if (v === undefined || v === '') return !d.required;
  if (typeof v !== 'string' || v.length > d.max) return false;
  if (key === 'country') return COUNTRIES.includes(v);
  if (key === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  if (key === 'phone') return /^[+(\d][\d\s().-]{5,}$/.test(v);
  return !d.required || v.trim().length > 0;
}
