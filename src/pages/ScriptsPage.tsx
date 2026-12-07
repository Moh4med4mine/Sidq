import { useMemo, useState } from 'react';
import { Copy, Check, Sparkles, Lock, ArrowRight, BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useApp } from '@/lib/appContext';
import { FRAMEWORKS, FRAMEWORK_CATEGORIES, type Framework } from '@/lib/frameworks';

export function ScriptsPage() {
  const { isPro, openProModal } = useApp();
  const [category, setCategory] = useState<'Tous' | Framework['category']>('Tous');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Framework | null>(null);

  const filtered = useMemo(
    () => (category === 'Tous' ? FRAMEWORKS : FRAMEWORKS.filter((f) => f.category === category)),
    [category]
  );

  async function handleCopy(f: Framework) {
    if (!isPro) {
      openProModal();
      return;
    }
    const text = `RÔLE : ${f.role}\n\nTÂCHE : ${f.task}\n\nCONTRAINTES : ${f.constraints}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(f.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // presse-papiers indisponible
    }
  }

  function handleOpenDetail(f: Framework) {
    if (!isPro) {
      openProModal();
      return;
    }
    setDetail(f);
  }

  return (
    <div className="space-y-6">
      {/* Filtres */}
      <div className="flex flex-wrap gap-2 print:hidden">
        {(['Tous', ...FRAMEWORK_CATEGORIES] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              category === c
                ? 'bg-primary text-zinc-950 shadow-lg shadow-primary/20'
                : 'border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {c}
          </button>
        ))}
        {!isPro && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-400">
            <Lock className="h-3 w-3" />
            {FRAMEWORKS.length} frameworks Pro
          </span>
        )}
      </div>

      {/* Grille de frameworks */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((f) => (
          <Card
            key={f.id}
            className={`flex flex-col border-zinc-800 bg-zinc-900 p-5 transition-colors ${
              isPro ? 'hover:border-primary/30' : ''
            }`}
          >
            <div className="mb-3 flex items-start justify-between gap-2">
              <span className="w-fit rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary ring-1 ring-primary/20">
                {f.category}
              </span>
              {!isPro && <Lock className="h-4 w-4 shrink-0 text-amber-400" />}
            </div>
            <h3 className="mb-1.5 font-semibold text-white">{f.title}</h3>
            <p className="mb-4 text-sm text-zinc-400">{f.excerpt}</p>
            <div className="mt-auto flex gap-2 pt-2">
              <button
                onClick={() => handleOpenDetail(f)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/60 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Lire
              </button>
              <button
                onClick={() => handleCopy(f)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-strong px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-primary active:scale-[0.98]"
              >
                {copiedId === f.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId === f.id ? 'Copié !' : 'Copier'}
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Bandeau premium */}
      {!isPro && (
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-zinc-900/60 to-zinc-900/60 p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-2xl" aria-hidden="true" />
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-white">
                <Sparkles className="h-5 w-5 text-primary" />
                Débloquez les {FRAMEWORKS.length} frameworks complets
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                Prospection, facturation, gestion de conflits, productivité : le rôle, la tâche et les
                contraintes exactes pour chaque situation.
              </p>
            </div>
            <button
              onClick={openProModal}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-primary/25 transition-all hover:bg-primary/90 hover:scale-105 active:scale-[0.98]"
            >
              <Lock className="h-4 w-4" />
              Activer Pro
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modale de lecture complète */}
      <Modal open={detail !== null} title={detail?.title ?? ''} onClose={() => setDetail(null)} wide>
        {detail && (
          <div className="space-y-4">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-primary">Rôle</p>
              <p className="rounded-xl bg-zinc-950/60 p-4 text-sm text-zinc-200">{detail.role}</p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-primary">Tâche</p>
              <p className="rounded-xl bg-zinc-950/60 p-4 text-sm text-zinc-200">{detail.task}</p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-primary">Contraintes</p>
              <p className="rounded-xl bg-zinc-950/60 p-4 text-sm text-zinc-200">{detail.constraints}</p>
            </div>
            <button
              onClick={() => handleCopy(detail)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-strong px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary active:scale-[0.98]"
            >
              {copiedId === detail.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedId === detail.id ? 'Copié !' : 'Copier le framework complet'}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
