'use client';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

// 내가 등록한 분실 알림 조건 목록. 찾았으면 끄거나 삭제한다. reloadKey가 바뀌면 다시 불러온다.
export default function WatchList({ reloadKey }) {
  const [watches, setWatches] = useState(null);

  const load = useCallback(async () => {
    const { data } = await supabase().from('watches').select('*').order('created_at', { ascending: false });
    setWatches(data || []);
  }, []);

  useEffect(() => { load(); }, [load, reloadKey]);

  async function toggle(w) {
    await supabase().from('watches').update({ active: !w.active }).eq('id', w.id);
    load();
  }

  async function remove(w) {
    if (!window.confirm(`'${w.keywords.join(', ')}' 알림을 삭제할까요?`)) return;
    await supabase().from('watches').delete().eq('id', w.id);
    load();
  }

  if (watches === null) return null;
  return (
    <div className="form-shell" style={{ marginTop: 16 }}>
      <h3>내 알림 조건 ({watches.length}건)</h3>
      <p className="muted" style={{ marginTop: 0 }}>물건을 찾았다면 삭제하고, 잠시 멈추려면 끄기를 눌러주세요.</p>
      {watches.length === 0 ? <p className="muted">등록된 알림이 없어요.</p> : (
        <div className="list">
          {watches.map((w) => (
            <div key={w.id} className="list-item">
              <div>
                <b>{w.keywords.join(', ')}</b>
                <div className="muted">
                  {[w.category, w.color, w.buildings && `동선: ${w.buildings.join(' → ')}`, w.lost_from && `${w.lost_from} 이후`].filter(Boolean).join(' · ') || '추가 조건 없음'}
                  {!w.active && ' · 꺼짐'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button type="button" onClick={() => toggle(w)}>{w.active ? '끄기' : '켜기'}</button>
                <button type="button" className="danger" onClick={() => remove(w)}>삭제</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
