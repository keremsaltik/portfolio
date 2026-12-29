// Büyük proje kartının sağındaki görsel. Proje adı buradaki anahtarla başlıyorsa kullanılır;
// eşleşme yoksa kart projenin paneldeki ilk görselini, o da yoksa yalnızca metni gösterir.

export type ProjectVisual =
  // screenshot boşsa çizim gösterilir. Gerçek ekran görüntüsü için dosyayı public/ içine koyup
  // yolunu yaz ("/docura-ana-ekran.png") ya da paneldeki görselin adresini kullan.
  { kind: "phone"; screenshot: string | null } | { kind: "layers" };

interface ProjectExtras {
  visual?: ProjectVisual;
  /** Sonraki görselle bitişik duran görsellerin sırası (1'den başlar) */
  joinedShots?: number[];
}

const PROJECT_EXTRAS: Record<string, ProjectExtras> = {
  docura: { visual: { kind: "phone", screenshot: null }, joinedShots: [2] },
  todyapp: { visual: { kind: "layers" } },
};

export function getProjectExtras(title: string): ProjectExtras {
  const name = title.trim().toLowerCase();
  const key = Object.keys(PROJECT_EXTRAS).find((prefix) => name.startsWith(prefix));
  return key ? PROJECT_EXTRAS[key] : {};
}
