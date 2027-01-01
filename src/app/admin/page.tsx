"use client";

import { useEffect, useRef, useState } from "react";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { checkCvFile, newCvPath } from "@/lib/cv";
import { deleteRow, explainError, insertRow, nextSortOrder, saveOrder, updateRow } from "@/lib/admin-db";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import type { Language } from "@/lib/i18n";
import { COVER_PROJECT_COUNT } from "@/lib/site";
import { findBrokenPair } from "@/data/joined-shots";
import { CvInfo } from "@/components/admin/cv-info";
import { ProjectImages } from "@/components/admin/project-images";
import "./admin.css";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Lock, 
  LogOut, 
  Save, 
  Plus, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  Globe, 
  Cpu, 
  BookOpen, 
  FolderGit2, 
  User,
  ArrowLeft,
  CheckCircle2,
  LayoutDashboard,
  Briefcase,
  GraduationCap,
  Upload,
  FileDown,
  X
} from "lucide-react";
import Link from "next/link";

const CV_SESSION_LOST = "Oturumun kapandı, CV yüklenmedi.";
const FORM_ID = "admin-form";

// Alanlar tabloya göre değişiyor
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = any;
type Tab = "projects" | "experience" | "profile" | "publications" | "skills";

// Sitede de eğitim dışındaki her kayıt iş/staj sayılıyor
const experienceType = (row: { type?: string }) => (row.type === "education" ? "education" : "work");

const splitList = (value: string | string[] | null | undefined) =>
  (Array.isArray(value) ? value : (value ?? "").split(",")).map((item) => item.trim()).filter(Boolean);

/** Formda görünen metinleri karşılaştırır: null, undefined ve "" aynı sayılır */
function isDifferent(before: Record<string, unknown>, after: Record<string, unknown>) {
  const text = (value: unknown) => (Array.isArray(value) ? value.join(", ") : String(value ?? ""));
  return Object.keys({ ...before, ...after }).some((key) => text(before[key]) !== text(after[key]));
}

