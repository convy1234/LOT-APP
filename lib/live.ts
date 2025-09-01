// lib/live.ts
export type LiveStatus = {
  online: boolean;
  url?: string;
  reason?: string;
  details?: any;
};

function withTimeout<T>(p: Promise<T>, ms = 6000): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  return p.finally(() => clearTimeout(t));
}

export async function checkLiveRadioCoStation(stationId: string): Promise<LiveStatus> {
  const statusUrl = `https://public.radio.co/stations/${stationId}/status?ts=${Date.now()}`;

  // 1) Get station status JSON
  let statusJson: any = null;
  try {
    const r = await withTimeout(fetch(statusUrl), 6000);
    if (!r.ok) {
      return { online: false, reason: `status ${r.status}`, details: { statusUrl } };
    }
    statusJson = await r.json();
  } catch (e: any) {
    return { online: false, reason: `status fetch error: ${String(e?.message || e)}`, details: { statusUrl } };
  }

  const online =
    statusJson?.status === 'online' ||
    statusJson?.source === 'online' ||
    statusJson?.online === true ||
    statusJson?.is_online === true;

  if (!online) {
    return { online: false, reason: 'api says offline', details: statusJson };
  }

  // 2) Probe possible stream mounts
  const base = `https://streaming.radio.co/${stationId}`;
  const candidates = [
    `${base}/listen`,
    `${base}/mp3`,
    `${base}/stream`,
  ];

  for (const u of candidates) {
    try {
      // ✅ safer probe: try HEAD first
      let r = await withTimeout(fetch(`${u}?_t=${Date.now()}`, { method: 'HEAD' }), 6000);

      // If HEAD not supported, fallback to Range GET
      if (!r.ok) {
        r = await withTimeout(fetch(`${u}?_t=${Date.now()}`, {
          method: 'GET',
          headers: { Range: 'bytes=0-1' }
        }), 6000);
      }

      if (r.status >= 200 && r.status < 400) {
        return { online: true, url: u, reason: `OK ${r.status}`, details: { statusJson, url: u } };
      }
    } catch {
      // try next candidate
    }
  }

  // fallback: API says online but no probe worked
  return { online: true, url: `${base}/listen`, reason: 'api online, probe inconclusive', details: statusJson };
}

export function mapLiveToTrack(statusJson: any) {
  const track = statusJson?.current_track ?? {};
  return {
    id: 'live',
    title: track?.title || 'Live Service',
    artist: track?.artist || 'Layers of Truth',
    artwork: track?.artwork_url || 'https://via.placeholder.com/400x400?text=LIVE',
    url: 'https://streaming.radio.co/s1702795f8/listen',
    isLive: true,
  };
}
