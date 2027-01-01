import type { CaptchaConfig } from '@/core/captcha/types';

export const ENFORCE_CAPTCHA: CaptchaConfig = {
  mode: 'enforce',
  actionModes: { payment: 'enforce', service_create: 'enforce' },
  siteKey: 'fake-site-key',
  issuer: 'https://captcha.example.test',
  actions: {
    login: 'login',
    register: 'register',
    reset: 'reset',
    email: 'email',
    payment: 'payment',
    service_create: 'service_create',
  },
};
