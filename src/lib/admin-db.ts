import { supabase } from "@/lib/supabase";

// Panelin yazma işlemleri. Hepsi başarısızlıkta yöneticiye gösterilecek Türkçe bir hata fırlatır.

type Table = "profile" | "projects" | "experience" | "publications" | "skills";
type Values = Record<string, unknown>;
type OrderedRow = { id: string | number; sort_order?: number | null };
type SupabaseError = { message: string; code?: string; statusCode?: string; status?: number };

const NO_PERMISSION = "işlem izni yok. Oturumun kapanmış olabilir, çıkış yapıp yeniden gir.";

/** Supabase hatasının Türkçe açıklaması. Tanınmayan hatada özgün metin parantez içinde kalır. */
export function explainError(error: SupabaseError): string {
  const { message, code } = error;
  const status = Number(error.statusCode ?? error.status);

  if (/failed to fetch|load failed|networkerror|fetch failed|network request failed/i.test(message)) {
    return "bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.";
  }
  if (/jwt|token.*expired/i.test(message)) return "oturumunun süresi dolmuş. Çıkış yapıp yeniden gir.";
  if (code === "42501" || /row-level security|permission denied/i.test(message)) return NO_PERMISSION;
  if (status === 401 || status === 403) return NO_PERMISSION;
  if (code === "23502") return `zorunlu bir alan boş kaldı (${message}).`;
  if (status === 413 || /maximum allowed size/i.test(message)) return "dosya çok büyük.";
  if (/mime type/i.test(message)) return "bu dosya türü desteklenmiyor.";
  return `beklenmeyen bir hata oluştu (${message}).`;
}

/** İzin yoksa Supabase hata vermeden 0 satır döndürür, bu yüzden dönen satıra da bakılır. */
function requireRow<T>({ data, error }: { data: T[] | null; error: SupabaseError | null }): T {
  if (error) throw new Error(explainError(error));
  if (!data?.length) throw new Error(`hiçbir kayıt değişmedi; ${NO_PERMISSION}`);
  return data[0];
}

export async function insertRow(table: Table, values: Values) {
  return requireRow(await supabase.from(table).insert([values]).select());
}

export async function updateRow(table: Table, id: string | number, values: Values) {
  requireRow(await supabase.from(table).update(values).eq("id", id).select("id"));
}

export async function deleteRow(table: Table, id: string | number) {
  requireRow(await supabase.from(table).delete().eq("id", id).select("id"));
}

/** Yalnızca sırası değişen satırları yazar. Yarıda kalırsa yazılanları eski haline döndürür. */
export async function saveOrder(table: Table, before: OrderedRow[], after: OrderedRow[]) {
  const oldOrder = new Map(before.map((row) => [row.id, row.sort_order ?? null]));
  const written: OrderedRow[] = [];
  try {
    for (const row of after) {
      if (oldOrder.get(row.id) === row.sort_order) continue;
      await updateRow(table, row.id, { sort_order: row.sort_order });
      written.push(row);
    }
  } catch (error) {
    try {
      for (const row of written) await updateRow(table, row.id, { sort_order: oldOrder.get(row.id) });
    } catch {
      throw new Error(`${(error as Error).message} Sıralama yarım kalmış olabilir, sayfayı yenileyip kontrol et.`);
    }
    throw error;
  }
}

/** Silinen kayıtlardan sonra da çakışmayan, listenin sonuna denk gelen sıra */
export const nextSortOrder = (rows: OrderedRow[]) => Math.max(0, ...rows.map((row) => row.sort_order ?? 0)) + 1;