export default function AdminPage() {
  const [session, setSession] = useState<Row>(null);
  const [loading, setLoading] = useState(true);

  // Aktif Sekmeler
  const [activeTab, setActiveTab] = useState<Tab>("projects");
  const [expSubTab, setExpSubTab] = useState<"work" | "education">("work");

  // Login States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [sessionNotice, setSessionNotice] = useState("");

  // Data States
  const [profile, setProfile] = useState<Row>(null); // veritabanındaki hali
  const [profileDraft, setProfileDraft] = useState<Record<string, unknown>>({}); // kaydedilmemiş alanlar
  const [projects, setProjects] = useState<Row[]>([]);
  const [publications, setPublications] = useState<Row[]>([]);
  const [skills, setSkills] = useState<Row[]>([]);
  const [experiences, setExperiences] = useState<Row[]>([]);

  // İşlem Durumu
  const [busy, setBusy] = useState(false);
  const isBusy = useRef(false); // çift tıklamada state henüz güncellenmemiş olabilir
  const [notice, setNotice] = useState<{ text: string; isError: boolean } | null>(null);

  // Düzenleme Modu Stateleri
  const [editingProject, setEditingProject] = useState<Row>(null);
  const [editingExperience, setEditingExperience] = useState<Row>(null);
  const [editingPublication, setEditingPublication] = useState<Row>(null);
  const [formStart, setFormStart] = useState<Record<string, unknown>>({}); // form açıldığındaki hali
  const formVersion = useRef(0); // geç biten işlem, sonradan açılan formu etkilemesin

  // Görsel Yükleme Durumu
  const [uploadingImage, setUploadingImage] = useState(false);

  // CV Yükleme Durumu
  const [uploadingCv, setUploadingCv] = useState<Language | null>(null);
  const [cvMessage, setCvMessage] = useState<{ lang: Language; text: string; isError: boolean } | null>(null);

  const editing = editingProject ?? editingExperience ?? editingPublication;
  const profileForm = { ...profile, ...profileDraft };
  const hasChanges =
    (editing !== null && (isDifferent(formStart, editing) || uploadingImage)) ||
    (profile !== null && isDifferent(profile, profileForm));

  const openForm = (setEditing: (row: Row) => void, row: Record<string, unknown>) => {
    formVersion.current++;
    setNotice(null);
    setFormStart(row);
    setEditing(row);
  };

  const closeForm = () => {
    formVersion.current++;
    setNotice(null);
    setEditingProject(null);
    setEditingExperience(null);
    setEditingPublication(null);
  };

  const discardChanges = () => {
    closeForm();
    setProfileDraft({});
  };

  const confirmLeave = useLeaveGuard({ isFormOpen: editing !== null, hasChanges, onLeave: discardChanges });

  const handleBackToList = () => {
    if (confirmLeave()) discardChanges();
  };

  const handleTabChange = (tab: Tab) => {
    if (tab === activeTab && !editing) return;
    if (!confirmLeave()) return;
    discardChanges();
    setActiveTab(tab);
  };

  const editProfile = (changes: Record<string, unknown>) => setProfileDraft((draft) => ({ ...draft, ...changes }));

  // Başarı bildirimi kendiliğinden kapanır, hata kapatılana kadar durur
  useEffect(() => {
    if (!notice || notice.isError) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  /** Aynı anda tek işlem çalıştırır, hatayı ekranda gösterir. Başarılıysa true döner. */
  const run = async (failure: string, action: () => Promise<string | void>) => {
    if (isBusy.current) return false;
    isBusy.current = true;
    setBusy(true);
    setNotice(null);
    try {
      const success = await action();
      if (success) setNotice({ text: success, isError: false });
      return true;
    } catch (error) {
      console.error(failure, error);
      setNotice({ text: `${failure}: ${error instanceof Error ? error.message : "beklenmeyen bir hata oluştu."}`, isError: true });
      return false;
    } finally {
      isBusy.current = false;
      setBusy(false);
    }
  };

  // Supabase sekmeye her dönüşte oturum olayı gönderir. Aynı kullanıcı için veriyi
  // yeniden okumak formdaki kaydedilmemiş değişiklikleri silerdi.
  const loadedUserId = useRef<string | null>(null);
  const isLoggingOut = useRef(false); // "Çıkış Yap" ile çıkınca uyarı gösterilmez
  const isCvPending = useRef(false); // dosya seçiliyor veya yükleniyor
  const cvVersion = useRef(0); // yükleme sırasında başlamış eski okumaları ayırt eder

  async function loadAllData() {
    const list = (table: string) => supabase.from(table).select("*").order("sort_order", { ascending: true });
    const [prof, proj, pubs, sks, exps] = await Promise.all([
      supabase.from("profile").select("*").single(),
      list("projects"),
      list("publications"),
      list("skills"),
      list("experience"),
    ]);

    if (prof.data) setProfile(prof.data);
    if (proj.data) setProjects(proj.data);
    if (pubs.data) setPublications(pubs.data);
    if (sks.data) setSkills(sks.data);
    if (exps.data) setExperiences(exps.data);

    const error = [prof, proj, pubs, sks, exps].find((result) => result.error)?.error;
    if (error) setNotice({ text: `Bazı veriler okunamadı, sayfayı yenile: ${explainError(error)}`, isError: true });
  }

  // Load Session
  useEffect(() => {
    const loadOnce = (userId: string | undefined) => {
      if (userId && userId !== loadedUserId.current) loadAllData();
      loadedUserId.current = userId ?? null;
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      loadOnce(session?.user.id);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" && !isLoggingOut.current) {
        setSessionNotice(isCvPending.current ? CV_SESSION_LOST : "Oturumun kapandı.");
      }
      if (session) setSessionNotice("");
      setSession(session);
      loadOnce(session?.user.id);
    });

    return () => subscription.unsubscribe();
  }, []);

  // CV başka sekmeden değişmiş olabilir: sekmeye dönünce yalnızca CV alanları yeniden okunur
  useEffect(() => {
    const refreshCv = async () => {
      if (document.visibilityState !== "visible" || !loadedUserId.current) return;
      const version = cvVersion.current;
      const { data } = await supabase.from("profile").select("cv_url, cv_url_tr, cv_url_en").single();
      if (data && version === cvVersion.current) {
        setProfile((current: object | null) => current && { ...current, ...data });
      }
    };
    document.addEventListener("visibilitychange", refreshCv);
    return () => document.removeEventListener("visibilitychange", refreshCv);
  }, []);

  // Auth Handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setLoginError("Hatalı e-posta veya şifre!");
  };

  const handleLogout = async () => {
    if (!confirmLeave()) return;
    discardChanges();
    isLoggingOut.current = true;
    await supabase.auth.signOut();
    isLoggingOut.current = false;
  };

  // --- GENEL SIRALAMA (YUKARI / AŞAĞI TAŞIMA) ---
  // Yer değiştirecek iki kayıt verilir: deneyimde aradaki diğer türden kayıtlar atlanır
  const handleMoveItem = (
    table: "projects" | "experience" | "publications",
    rows: Row[],
    setRows: (rows: Row[]) => void,
    item: Row,
    neighbor: Row
  ) => {
    const reordered = rows
      .map((row) => (row.id === item.id ? neighbor : row.id === neighbor.id ? item : row))
      .map((row, index) => ({ ...row, sort_order: index + 1 }));

    return run("Sıralama değiştirilemedi", async () => {
      setRows(reordered);
      try {
        await saveOrder(table, rows, reordered);
      } catch (error) {
        setRows(rows);
        throw error;
      }
    });
  };

  // --- FORM KAYDETME (PROJE, DENEYİM, YAYIN) ---
  // insertDefaults: formda olmayan ama veritabanının zorunlu tutabileceği alanlar.
  // Güncellemede gönderilmez, böylece eski değerler korunur.
  const saveForm = (
    label: string,
    table: "projects" | "experience" | "publications",
    rows: Row[],
    setRows: (update: (rows: Row[]) => Row[]) => void,
    payload: Record<string, unknown>,
    insertDefaults: Record<string, unknown> = {}
  ) => {
    const id = editing.id;
    return run(`${label} kaydedilemedi`, async () => {
      const version = formVersion.current;
      if (id) {
        await updateRow(table, id, payload);
        setRows((current) => current.map((row) => (row.id === id ? { ...row, ...payload } : row)));
      } else {
        const row = await insertRow(table, { ...insertDefaults, ...payload, sort_order: nextSortOrder(rows) });
        setRows((current) => [...current, row]);
      }
      if (version === formVersion.current) closeForm();
      return id ? `${label} güncellendi.` : `${label} eklendi.`;
    });
  };

  const handleDelete = (
    label: string,
    question: string,
    table: "projects" | "experience" | "publications" | "skills",
    setRows: (update: (rows: Row[]) => Row[]) => void,
    id: string
  ) => {
    if (!confirm(question)) return;
    return run(`${label} silinemedi`, async () => {
      await deleteRow(table, id);
      setRows((current) => current.filter((row) => row.id !== id));
    });
  };

  // --- GALERİ YARDIMCILARI ---
  const getProjectImages = (url: string | undefined): string[] => {
    if (!url) return [];
    return url.split(",").map((u) => u.trim()).filter(Boolean);
  };

  const updateProjectImages = (update: (images: string[]) => string[]) =>
    setEditingProject((current: Row) => ({
      ...current,
      image_url: update(getProjectImages(current.image_url)).join(", "),
    }));

  const projectImages = getProjectImages(editingProject?.image_url);
  const projectIndex = projects.findIndex((p) => p.id === editingProject?.id);
  // Yeni proje listenin sonuna eklenir
  const hasCover = (projectIndex === -1 ? projects.length : projectIndex) < COVER_PROJECT_COUNT;

  const brokenPair = editingProject
    ? findBrokenPair(
        { title: String(formStart.title ?? ""), images: getProjectImages(formStart.image_url as string | undefined) },
        { title: editingProject.title ?? "", images: projectImages }
      )
    : null;
  const pairWarning =
    brokenPair && `Bu projenin ${brokenPair}. ve ${brokenPair + 1}. görseli sitede bitişik duruyor, tek bir resim gibi görünüyor. Bu değişiklik ikiliyi bozuyor.`;

  // --- PC'DEN FOTOĞRAF YÜKLEME (SUPABASE STORAGE) ---
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ""; // başarısız dosya yeniden seçilebilsin
    if (files.length === 0 || !editingProject) return;

    const version = formVersion.current;
    const failures: string[] = [];
    setNotice(null);
    setUploadingImage(true);

    for (const file of files) {
      const fileExt = file.name.split(".").pop();
      const filePath = `projects/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const { error } = await supabase.storage.from("portfolio").upload(filePath, file);
      if (version !== formVersion.current) break; // form bu sırada kapatıldı

      if (error) {
        failures.push(`${file.name}: ${explainError(error)}`);
      } else {
        const url = supabase.storage.from("portfolio").getPublicUrl(filePath).data.publicUrl;
        // Yükleme sürerken forma yazılanlar korunur
        updateProjectImages((images) => [...images, url]);
      }
    }

    setUploadingImage(false);
    if (failures.length > 0 && version === formVersion.current) {
      setNotice({ text: `${files.length} görselden ${failures.length} tanesi yüklenemedi. ${failures.join(" ")}`, isError: true });
    }
  };

  // --- CV (PDF) YÜKLEME (SUPABASE STORAGE) ---
  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>, lang: Language) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    isCvPending.current = true;
    cvVersion.current++;
    setUploadingCv(lang);
    setCvMessage(null);
    try {
      const fileError = await checkCvFile(file);
      if (fileError) throw new Error(fileError);

      const { data: auth, error: authError } = await supabase.auth.getSession();
      if (isAuthRetryableFetchError(authError)) throw new Error("Bağlantı kurulamadı, CV yüklenmedi. Tekrar dene.");
      if (!auth.session) {
        setSessionNotice(CV_SESSION_LOST);
        setSession(null);
        loadedUserId.current = null;
        throw new Error(CV_SESSION_LOST);
      }

      const filePath = newCvPath(lang);
      const { error } = await supabase.storage
        .from("portfolio")
        .upload(filePath, file, { contentType: "application/pdf" });
      if (error) throw new Error(`Dosya yüklenemedi: ${error.message}`);

      const url = supabase.storage.from("portfolio").getPublicUrl(filePath).data.publicUrl;
      const cvField = { [`cv_url_${lang}`]: url };

      // Yalnızca bu CV alanı kaydedilir, formdaki diğer değişikliklere dokunulmaz.
      // İzin yoksa Supabase hata vermeden 0 satır günceller, bu yüzden dönen satıra bakılır.
      const { data: saved, error: saveError } = await supabase
        .from("profile")
        .update(cvField)
        .eq("id", profile.id)
        .select("id");
      if (saveError || !saved?.length) {
        throw new Error(`CV kaydedilemedi, sitede önceki CV duruyor: ${saveError?.message ?? "güncelleme izni yok"}`);
      }

      setProfile((current: object) => ({ ...current, ...cvField }));
      setCvMessage({ lang, text: "CV yüklendi ve yayına alındı. Açık site sekmesini yenile.", isError: false });
    } catch (error) {
      setCvMessage({ lang, text: error instanceof Error ? error.message : "Dosya yüklenemedi.", isError: true });
    } finally {
      input.value = ""; // aynı dosya yeniden seçilebilsin
      cvVersion.current++;
      isCvPending.current = false;
      setUploadingCv(null);
    }
  };

  const renderCvField = (lang: Language, title: string, url: string | null | undefined) => (
    <div className="space-y-2">
      <h5 className={`text-sm font-semibold ${lang === "tr" ? "text-blue-400" : "text-purple-400"}`}>{title}</h5>
      <div className="flex flex-wrap items-center gap-2">
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${title}: Görüntüle`}
            className="inline-flex items-center justify-center px-4 h-11 rounded-xl border border-zinc-700 bg-zinc-950 hover:bg-zinc-800 text-xs sm:text-sm font-bold text-zinc-100 transition-colors gap-2"
          >
            <ExternalLink className="w-4 h-4" /> Görüntüle
          </a>
        )}
        <label className={uploadingCv ? "cursor-wait" : "cursor-pointer"}>
          <input
            type="file"
            accept="application/pdf,.pdf"
            aria-label={`${title}: ${url ? "Değiştir" : "PDF yükle"}`}
            onClick={() => { isCvPending.current = true; }}
            onChange={(e) => handleCvUpload(e, lang)}
            className="peer sr-only"
            disabled={uploadingCv !== null}
          />
          <span className="inline-flex items-center justify-center px-4 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 peer-focus-visible:ring-2 peer-focus-visible:ring-white text-xs sm:text-sm font-bold text-white transition-colors gap-2 shadow-md">
            <Upload className="w-4 h-4" />
            {uploadingCv === lang ? "Yükleniyor..." : url ? "Değiştir" : "PDF yükle"}
          </span>
        </label>
      </div>
      {url && <CvInfo key={url} url={url} />}
      {cvMessage?.lang === lang && (
        <p role="status" className={`text-xs font-semibold ${cvMessage.isError ? "text-red-400" : "text-emerald-400"}`}>
          {cvMessage.text}
        </p>
      )}
    </div>
  );

  // --- PROFİL & ÇALIŞMA DURUMU KAYDETME ---
  // CV alanları buraya eklenmemeli: açık kalmış eski bir sekme yeni CV'nin üstüne yazardı.
  const handleSaveProfile = () => {
    const payload: Record<string, unknown> = {
      name: profileForm.name,
      title_tr: profileForm.title_tr,
      title_en: profileForm.title_en,
      about_tr: profileForm.about_tr,
      about_en: profileForm.about_en,
      email: profileForm.email,
      github_url: profileForm.github_url,
      linkedin_url: profileForm.linkedin_url,
      meta_description: profileForm.meta_description,
      is_available: profileForm.is_available ?? true,
    };

    return run("Profil kaydedilemedi", async () => {
      await updateRow("profile", profile.id, payload);
      setProfile((current: object) => ({ ...current, ...payload }));
      // Kayıt sürerken yazılanlar kaydedilmemiş olarak kalır
      setProfileDraft((draft) => Object.fromEntries(Object.entries(draft).filter(([key, value]) => value !== payload[key])));
      return "Profil kaydedildi.";
    });
  };

  // --- PROJE KAYDETME ---
  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (pairWarning && !confirm(`${pairWarning} Yine de kaydedilsin mi?`)) return;
    saveForm("Proje", "projects", projects, setProjects, {
      title: editingProject.title,
      subtitle_tr: editingProject.subtitle_tr,
      subtitle_en: editingProject.subtitle_en,
      description_tr: editingProject.description_tr,
      description_en: editingProject.description_en,
      technologies: splitList(editingProject.technologies),
      link: editingProject.link?.trim() ?? "",
      image_url: editingProject.image_url || null,
      architecture_tr: editingProject.architecture_tr || null,
      architecture_en: editingProject.architecture_en || null,
      security_tr: editingProject.security_tr || null,
      security_en: editingProject.security_en || null,
      is_live_app_store: editingProject.is_live_app_store || false,
    });
  };

  // --- DENEYİM & EĞİTİM KAYDETME ---
  const handleSaveExperience = (e: React.FormEvent) => {
    e.preventDefault();
    const isEducation = experienceType(editingExperience) === "education";
    saveForm(
      isEducation ? "Eğitim" : "Deneyim",
      "experience",
      experiences,
      setExperiences,
      {
        title: editingExperience.title,
        subtitle_tr: editingExperience.subtitle_tr,
        subtitle_en: editingExperience.subtitle_en,
        period: editingExperience.period,
        type: editingExperience.type || "work",
        ...(isEducation && {
          description_tr: editingExperience.description_tr ?? "",
          description_en: editingExperience.description_en ?? "",
        }),
      },
      { description_tr: "", description_en: "", technologies: [] }
    );
  };

  // --- YAYIN KAYDETME ---
  const handleSavePublication = (e: React.FormEvent) => {
    e.preventDefault();
    saveForm(
      "Yayın",
      "publications",
      publications,
      setPublications,
      {
        title: editingPublication.title,
        journal: editingPublication.journal,
        year: editingPublication.year,
        description_tr: editingPublication.description_tr,
        description_en: editingPublication.description_en,
        link: editingPublication.link || null,
      },
      { type_tr: "Akademik Makale", type_en: "Research Paper" }
    );
  };

  // --- YETENEK İŞLEMLERİ ---
  // Kayıt başarısız olursa yazılan metin, aynı pencere yeniden açılınca hazır gelir
  const failedSkillItem = useRef({ skillId: "", text: "" });
  const failedCategory = useRef({ tr: "", en: "", items: "" });

  const saveSkillItems = (failure: string, skillId: string, items: string[]) =>
    run(failure, async () => {
      await updateRow("skills", skillId, { items });
      setSkills((current) => current.map((s) => (s.id === skillId ? { ...s, items } : s)));
    });

  const handleAddSkillItem = async (skillId: string, currentItems: string[]) => {
    const failed = failedSkillItem.current;
    const newItem = prompt("Yeni teknoloji ekleyin (Örn: Redis, Docker):", failed.skillId === skillId ? failed.text : "")?.trim();
    if (!newItem) return;
    const isSaved = await saveSkillItems("Teknoloji eklenemedi", skillId, [...currentItems, newItem]);
    failedSkillItem.current = isSaved ? { skillId: "", text: "" } : { skillId, text: newItem };
  };

  const handleDeleteSkillItem = (skillId: string, currentItems: string[], itemToDelete: string) =>
    saveSkillItems("Teknoloji silinemedi", skillId, currentItems.filter((i) => i !== itemToDelete));

  const handleAddSkillCategory = async () => {
    const failed = failedCategory.current;
    const tr = prompt("Kategori Adı (Türkçe) - Örn: Muhasebe & ERP:", failed.tr);
    if (!tr) return;
    const en = prompt("Kategori Adı (İngilizce) - Örn: Accounting & ERP:", failed.en) || tr;
    const items = prompt("Teknolojiler (Virgülle) - Örn: SAP, Logo, CANIAS, Excel:", failed.items) || "";

    const isSaved = await run("Yetenek grubu eklenemedi", async () => {
      const row = await insertRow("skills", {
        category_tr: tr,
        category_en: en,
        items: splitList(items),
        sort_order: nextSortOrder(skills),
      });
      setSkills((current) => [...current, row]);
    });
    failedCategory.current = isSaved ? { tr: "", en: "", items: "" } : { tr, en, items };
  };

  if (loading) {
    return (
      <div className="admin min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-100" />
      </div>
    );
  }

  // --- LOGIN EKRANI ---
  if (!session) {
    return (
      <div className="admin min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl">
          <div className="text-center pb-6">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-zinc-100" />
            </div>
            <h2 className="text-2xl font-extrabold text-zinc-100">Yönetim Konsolu</h2>
            <p className="text-sm text-zinc-300 mt-1">Devam etmek için yönetici kimliğinizle giriş yapın.</p>
          </div>
          {sessionNotice && (
            <p role="alert" className="mb-4 p-3.5 rounded-xl bg-amber-950/60 border border-amber-700 text-amber-200 text-sm font-semibold">
              {sessionNotice}
              {hasChanges && " Kaydedilmemiş değişikliklerin duruyor, giriş yapınca devam edebilirsin."}
            </p>
          )}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-zinc-200 block mb-1.5">E-posta Adresi</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-base sm:text-sm focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-zinc-200 block mb-1.5">Şifre</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-base sm:text-sm focus:border-blue-500"
                required
              />
            </div>

            {loginError && <p className="text-sm text-red-400 font-semibold">{loginError}</p>}

            <Button type="submit" className="w-full bg-zinc-100 text-zinc-950 hover:bg-zinc-200 h-12 font-bold text-sm sm:text-base rounded-xl mt-2">
              Giriş Yap
            </Button>

            <div className="text-center pt-4">
              <Link href="/" onClick={(e) => { if (!confirmLeave()) e.preventDefault(); }} className="text-sm text-zinc-400 hover:text-zinc-200 transition-colors">
                ← Ana Sayfaya Dön
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin admin-panel min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row">
      
      {/* SOL MENÜ */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-900/90 shrink-0 p-4 sm:p-5 flex flex-col justify-between">
        <div className="space-y-4 md:space-y-6">
          <div className="flex items-center justify-between md:justify-start gap-3 px-1 pt-1">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-zinc-800 border border-zinc-700">
                <LayoutDashboard className="w-5 h-5 text-zinc-100" />
              </div>
              <div>
                <h1 className="font-extrabold text-base text-zinc-100 leading-tight">Admin Studio</h1>
                <span className="text-xs text-emerald-400 font-mono font-medium">● Canlı Supabase</span>
              </div>
            </div>

            <div className="md:hidden flex items-center gap-2">
              <Button asChild variant="outline" size="sm" className="border-zinc-700 bg-zinc-800 text-xs h-8">
                <Link href="/" target="_blank" aria-label="Canlı siteyi gör">
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </Button>
              <Button onClick={handleLogout} variant="ghost" size="sm" aria-label="Çıkış yap" className="text-red-400 text-xs h-8">
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-col gap-1.5">
            <button
              onClick={() => handleTabChange("projects")}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all shrink-0 md:w-full ${
                activeTab === "projects" && !editing
                  ? "bg-zinc-800 text-white shadow-sm border border-zinc-600"
                  : "text-zinc-300 hover:text-white hover:bg-zinc-800/60"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FolderGit2 className="w-4 h-4 text-blue-400" />
                <span>Projeler</span>
              </div>
              <Badge className="ml-2 text-xs border-zinc-700 bg-zinc-800 text-zinc-200">
                {projects.length}
              </Badge>
            </button>

            <button
              onClick={() => handleTabChange("experience")}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all shrink-0 md:w-full ${
                activeTab === "experience" && !editing
                  ? "bg-zinc-800 text-white shadow-sm border border-zinc-600"
                  : "text-zinc-300 hover:text-white hover:bg-zinc-800/60"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-4 h-4 text-emerald-400" />
                <span>Deneyim & Eğitim</span>
              </div>
              <Badge className="ml-2 text-xs border-zinc-700 bg-zinc-800 text-zinc-200">
                {experiences.length}
              </Badge>
            </button>

            <button
              onClick={() => handleTabChange("profile")}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all shrink-0 md:w-full ${
                activeTab === "profile" && !editing
                  ? "bg-zinc-800 text-white shadow-sm border border-zinc-600"
                  : "text-zinc-300 hover:text-white hover:bg-zinc-800/60"
              }`}
            >
              <User className="w-4 h-4 text-amber-400" />
              <span>Profil & SEO</span>
            </button>

            <button
              onClick={() => handleTabChange("publications")}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all shrink-0 md:w-full ${
                activeTab === "publications" && !editing
                  ? "bg-zinc-800 text-white shadow-sm border border-zinc-600"
                  : "text-zinc-300 hover:text-white hover:bg-zinc-800/60"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-sky-400" />
                <span>Yayınlar</span>
              </div>
              <Badge className="ml-2 text-xs border-zinc-700 bg-zinc-800 text-zinc-200">
                {publications.length}
              </Badge>
            </button>

            <button
              onClick={() => handleTabChange("skills")}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all shrink-0 md:w-full ${
                activeTab === "skills" && !editing
                  ? "bg-zinc-800 text-white shadow-sm border border-zinc-600"
                  : "text-zinc-300 hover:text-white hover:bg-zinc-800/60"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Cpu className="w-4 h-4 text-purple-400" />
                <span>Yetenekler</span>
              </div>
              <Badge className="ml-2 text-xs border-zinc-700 bg-zinc-800 text-zinc-200">
                {skills.length}
              </Badge>
            </button>
          </nav>
        </div>

        <div className="hidden md:block pt-6 border-t border-zinc-800 space-y-2 mt-6">
          <Button asChild variant="outline" className="w-full justify-start gap-2 border-zinc-700 bg-zinc-800/80 text-zinc-200 hover:bg-zinc-800 text-sm h-10 font-medium">
            <Link href="/" target="_blank">
              <ExternalLink className="w-4 h-4" /> Canlı Siteyi Gör
            </Link>
          </Button>

          <Button onClick={handleLogout} variant="ghost" className="w-full justify-start gap-2 text-zinc-400 hover:text-red-400 text-sm h-10 font-medium">
            <LogOut className="w-4 h-4" /> Çıkış Yap
          </Button>
        </div>
      </aside>

      {/* ANA İÇERİK ALANI */}
      <main className="admin-main flex-1 min-w-0 p-4 sm:p-8 lg:p-10">
        {/* Uzun formda ve listede hep görünür: geri dön, tek Kaydet düğmesi ve işlem sonucu */}
        {(editing || notice || (activeTab === "profile" && profile)) && (
          <div className="sticky top-0 z-30 -mx-4 sm:-mx-8 lg:-mx-10 -mt-4 sm:-mt-8 lg:-mt-10 mb-5 sm:mb-6 px-4 sm:px-8 lg:px-10 py-3 space-y-3 bg-zinc-950 border-b border-zinc-800">
            {(editing || activeTab === "profile") && (
              <div className="flex items-center justify-between gap-3">
                {editing ? (
                  <Button onClick={handleBackToList} variant="ghost" size="sm" className="gap-2 text-zinc-300 hover:text-white text-sm">
                    <ArrowLeft className="w-4 h-4" /> Listeye Dön
                  </Button>
                ) : (
                  <span className="text-sm font-semibold text-zinc-300">Profil & SEO</span>
                )}
                <div className="flex items-center gap-3">
                  {hasChanges && !busy && <span className="hidden sm:inline text-xs font-semibold text-amber-400">Kaydedilmemiş değişiklik var</span>}
                  <Button
                    {...(editing ? { type: "submit", form: FORM_ID } : { type: "button", onClick: handleSaveProfile })}
                    disabled={busy || uploadingImage}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white gap-2 font-bold text-sm h-11 px-5 rounded-xl shadow-md"
                  >
                    <Save className="w-4 h-4" /> {busy ? "Kaydediliyor..." : uploadingImage ? "Görsel yükleniyor..." : "Kaydet"}
                  </Button>
                </div>
              </div>
            )}
            {notice && (
              <div
                role={notice.isError ? "alert" : "status"}
                className={`flex items-center justify-between gap-3 pl-3.5 pr-1.5 py-1.5 rounded-xl border text-sm font-semibold ${
                  notice.isError ? "bg-red-950 border-red-700 text-red-200" : "bg-emerald-950 border-emerald-700 text-emerald-300"
                }`}
              >
                <span className="flex items-center gap-2 py-1.5">
                  {!notice.isError && <CheckCircle2 className="w-4 h-4 shrink-0" />} {notice.text}
                </span>
                <button type="button" onClick={() => setNotice(null)} aria-label="Bildirimi kapat" className="p-2 shrink-0 inline-flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* 1. PROJE DÜZENLEME EKRANI (PC'DEN YÜKLEME VE GALERİ ÖNİZLEMESİ) */}
        {editingProject ? (
          <div className="space-y-6">
            <div className="bg-zinc-900 border border-zinc-700/80 rounded-3xl p-5 sm:p-8 space-y-8 shadow-xl">
              <h2 className="text-2xl font-bold text-zinc-100">{editingProject.id ? `Projeyi Düzenle: ${editingProject.title}` : "Yeni Proje Ekle"}</h2>
              <form id={FORM_ID} onSubmit={handleSaveProject}>
                <fieldset disabled={busy} className="min-w-0 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                  <div className="lg:col-span-2">
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Proje Başlığı</label>
                    <Input value={editingProject.title || ""} onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" required />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Alt Başlık (TR)</label>
                    <Input value={editingProject.subtitle_tr || ""} onChange={(e) => setEditingProject({ ...editingProject, subtitle_tr: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" required />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Alt Başlık (EN)</label>
                    <Input value={editingProject.subtitle_en || ""} onChange={(e) => setEditingProject({ ...editingProject, subtitle_en: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" required />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Açıklama (Türkçe)</label>
                    <Textarea rows={3} value={editingProject.description_tr || ""} onChange={(e) => setEditingProject({ ...editingProject, description_tr: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" required />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Açıklama (İngilizce - EN)</label>
                    <Textarea rows={3} value={editingProject.description_en || ""} onChange={(e) => setEditingProject({ ...editingProject, description_en: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" required />
                  </div>
                </div>

                {/* GALERİ YÖNETİCİSİ & PC'DEN DOSYA YÜKLEME */}
                <div className="space-y-3 pt-2">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
                    <div>
                      <label className="text-sm font-semibold text-zinc-100 block">
                        Proje Görselleri Galerisi ({projectImages.length})
                      </label>
                      <p className="text-xs text-zinc-200 mt-1">
                        {hasCover
                          ? "İlk görsel ana sayfadaki kartta kapak olarak görünür."
                          : `Kapak yalnızca ilk ${COVER_PROJECT_COUNT} projede görünür. Bu projenin görselleri sitede "Detayları gör" ile açılan galeride, bu sırayla çıkar.`}
                      </p>
                      <p className="text-xs text-zinc-400 mt-1">Birden fazla görsel yükleyebilirsiniz; sitede dokunmatik galeri olarak açılacaktır.</p>
                    </div>

                    <label className="cursor-pointer shrink-0">
                      <span className="inline-flex items-center justify-center px-4 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs sm:text-sm font-bold text-white transition-colors gap-2 shadow-md">
                        <Upload className="w-4 h-4" />
                        {uploadingImage ? "Yükleniyor..." : "📁 PC'den Fotoğraf Seç"}
                      </span>
                      <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="hidden" disabled={uploadingImage} />
                    </label>
                  </div>

                  {pairWarning && (
                    <p role="alert" className="p-3 rounded-xl bg-amber-950/60 border border-amber-700 text-amber-200 text-sm font-semibold">
                      {pairWarning}
                    </p>
                  )}

                  {projectImages.length > 0 ? (
                    <ProjectImages images={projectImages} hasCover={hasCover} onChange={updateProjectImages} />
                  ) : (
                    <div className="p-5 border border-dashed border-zinc-800 rounded-2xl text-center text-xs text-zinc-500">
                      Henüz görsel yüklenmedi. Yukarıdaki butonla bilgisayarınızdan ekran görüntüleri ekleyebilirsiniz.
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Teknolojiler (Virgülle)</label>
                    <Input value={Array.isArray(editingProject.technologies) ? editingProject.technologies.join(", ") : editingProject.technologies || ""} onChange={(e) => setEditingProject({ ...editingProject, technologies: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm font-mono" required />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Proje Linki (isteğe bağlı)</label>
                    <Input value={editingProject.link || ""} onChange={(e) => setEditingProject({ ...editingProject, link: e.target.value })} placeholder="https://..." className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Sistem Mimarisi (Türkçe)</label>
                    <Textarea rows={3} value={editingProject.architecture_tr || ""} onChange={(e) => setEditingProject({ ...editingProject, architecture_tr: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Sistem Mimarisi (İngilizce - EN)</label>
                    <Textarea rows={3} value={editingProject.architecture_en || ""} onChange={(e) => setEditingProject({ ...editingProject, architecture_en: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Veri Güvenliği (Türkçe)</label>
                    <Textarea rows={3} value={editingProject.security_tr || ""} onChange={(e) => setEditingProject({ ...editingProject, security_tr: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Veri Güvenliği (İngilizce - EN)</label>
                    <Textarea rows={3} value={editingProject.security_en || ""} onChange={(e) => setEditingProject({ ...editingProject, security_en: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" />
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-800">
                  <label className="flex items-center gap-2 text-sm text-zinc-200 cursor-pointer">
                    <input type="checkbox" checked={editingProject.is_live_app_store || false} onChange={(e) => setEditingProject({ ...editingProject, is_live_app_store: e.target.checked })} className="w-5 h-5 rounded border-zinc-700 bg-zinc-800" />
                    App Store Rozeti Ekle
                  </label>
                </div>
                </fieldset>
              </form>
            </div>
          </div>
        ) : editingExperience ? (
          /* 2. DENEYİM / EĞİTİM DÜZENLEME EKRANI */
          <div className="space-y-6">
            <div className="bg-zinc-900 border border-zinc-700/80 rounded-3xl p-5 sm:p-8 space-y-6 shadow-xl">
              <h2 className="text-2xl font-bold text-zinc-100">
                {editingExperience.id ? `Deneyimi Düzenle: ${editingExperience.title}` : "Yeni Deneyim / Eğitim Ekle"}
              </h2>

              <form id={FORM_ID} onSubmit={handleSaveExperience}>
                <fieldset disabled={busy} className="min-w-0 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Şirket veya Üniversite Adı</label>
                    <Input value={editingExperience.title || ""} onChange={(e) => setEditingExperience({ ...editingExperience, title: e.target.value })} placeholder="Örn: Ainos veya Beykent Üniversitesi" className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" required />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Tür</label>
                    <select value={editingExperience.type || "work"} onChange={(e) => setEditingExperience({ ...editingExperience, type: e.target.value })} className="w-full bg-zinc-950 border border-zinc-700 text-zinc-100 h-12 rounded-md px-3 text-sm">
                      <option value="work">💼 İş / Staj</option>
                      <option value="education">🎓 Üniversite / Eğitim</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Dönem / Yıl</label>
                    <Input value={editingExperience.period || ""} onChange={(e) => setEditingExperience({ ...editingExperience, period: e.target.value })} placeholder="Örn: 2024 - 2025" className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" required />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Pozisyon / Derece (Türkçe)</label>
                    <Input value={editingExperience.subtitle_tr || ""} onChange={(e) => setEditingExperience({ ...editingExperience, subtitle_tr: e.target.value })} placeholder="Yazılım Stajyeri (ERP)" className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" required />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Pozisyon / Derece (İngilizce - EN)</label>
                    <Input value={editingExperience.subtitle_en || ""} onChange={(e) => setEditingExperience({ ...editingExperience, subtitle_en: e.target.value })} placeholder="ERP Software Intern" className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" required />
                  </div>
                </div>

                {experienceType(editingExperience) === "education" && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Açıklama (Türkçe, isteğe bağlı)</label>
                        <Textarea rows={3} value={editingExperience.description_tr || ""} onChange={(e) => setEditingExperience({ ...editingExperience, description_tr: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Açıklama (İngilizce - EN, isteğe bağlı)</label>
                        <Textarea rows={3} value={editingExperience.description_en || ""} onChange={(e) => setEditingExperience({ ...editingExperience, description_en: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" />
                      </div>
                    </div>
                    <p className="text-xs text-zinc-400">Sitede yalnızca not ortalaması görünür, örn. 3.26 / 4.00</p>
                  </div>
                )}
                </fieldset>
              </form>
            </div>
          </div>
        ) : editingPublication ? (
          /* 3. YAYIN / MAKALE DÜZENLEME EKRANI */
          <div className="space-y-6">
            <div className="bg-zinc-900 border border-zinc-700/80 rounded-3xl p-5 sm:p-8 space-y-6 shadow-xl">
              <h2 className="text-2xl font-bold text-zinc-100">
                {editingPublication.id ? `Yayını Düzenle: ${editingPublication.title}` : "Yeni Yayın Ekle"}
              </h2>

              <form id={FORM_ID} onSubmit={handleSavePublication}>
                <fieldset disabled={busy} className="min-w-0 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Makale Başlığı</label>
                    <Input value={editingPublication.title || ""} onChange={(e) => setEditingPublication({ ...editingPublication, title: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" required />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Yıl</label>
                    <Input value={editingPublication.year || ""} onChange={(e) => setEditingPublication({ ...editingPublication, year: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" required />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Dergi / Konferans Adı</label>
                  <Input value={editingPublication.journal || ""} onChange={(e) => setEditingPublication({ ...editingPublication, journal: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" required />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Geniş Özet (Türkçe)</label>
                    <Textarea rows={3} value={editingPublication.description_tr || ""} onChange={(e) => setEditingPublication({ ...editingPublication, description_tr: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" required />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Geniş Özet (İngilizce - EN)</label>
                    <Textarea rows={3} value={editingPublication.description_en || ""} onChange={(e) => setEditingPublication({ ...editingPublication, description_en: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" required />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-zinc-100 block mb-1.5">DOI / Makale Linki</label>
                  <Input value={editingPublication.link || ""} onChange={(e) => setEditingPublication({ ...editingPublication, link: e.target.value })} placeholder="https://..." className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" />
                </div>
                </fieldset>
              </form>
            </div>
          </div>
        ) : (
          /* NORMAL SEKME LİSTELERİ */
          <div>
            {/* PROJELER LİSTESİ */}
            {activeTab === "projects" && (
              <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                  <div>
                    <h2 className="text-2xl font-bold text-zinc-100">Projeler Yönetimi</h2>
                    <p className="text-xs text-zinc-400 mt-1">Portfolyondaki projeleri sırala, düzenle veya yeni ekle.</p>
                  </div>
                  <Button onClick={() => openForm(setEditingProject, {})} className="bg-emerald-600 hover:bg-emerald-500 text-white gap-2 text-sm font-bold h-11 px-5 rounded-xl shadow-md w-full sm:w-fit">
                    <Plus className="w-4 h-4" /> Yeni Proje Ekle
                  </Button>
                </div>

                <div className="space-y-3">
                  {projects.map((p, index) => (
                    <div key={p.id} className="p-5 bg-zinc-900 border border-zinc-700/80 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-xs font-mono text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">#{index + 1}</span>
                          <h4 className="font-bold text-base text-zinc-100">{p.title}</h4>
                          {p.is_live_app_store && <Badge className="bg-blue-950 text-blue-300 text-xs px-2 py-0.5 border-blue-800">App Store</Badge>}
                          {getProjectImages(p.image_url).length > 0 && (
                            <span className="text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-0.5 rounded font-mono">
                              {getProjectImages(p.image_url).length} Görsel
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 line-clamp-1">{p.description_tr}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center border border-zinc-700 rounded-xl overflow-hidden bg-zinc-800">
                          <button type="button" onClick={() => handleMoveItem("projects", projects, setProjects, projects[index], projects[index - 1])} disabled={busy || index === 0} className="px-2.5 py-1.5 text-zinc-300 hover:text-white hover:bg-zinc-700 disabled:opacity-25 transition-colors text-sm">↑</button>
                          <div className="w-[1px] h-4 bg-zinc-700" />
                          <button type="button" onClick={() => handleMoveItem("projects", projects, setProjects, projects[index], projects[index + 1])} disabled={busy || index === projects.length - 1} className="px-2.5 py-1.5 text-zinc-300 hover:text-white hover:bg-zinc-700 disabled:opacity-25 transition-colors text-sm">↓</button>
                        </div>

                        <Button onClick={() => openForm(setEditingProject, { ...p })} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm gap-2 h-9 px-4 rounded-xl border border-zinc-700">
                          <Edit3 className="w-4 h-4 text-blue-400" /> Düzenle
                        </Button>
                        <Button onClick={() => handleDelete("Proje", "Bu projeyi silmek istediğinize emin misiniz?", "projects", setProjects, p.id)} disabled={busy} aria-label="Sil" variant="ghost" size="sm" className="text-zinc-400 hover:text-red-400 h-9 w-9 p-0 rounded-xl">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DENEYİM & EĞİTİM LİSTESİ */}
            {activeTab === "experience" && (
              <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                  <div>
                    <h2 className="text-2xl font-bold text-zinc-100">Deneyim & Eğitim Yönetimi</h2>
                    <p className="text-xs text-zinc-400 mt-1">İş/staj geçmişinizi ve üniversite derecelerinizi ayrı ayrı yönetin.</p>
                  </div>
                  <Button onClick={() => openForm(setEditingExperience, { type: expSubTab })} className="bg-emerald-600 hover:bg-emerald-500 text-white gap-2 text-sm font-bold h-11 px-5 rounded-xl shadow-md w-full sm:w-fit">
                    <Plus className="w-4 h-4" /> {expSubTab === "work" ? "Yeni İş / Staj Ekle" : "Yeni Eğitim Ekle"}
                  </Button>
                </div>

                <div className="flex items-center p-1 rounded-2xl bg-zinc-900 border border-zinc-800 w-full sm:w-fit">
                  <button type="button" onClick={() => setExpSubTab("work")} className={`flex flex-1 sm:flex-none items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${expSubTab === "work" ? "bg-zinc-800 text-white shadow-sm border border-zinc-700" : "text-zinc-400 hover:text-zinc-200"}`}>
                    <Briefcase className="w-4 h-4 text-blue-400" />
                    <span>İş & Stajlar ({experiences.filter((e) => experienceType(e) === "work").length})</span>
                  </button>
                  <button type="button" onClick={() => setExpSubTab("education")} className={`flex flex-1 sm:flex-none items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${expSubTab === "education" ? "bg-zinc-800 text-white shadow-sm border border-zinc-700" : "text-zinc-400 hover:text-zinc-200"}`}>
                    <GraduationCap className="w-4 h-4 text-purple-400" />
                    <span>Eğitim Dereceleri ({experiences.filter((e) => experienceType(e) === "education").length})</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {experiences
                    .filter((e) => experienceType(e) === expSubTab)
                    .map((exp, index, currentList) => (
                      <div key={exp.id} className="p-5 bg-zinc-900 border border-zinc-700/80 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-mono text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">#{index + 1}</span>
                            <h4 className="font-bold text-base text-zinc-100">{exp.title}</h4>
                            <Badge className={experienceType(exp) === "work" ? "bg-blue-950 text-blue-300 border-blue-800 text-xs" : "bg-purple-950 text-purple-300 border-purple-800 text-xs"}>
                              {experienceType(exp) === "work" ? "💼 Staj / İş" : "🎓 Üniversite"}
                            </Badge>
                          </div>
                          <p className="text-xs text-blue-400 font-semibold mt-1">{exp.subtitle_tr} • {exp.period}</p>
                          {experienceType(exp) === "education" && (
                            <p className="text-xs text-zinc-400 mt-1 line-clamp-1">{exp.description_tr}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center border border-zinc-700 rounded-xl overflow-hidden bg-zinc-800">
                            <button type="button" onClick={() => handleMoveItem("experience", experiences, setExperiences, exp, currentList[index - 1])} disabled={busy || index === 0} className="px-2.5 py-1.5 text-zinc-300 hover:text-white hover:bg-zinc-700 disabled:opacity-25 transition-colors text-sm">↑</button>
                            <div className="w-[1px] h-4 bg-zinc-700" />
                            <button type="button" onClick={() => handleMoveItem("experience", experiences, setExperiences, exp, currentList[index + 1])} disabled={busy || index === currentList.length - 1} className="px-2.5 py-1.5 text-zinc-300 hover:text-white hover:bg-zinc-700 disabled:opacity-25 transition-colors text-sm">↓</button>
                          </div>

                          <Button onClick={() => openForm(setEditingExperience, { ...exp })} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm gap-2 h-9 px-4 rounded-xl border border-zinc-700">
                            <Edit3 className="w-4 h-4 text-emerald-400" /> Düzenle
                          </Button>
                          <Button onClick={() => handleDelete("Kayıt", "Bu deneyimi/eğitimi silmek istediğinize emin misiniz?", "experience", setExperiences, exp.id)} disabled={busy} aria-label="Sil" variant="ghost" size="sm" className="text-zinc-400 hover:text-red-400 h-9 w-9 p-0 rounded-xl">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* PROFİL & SEO (DİLE ÖZEL CV YÖNETİMİ) */}
            {activeTab === "profile" && profile && (
              <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                  <div>
                    <h2 className="text-2xl font-bold text-zinc-100">Profil & Arama Motoru (SEO / AEO)</h2>
                    <p className="text-xs text-zinc-400 mt-1">Profil bilgilerini, Google açıklamasını ve Türkçe/İngilizce CV dosyalarını yönetin.</p>
                  </div>
                </div>
                {/* ÇALIŞMA / FIRSAT DURUMU */}
                <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${profileForm.is_available ?? true ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                      Çalışma & Fırsat Durumu
                    </h4>
                    <p className="text-xs text-zinc-400 mt-0.5">Sitenin en tepesindeki durum yazısını gösterir veya gizler.</p>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={profileForm.is_available ?? true}
                      onChange={(e) => editProfile({ is_available: e.target.checked })}
                      className="w-4 h-4 rounded border-zinc-700 bg-zinc-900"
                    />
                    Aktif / Fırsatlara Açık (Yeşil Işık)
                  </label>
                </div>

                <div className="bg-zinc-900 border border-zinc-700/80 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
                  {/* CV DOSYALARI */}
                  <div className="p-5 rounded-2xl bg-blue-950/30 border border-blue-800/60 space-y-4">
                    <div className="border-b border-blue-900/60 pb-3">
                      <div className="flex items-center gap-2">
                        <FileDown className="w-5 h-5 text-blue-400" />
                        <h4 className="font-bold text-sm text-blue-200">Özgeçmiş / CV</h4>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">Yalnızca PDF, en fazla 5 MB. Yüklenen CV hemen yayına alınır.</p>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {renderCvField("tr", "Türkçe CV", profile.cv_url_tr || profile.cv_url)}
                      {renderCvField("en", "İngilizce CV", profile.cv_url_en)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Ad Soyad</label>
                      <Input value={profileForm.name || ""} onChange={(e) => editProfile({ name: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-zinc-100 block mb-1.5">İletişim E-posta</label>
                      <Input value={profileForm.email || ""} onChange={(e) => editProfile({ email: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-zinc-100 block mb-1.5">GitHub Linki</label>
                      <Input value={profileForm.github_url || ""} onChange={(e) => editProfile({ github_url: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-zinc-100 block mb-1.5">LinkedIn Linki</label>
                      <Input value={profileForm.linkedin_url || ""} onChange={(e) => editProfile({ linkedin_url: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-4 border-t border-zinc-800">
                    <div>
                      <label className="text-sm font-semibold text-blue-400 block mb-1.5">Unvan (Türkçe)</label>
                      <Input value={profileForm.title_tr || ""} onChange={(e) => editProfile({ title_tr: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-purple-400 block mb-1.5">Unvan (İngilizce - EN)</label>
                      <Input value={profileForm.title_en || ""} onChange={(e) => editProfile({ title_en: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 h-12 text-sm" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-semibold text-blue-400 block mb-1.5">Hakkında (Türkçe)</label>
                      <Textarea rows={4} value={profileForm.about_tr || ""} onChange={(e) => editProfile({ about_tr: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-purple-400 block mb-1.5">Hakkında (İngilizce - EN)</label>
                      <Textarea rows={4} value={profileForm.about_en || ""} onChange={(e) => editProfile({ about_en: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-zinc-800 space-y-4">
                    <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                      <Globe className="w-4 h-4" /> SEO / AEO Ayarları
                    </h3>
                    <div>
                      <label className="text-sm font-semibold text-zinc-100 block mb-1.5">Meta Description</label>
                      <Textarea rows={2} value={profileForm.meta_description || ""} onChange={(e) => editProfile({ meta_description: e.target.value })} className="bg-zinc-950 border-zinc-700 text-zinc-100 text-sm p-3.5 leading-relaxed" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* YAYINLAR LİSTESİ */}
            {activeTab === "publications" && (
              <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                  <div>
                    <h2 className="text-2xl font-bold text-zinc-100">Yayınlar ve Araştırmalar</h2>
                    <p className="text-xs text-zinc-400 mt-1">Akademik makalelerinizi düzenleyin, sıralayın veya yeni ekleyin.</p>
                  </div>
                  <Button onClick={() => openForm(setEditingPublication, {})} className="bg-blue-600 hover:bg-blue-500 text-white gap-2 text-sm font-bold h-11 px-5 rounded-xl shadow-md w-full sm:w-fit">
                    <Plus className="w-4 h-4" /> Yeni Yayın Ekle
                  </Button>
                </div>

                <div className="space-y-3">
                  {publications.map((pub, index) => (
                    <div key={pub.id} className="p-5 bg-zinc-900 border border-zinc-700/80 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">#{index + 1}</span>
                          <h4 className="font-bold text-base text-zinc-100">{pub.title}</h4>
                        </div>
                        <p className="text-xs text-zinc-400 italic mt-0.5">{pub.journal} ({pub.year})</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center border border-zinc-700 rounded-xl overflow-hidden bg-zinc-800">
                          <button type="button" onClick={() => handleMoveItem("publications", publications, setPublications, publications[index], publications[index - 1])} disabled={busy || index === 0} className="px-2.5 py-1.5 text-zinc-300 hover:text-white hover:bg-zinc-700 disabled:opacity-25 transition-colors text-sm">↑</button>
                          <div className="w-[1px] h-4 bg-zinc-700" />
                          <button type="button" onClick={() => handleMoveItem("publications", publications, setPublications, publications[index], publications[index + 1])} disabled={busy || index === publications.length - 1} className="px-2.5 py-1.5 text-zinc-300 hover:text-white hover:bg-zinc-700 disabled:opacity-25 transition-colors text-sm">↓</button>
                        </div>

                        <Button onClick={() => openForm(setEditingPublication, { ...pub })} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm gap-2 h-9 px-4 rounded-xl border border-zinc-700">
                          <Edit3 className="w-4 h-4 text-blue-400" /> Düzenle
                        </Button>
                        <Button onClick={() => handleDelete("Yayın", "Bu yayını silmek istediğinize emin misiniz?", "publications", setPublications, pub.id)} disabled={busy} aria-label="Sil" variant="ghost" size="sm" className="text-zinc-400 hover:text-red-400 h-9 w-9 p-0 rounded-xl">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* YETENEKLER LİSTESİ */}
            {activeTab === "skills" && (
              <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                  <div>
                    <h2 className="text-2xl font-bold text-zinc-100">Yetenek Grupları</h2>
                    <p className="text-xs text-zinc-400 mt-1">Kategorileri ve teknolojileri yönet.</p>
                  </div>
                  <Button onClick={handleAddSkillCategory} disabled={busy} className="bg-emerald-600 hover:bg-emerald-500 text-white gap-2 text-sm font-bold h-11 px-5 rounded-xl shadow-md w-full sm:w-fit">
                    <Plus className="w-4 h-4" /> Yeni Grup Ekle
                  </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {skills.map((s) => (
                    <div key={s.id} className="bg-zinc-900 border border-zinc-700/80 rounded-2xl p-6 space-y-4 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
                        <div>
                          <h4 className="text-lg font-bold text-zinc-100">{s.category_tr}</h4>
                          <span className="text-xs text-zinc-400 font-mono">{s.category_en}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Button onClick={() => handleAddSkillItem(s.id, s.items || [])} disabled={busy} size="sm" variant="outline" className="border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs gap-1.5 h-8 font-semibold">
                            <Plus className="w-3.5 h-3.5" /> Ekle
                          </Button>
                          <Button onClick={() => handleDelete("Yetenek grubu", "Bu yetenek grubunu ve içindeki tüm teknolojileri tamamen silmek istediğinize emin misiniz?", "skills", setSkills, s.id)} disabled={busy} aria-label="Sil" variant="ghost" size="sm" className="text-zinc-500 hover:text-red-400 h-8 w-8 p-0" title="Grubu Komple Sil">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {s.items?.map((item: string) => (
                          <span key={item} className="text-xs sm:text-sm px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 font-mono flex items-center gap-2">
                            {item}
                            <button onClick={() => handleDeleteSkillItem(s.id, s.items || [], item)} disabled={busy} aria-label={`${item}: sil`} className="text-zinc-400 hover:text-red-400 text-base font-bold ml-1 transition-colors" title="Sil">×</button>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}