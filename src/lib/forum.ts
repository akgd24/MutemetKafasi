// Forum: tarayıcıda çalışan ortak yardımcılar (Supabase istemcisi, oturum, biçimlendirme).
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { FORUM, CATEGORIES } from '../site.config';

export const KATEGORILER = [...CATEGORIES.map((c) => c.name), 'Genel'];
export const forumHazir = Boolean(FORUM.supabaseUrl && FORUM.supabaseAnonKey);

let istemci: SupabaseClient | undefined;
export function sb(): SupabaseClient {
  if (!istemci) istemci = createClient(FORUM.supabaseUrl, FORUM.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return istemci;
}

export interface Ben { id: string; email?: string; rumuz: string; is_admin: boolean; banned: boolean }

export async function ben(): Promise<Ben | null> {
  const { data: { session } } = await sb().auth.getSession();
  if (!session) return null;
  const { data } = await sb().from('profiles').select('rumuz,is_admin,banned').eq('id', session.user.id).maybeSingle();
  return { id: session.user.id, email: session.user.email, rumuz: data?.rumuz ?? '', is_admin: !!data?.is_admin, banned: !!data?.banned };
}

/** HTML'e güvenle yazmak için kaçış */
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

/** Kullanıcı metni: kaçış + http(s) bağlantılarını güvenli, nofollow bağlantıya çevir */
export const metin = (s: string) => esc(s).replace(/https?:\/\/[^\s<>"']+/g, (u) =>
  `<a href="${u}" target="_blank" rel="nofollow ugc noopener">${u.length > 60 ? u.slice(0, 57) + '…' : u}</a>`);

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
export function zaman(iso: string) {
  const d = new Date(iso); const sn = (Date.now() - d.getTime()) / 1000;
  if (sn < 60) return 'az önce';
  if (sn < 3600) return `${Math.floor(sn / 60)} dk önce`;
  if (sn < 86400) return `${Math.floor(sn / 3600)} saat önce`;
  if (sn < 86400 * 7) return `${Math.floor(sn / 86400)} gün önce`;
  return `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}`;
}

/** Supabase hata mesajlarını Türkçeleştir */
export function hata(e: unknown): string {
  const m = (e as any)?.message ?? String(e ?? '');
  const tablo: [RegExp, string][] = [
    [/Invalid login credentials/i, 'E-posta ya da şifre hatalı.'],
    [/Email not confirmed/i, 'E-posta adresiniz henüz doğrulanmadı. Gelen kutunuzdaki (ve gereksiz klasöründeki) doğrulama bağlantısına tıklayın.'],
    [/already registered|already been registered/i, 'Bu e-posta adresiyle zaten bir üyelik var. Giriş yapmayı ya da şifre yenilemeyi deneyin.'],
    [/Password should be at least|weak password/i, 'Şifre en az 8 karakter olmalı; harf ve rakam karıştırın.'],
    [/rate limit|too many requests|For security purposes/i, 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin.'],
    [/Unable to validate email|invalid email|Email address .* is invalid/i, 'Geçerli bir e-posta adresi girin.'],
    [/profiles_rumuz_key|duplicate key.*rumuz/i, 'Bu rumuz başka bir üye tarafından kullanılıyor.'],
    [/Database error saving new user/i, 'Üyelik oluşturulamadı. Rumuz başka biri tarafından alınmış ya da geçersiz olabilir.'],
    [/violates check constraint/i, 'Girdiğiniz metin çok kısa ya da çok uzun.'],
    [/row-level security/i, 'Bu işlem için yetkiniz yok. Hesabınız kısıtlanmış olabilir.'],
    [/Failed to fetch|NetworkError|Load failed/i, 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.'],
  ];
  for (const [r, t] of tablo) if (r.test(m)) return t;
  return m || 'Beklenmeyen bir hata oluştu.';
}

/** Giriş sonrası dönülecek adres: yalnızca site içi forum adresleri */
export function geriAdres(varsayilan = '/forum') {
  const g = new URLSearchParams(location.search).get('geri') ?? '';
  return /^\/forum(\/|\?|$)/.test(g) ? g : varsayilan;
}
export const girisAdresi = () => `/forum/giris?geri=${encodeURIComponent(location.pathname + location.search)}`;

export const RUMUZ_RE = /^[A-Za-z0-9ÇĞİÖŞÜçğıöşü_.-]{3,24}$/;
