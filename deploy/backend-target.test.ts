import { describe, expect, it } from 'vitest';
import { POC_BACKEND_URL, resolveBackendTarget } from './backend-target';

const PROD = 'https://prod.example.co';
const jwt = (role: string) => `x.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.y`;
const poc = { JHB_BACKEND_TARGET: 'poc', SUPABASE_URL: POC_BACKEND_URL, SUPABASE_PUBLISHABLE_KEY: jwt('anon') };

describe('resolveBackendTarget', () => {
  it('defaults to production and keeps its backend', () => {
    expect(resolveBackendTarget({ SUPABASE_URL: PROD, SUPABASE_PUBLISHABLE_KEY: 'pk' }, PROD)).toEqual({ target: 'production', url: PROD, key: 'pk' });
  });
  it('rejects the POC backend without the explicit POC target', () => {
    expect(() => resolveBackendTarget({ SUPABASE_URL: POC_BACKEND_URL, SUPABASE_PUBLISHABLE_KEY: 'pk' }, PROD)).toThrow();
  });
  it('accepts only the self-hosted backend for POC builds', () => {
    expect(resolveBackendTarget(poc, PROD)).toMatchObject({ target: 'poc', url: POC_BACKEND_URL });
    expect(() => resolveBackendTarget({ ...poc, SUPABASE_URL: PROD }, PROD)).toThrow(POC_BACKEND_URL);
    expect(() => resolveBackendTarget({ ...poc, VITE_SUPABASE_URL: PROD }, PROD)).toThrow('match');
    expect(() => resolveBackendTarget({ ...poc, VITE_SUPABASE_PUBLISHABLE_KEY: 'other' }, PROD)).toThrow('match');
  });
  it('fails POC builds with missing values', () => {
    expect(() => resolveBackendTarget({ JHB_BACKEND_TARGET: 'poc', SUPABASE_URL: POC_BACKEND_URL }, PROD)).toThrow('require');
    expect(() => resolveBackendTarget({ JHB_BACKEND_TARGET: 'poc', SUPABASE_PUBLISHABLE_KEY: 'pk', VITE_SUPABASE_URL: POC_BACKEND_URL }, PROD)).toThrow('require');
  });
  it('never puts a private key in the browser', () => {
    expect(() => resolveBackendTarget({ ...poc, SUPABASE_PUBLISHABLE_KEY: jwt('service_role') }, PROD)).toThrow('publishable');
    expect(() => resolveBackendTarget({ ...poc, SUPABASE_SERVICE_ROLE_KEY: poc.SUPABASE_PUBLISHABLE_KEY }, PROD)).toThrow('publishable');
    expect(() => resolveBackendTarget({ SUPABASE_URL: PROD, SUPABASE_PUBLISHABLE_KEY: 'sb_secret_x' }, PROD)).toThrow('publishable');
  });
  it('rejects unknown targets', () => {
    expect(() => resolveBackendTarget({ ...poc, JHB_BACKEND_TARGET: 'staging' }, PROD)).toThrow();
  });
});
