'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CATEGORY_EMOJI } from '@/lib/constants';
import { imageUrl } from '@/lib/supabase';

const STATUS_CLASS = { 보관중: 'b-keep', '수령 대기': 'b-wait', '수령 완료': 'b-done', '장기 미수령': 'b-long' };

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_CLASS[status] || ''}`}>{status}</span>;
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function Thumb({ item, tall }) {
  const [src, setSrc] = useState(null);
  const [retried, setRetried] = useState(false);
  useEffect(() => {
    let alive = true;
    imageUrl(item.image_path).then((u) => alive && setSrc(u));
    return () => { alive = false; };
  }, [item.image_path]);
  // 화면을 오래 열어 둬 임시 링크가 만료되면 새 링크를 한 번 받아 다시 보여준다.
  const refresh = () => {
    if (retried) return;
    setRetried(true);
    imageUrl(item.image_path, { fresh: true }).then(setSrc);
  };
  if (item.image_path && !src) return <div className={`thumb ${tall ? 'tall' : ''}`} aria-label="사진 불러오는 중" />;
  return src
    ? <img className={`thumb ${tall ? 'tall' : ''}`} src={src} alt={item.title} onLoad={() => setRetried(false)} onError={refresh} />
    : <div className={`thumb empty ${tall ? 'tall' : ''}`}>{CATEGORY_EMOJI[item.category] || '📦'}</div>;
}

export default function ItemCard({ item }) {
  return (
    <Link href={`/items/${item.id}`} className="card item-card">
      <Thumb item={item} />
      <div className="item-title">{item.title}</div>
      <div className="badges">
        <StatusBadge status={item.display_status} />
        <span className="badge b-cat">{CATEGORY_EMOJI[item.category]} {item.category}</span>
        {item.color && <span className="badge b-color">{item.color}</span>}
        {item.quiz_question && <span className="badge b-quiz">🔐 퀴즈</span>}
      </div>
      <div className="meta">📍 {item.building} · 🕘 {formatDateTime(item.found_at)}</div>
    </Link>
  );
}
