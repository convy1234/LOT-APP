// lib/api.ts
export type SermonListItem = {
  slug: string;
  title: string;
  speaker?: string;
  date_display: string;
  duration_hm: string;
  tags: string[];
  cover?: string;
  absolute_url?: string;
};

export type SermonDetail = SermonListItem & {
  audio: string;
  duration_s: number;
  description?: string;
};

export type SidebarSummary = {
  top_tags: { name: string; count: number }[];
  recent_tags: { name: string; count: number }[];
  random_items: SermonListItem[];
};

export async function fetchSermons(page = 1): Promise<{
  items: SermonListItem[];
  page: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}> {
  const r = await fetch(`https://stream.layersoftruth.org/api/sermons/?page=${page}`);
  if (!r.ok) throw new Error('Failed to fetch sermons list');
  return r.json();
}

export async function fetchSermon(slug: string): Promise<SermonDetail> {
  const r = await fetch(`https://stream.layersoftruth.org/api/sermons/${slug}.json`);
  if (!r.ok) throw new Error('Failed to fetch sermon details');
  return r.json();
}

export async function searchSermons(q: string): Promise<{ results: SermonDetail[] }> {
  const r = await fetch(`https://stream.layersoftruth.org/api/search.json?q=${encodeURIComponent(q)}`);
  if (!r.ok) throw new Error('Failed to search sermons');
  return r.json();
}

export async function fetchSidebarSummary(): Promise<SidebarSummary> {
  const r = await fetch('https://stream.layersoftruth.org/api/sidebar/summary/');
  if (!r.ok) throw new Error('Failed to fetch sidebar summary');
  return r.json();
}

// lib/api.ts
export async function fetchSermonDetail(slug: string) {
  const r = await fetch(`https://stream.layersoftruth.org/api/sermons/${slug}.json`);
  if (!r.ok) throw new Error('detail fetch failed');
  return r.json();
}
