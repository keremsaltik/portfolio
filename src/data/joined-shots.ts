// Galeride sonraki görselle bitişik duran görseller: birlikte tek bir resim oluştururlar.
// Panelde bunun için alan yok. Anahtar proje adının başı, sayı görselin sırasıdır (1'den başlar).
const JOINED_SHOTS: Record<string, number[]> = {
  docura: [2],
};

export function getJoinedShots(title: string): number[] {
  const name = title.trim().toLowerCase();
  const key = Object.keys(JOINED_SHOTS).find((prefix) => name.startsWith(prefix));
  return key ? JOINED_SHOTS[key] : [];
}

interface ProjectShots {
  title: string;
  images: string[];
}

/** Değişiklikle bozulan ilk bitişik ikilinin eski sırası (2 = 2. ve 3. görsel); bozulan yoksa null */
export function findBrokenPair(before: ProjectShots, after: ProjectShots): number | null {
  const pairs = ({ title, images }: ProjectShots) =>
    getJoinedShots(title)
      .filter((position) => images[position])
      .map((position) => ({ position, urls: `${images[position - 1]} ${images[position]}` }));
  const kept = pairs(after).map((pair) => pair.urls);
  return pairs(before).find((pair) => !kept.includes(pair.urls))?.position ?? null;
}
