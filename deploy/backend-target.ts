// Build-time backend selection for VPS releases. Production is the default;
// the POC must be requested explicitly and may only use the self-hosted API.
export const POC_BACKEND_URL = 'https://poc-api.jaihindbharat.com';

type Env = Record<string, string | undefined>;

function isPrivateKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true;
  const payload = key.split('.')[1];
  if (!payload) return false;
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { role?: unknown };
    return claims.role === 'service_role';
  } catch {
    return false;
  }
}

export function resolveBackendTarget(env: Env, productionUrl: string) {
  const target = env['JHB_BACKEND_TARGET'] || 'production';
  if (target !== 'production' && target !== 'poc') throw new Error('JHB_BACKEND_TARGET must be "production" or "poc"');

  if (target === 'poc') {
    const url = env['SUPABASE_URL'];
    const key = env['SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key) throw new Error('POC builds require SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY');
    if (url !== POC_BACKEND_URL) throw new Error(`POC builds must use ${POC_BACKEND_URL}`);
    const viteUrl = env['VITE_SUPABASE_URL'];
    const viteKey = env['VITE_SUPABASE_PUBLISHABLE_KEY'];
    if ((viteUrl && viteUrl !== url) || (viteKey && viteKey !== key)) throw new Error('POC build overrides must match SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY');
    if (isPrivateKey(key) || key === env['SUPABASE_SERVICE_ROLE_KEY']) throw new Error('The browser requires a publishable key, never a private key');
    return { target, url, key } as const;
  }

  const url = env['VITE_SUPABASE_URL'] || env['SUPABASE_URL'];
  const key = env['VITE_SUPABASE_PUBLISHABLE_KEY'] || env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('Configure SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY before building the VPS release');
  if (url !== productionUrl) throw new Error('VPS builds must use the existing external backend');
  if (isPrivateKey(key)) throw new Error('The browser requires a publishable key, never a private key');
  return { target, url, key } as const;
}
