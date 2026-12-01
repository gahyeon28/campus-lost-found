import { createClient } from '@supabase/supabase-js';

let client;

// 브라우저용 클라이언트. 빌드(사전 렌더링) 중에는 만들지 않도록 처음 호출될 때 생성한다.
export function supabase() {
  if (!client) {
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  }
  return client;
}

// 사진 저장소는 비공개라 1시간짜리 임시 링크를 받는다. 같은 순간에 요청된 사진은 한 번에 묶어 요청하고,
// 만료 10분 전까지는 받아 둔 링크를 다시 쓴다.
const SIGN_SECONDS = 3600;
const cache = new Map(); // path -> { url, until }
let queue = null;

export function imageUrl(path, { fresh = false } = {}) {
  if (!path) return Promise.resolve(null);
  const hit = cache.get(path);
  if (!fresh && hit && hit.until > Date.now()) return Promise.resolve(hit.url);
  if (!queue) {
    queue = new Map();
    setTimeout(async () => {
      const batch = queue;
      queue = null;
      const { data } = await supabase().storage.from('item-images').createSignedUrls([...batch.keys()], SIGN_SECONDS);
      const until = Date.now() + (SIGN_SECONDS - 600) * 1000;
      for (const [p, resolvers] of batch) {
        const url = data?.find((d) => d.path === p && !d.error)?.signedUrl || null;
        if (url) cache.set(p, { url, until });
        resolvers.forEach((r) => r(url));
      }
    }, 0);
  }
  return new Promise((resolve) => queue.set(path, [...(queue.get(path) || []), resolve]));
}

// API 라우트 호출 시 로그인 토큰을 같이 보낸다.
export async function authedFetch(url, body) {
  const { data } = await supabase().auth.getSession();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token}` },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `요청 실패 (${res.status})`);
  return json;
}
