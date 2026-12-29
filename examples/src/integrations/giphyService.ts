import secrets from "./exampleIntegrationDefaults";

const GIPHY_API_KEY = secrets.giphy.apiKey;
const GIPHY_API_BASE = "https://api.giphy.com/v1/gifs";

export interface GiphyGifItem {
  id: string;
  title: string;
  url: string;
  previewUrl: string;
  width?: number;
  height?: number;
}

interface GiphyImageVariant {
  url?: string;
  width?: string;
  height?: string;
}

interface GiphyApiRecord {
  id?: string;
  title?: string;
  images?: {
    fixed_width?: GiphyImageVariant;
    fixed_width_small?: GiphyImageVariant;
    downsized_medium?: GiphyImageVariant;
    original?: GiphyImageVariant;
  };
}

function mapGiphyRecord(item: GiphyApiRecord): GiphyGifItem | null {
  const id = item.id ?? "";
  const url =
    item.images?.downsized_medium?.url ||
    item.images?.fixed_width?.url ||
    item.images?.original?.url ||
    "";
  const previewUrl =
    item.images?.fixed_width_small?.url ||
    item.images?.fixed_width?.url ||
    url;
  if (!id || !url) return null;
  const width = Number(item.images?.fixed_width?.width);
  const height = Number(item.images?.fixed_width?.height);
  return {
    id,
    title: item.title?.trim() || "GIF",
    url,
    previewUrl,
    width: Number.isFinite(width) && width > 0 ? width : undefined,
    height: Number.isFinite(height) && height > 0 ? height : undefined,
  };
}

export async function searchGifs(query: string, limit = 12): Promise<GiphyGifItem[]> {
  const trimmed = query.trim();
  const endpoint = trimmed ? `${GIPHY_API_BASE}/search` : `${GIPHY_API_BASE}/trending`;
  const params = new URLSearchParams({
    api_key: GIPHY_API_KEY,
    limit: String(limit),
    rating: "g",
  });
  if (trimmed) params.set("q", trimmed);

  const response = await fetch(`${endpoint}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Giphy request failed (${response.status})`);
  }
  const json = (await response.json()) as { data?: GiphyApiRecord[] };
  return (json.data ?? []).map(mapGiphyRecord).filter((item): item is GiphyGifItem => item !== null);
}
