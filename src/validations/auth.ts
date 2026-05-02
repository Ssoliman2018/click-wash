import { z } from 'zod';

import { isValidEgyptianMobileE164 } from '../lib/phone-eg';

const phoneField = z
  .string()
  .trim()
  .min(1, 'Enter your phone number')
  .refine((val) => isValidEgyptianMobileE164(val), {
    message: 'Enter a full Egyptian mobile: 11 digits starting with 01 (e.g. 01012345678).',
  });

export const loginPhoneFormSchema = z.object({
  phone: phoneField,
});

export const otpVerifyFormSchema = z.object({
  code: z
    .string()
    .length(6, 'Enter the 6-digit code')
    .regex(/^\d{6}$/, 'Digits only'),
});

/** @deprecated Use loginPhoneFormSchema */
export const phoneSchema = loginPhoneFormSchema;
/** @deprecated Use otpVerifyFormSchema */
export const otpSchema = otpVerifyFormSchema;
