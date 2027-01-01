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
