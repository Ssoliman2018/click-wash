import { z } from 'zod';

import { COMPOUND_OPTIONS } from '../data/compounds.catalog';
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

const compoundList = COMPOUND_OPTIONS as readonly string[];

export const createAccountFormSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name'),
    phone: phoneField,
    email: z.string().trim().email('Enter a valid email'),
    compound: z
      .string()
      .min(1, 'Select a compound')
      .refine((v) => compoundList.includes(v), { message: 'Select a compound' }),
    addressLine: z.string().trim().min(3, 'Enter your villa or unit address'),
    password: z.string().min(8, 'Use at least 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type CreateAccountFormValues = z.infer<typeof createAccountFormSchema>;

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
