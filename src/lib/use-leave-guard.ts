import { useEffect, useRef } from "react";

const LEAVE_QUESTION = "Kaydedilmemiş değişikliklerin var. Devam edersen silinecekler. Devam edilsin mi?";

interface Options {
  /** Düzenleme formu açık: tarayıcının geri tuşu siteden çıkmak yerine formu kapatır */
  isFormOpen: boolean;
  hasChanges: boolean;
  /** Geri tuşuyla çıkış onaylanınca çalışır */
  onLeave: () => void;
}

/**
 * Kaydedilmemiş değişiklik varken sayfa kapanırsa, yenilenirse veya geri dönülürse uyarır.
 * Dönen işlev panel içindeki geçişler içindir: çıkılabiliyorsa true verir.
 */
export function useLeaveGuard({ isFormOpen, hasChanges, onLeave }: Options) {
  const needsEntry = isFormOpen || hasChanges;
  const latest = useRef({ needsEntry, hasChanges, onLeave });
  const hasEntry = useRef(false);

  useEffect(() => {
    latest.current = { needsEntry, hasChanges, onLeave };
  });

  useEffect(() => {
    if (!hasChanges) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges]);

  // iPhone beforeunload'u desteklemiyor. Geçmişe eklenen ara kayıt sayesinde
  // geri tuşu önce buraya uğrar ve sayfadan çıkmadan soru sorulabilir.
  useEffect(() => {
    if (!needsEntry || hasEntry.current) return;
    window.history.pushState(null, "");
    hasEntry.current = true;
  }, [needsEntry]);

  useEffect(() => {
    const onPopState = () => {
      if (!hasEntry.current) return;
      hasEntry.current = false;
      const { needsEntry, hasChanges, onLeave } = latest.current;
      if (!needsEntry) {
        window.history.back(); // form zaten kapanmış, geri tuşu boşa gitmesin
      } else if (hasChanges && !confirm(LEAVE_QUESTION)) {
        window.history.pushState(null, "");
        hasEntry.current = true;
      } else {
        onLeave();
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  return () => !hasChanges || confirm(LEAVE_QUESTION);
}
