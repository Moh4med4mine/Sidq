import { useMemo, useState } from 'react';
import { Copy, Check, Sparkles, Lock, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/primitives';
import type { Script } from '@/lib/types';

export const DEFAULT_SCRIPTS: Script[] = [
  {
    id: 's1',
    title: 'Premier contact LinkedIn (prospection à froid)',
    excerpt: 'Message court, personnalisé, sans operand...',
    body: "Bonjour [Prénom],\n\nJ'ai découvert [Entreprise] et j'ai particulièrement apprécié [détail spécifique].\n\nJ'aide des entreprises comme la vôtre à [bénéfice concret]. Par exemple, [mini preuve/résultat].\n\nSeriez-vous ouvert à un échange de 15 minutes cette semaine pour voir si je peux vous être utile ?\n\nBien cordialement,\n[Votre nom]",
    category: 'Prospection',
  },
  {
    id: 's2',
    title: 'Relance de prospect silencieux',
    excerpt: 'Relance douce qui ne culpabilise pas le prospect...',
    body: "Bonjour [Prénom],\n\nJe n'ai pas eu de retour suite à mon dernier message — je sais que vos journées sont chargées.\n\nSi le sujet est toujours d'actualité, je serais ravi d'en discuter. Sinon, n'hésitez pas à me le dire simplement, je ne relancerai plus.\n\nBien cordialement,\n[Votre nom]",
    category: 'Prospection',
  },
  {
    id: 's3',
    title: 'Annonce d’augmentation de tarif',
    excerpt: 'Prévenir ses clients d’une hausse avec sérénité...',
    body: "Bonjour [Prénom],\n\nJe tiens à vous remercier de la confiance que vous m'accordez depuis [durée].\n\nÀ compter du [date], mes tarifs évolueront de [X]%. Cette décision reflète l'évolution de mon expertise et me permet de continuer à vous offrir un travail de haute qualité.\n\nLes projets lancés avant cette date resteront aux conditions actuelles.\n\nMerci de votre compréhension et de votre fidélité.\n\nBien cordialement,\n[Votre nom]",
    category: 'Négociation',
  },
  {
    id: 's4',
    title: 'Justifier son tarif face à « c’est trop cher »',
    excerpt: 'Recentrer la conversation sur la valeur, pas le prix...',
    body: "Je comprends tout à fait, et c'est une question importante.\n\nPermettez-moi de revenir sur ce que comprend ma prestation : [élément 1], [élément 2], [élément 3].\n\nMes clients constatent généralement [résultat concret / gain de temps / revenu additionnel], ce qui rentabilise l'investissement dès [délai].\n\nSi le budget est vraiment une contrainte, nous pouvons ajuster le périmètre plutôt que la qualité. Qu'en pensez-vous ?",
    category: 'Négociation',
  },
  {
    id: 's5',
    title: 'Relance de facture impayée (1ʳᵉ fois)',
    excerpt: 'Rappel poli et ferme, sans agressivité...',
    body: "Bonjour [Prénom],\n\nJe me permets un petit rappel concernant la facture [N°] d'un montant de [Montant], échue le [date].\n\nSi le règlement a déjà été effectué, ignorez ce message. Dans le cas contraire, je vous serais reconnaissant de procéder au règlement dès que possible.\n\nJe reste disponible pour toute question.\n\nBien cordialement,\n[Votre nom]",
    category: 'Facturation',
  },
  {
    id: 's6',
    title: 'Relance ferme avant mise en demeure',
    excerpt: 'Dernier rappel avant recours, ton professionnel...',
    body: "Bonjour [Prénom],\n\nMalgré mes précédents messages du [date] et du [date], la facture [N°] de [Montant] reste impayée à ce jour.\n\nJe vous invite à régulariser cette situation sous 8 jours. À défaut, je me verrai contraint d'engager une procédure de recouvrement, conformément à nos échanges initiaux.\n\nJe préfère manifestement régler cela à l'amiable et reste joignable pour en discuter.\n\nCordialement,\n[Votre nom]",
    category: 'Facturation',
  },
  {
    id: 's7',
    title: 'Désamorcer un client mécontent',
    excerpt: 'Écoute, excuse, solution : la méthode OSBD...',
    body: "Bonjour [Prénom],\n\nJe prends pleinement la mesure de votre mécontentement concernant [sujet], et je vous en remercie de me l'avoir signalé directement.\n\nVoici ce que je propose pour rectifier cela : [action concrète + délai].\n\nVotre satisfaction est prioritaire, et je veux que le livrable final soit à la hauteur de vos attentes.\n\nPuis-je vous appeler demain pour valider ensemble la marche à suivre ?\n\nBien cordialement,\n[Votre nom]",
    category: 'Conflits',
  },
  {
    id: 's8',
    title: 'Refuser une demande hors périmètre (scope creep)',
    excerpt: 'Dire non sans fermer la porte à la collaboration...',
    body: "Bonjour [Prénom],\n\nMerci pour votre confiance et pour cette nouvelle idée.\n\nCette demande sort du périmètre défini dans notre accord initial. Je peux bien sûr la réaliser : elle représenterait environ [X jours/heures], soit [Montant] € HT.\n\nSi cela vous convient, je vous envoie un avenant aujourd'hui afin de démarrer rapidement.\n\nBien cordialement,\n[Votre nom]",
    category: 'Conflits',
  },
];

const CATEGORIES = ['Tous', 'Prospection', 'Facturation', 'Conflits', 'Négociation'] as const;

export function ScriptsPage() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Tous');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (category === 'Tous' ? DEFAULT_SCRIPTS : DEFAULT_SCRIPTS.filter((s) => s.category === category)),
    [category]
  );

  async function handleCopy(script: Script) {
    try {
      await navigator.clipboard.writeText(script.body);
      setCopiedId(script.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // presse-papiers indisponible
    }
  }

  return (
    <div className="space-y-6">
      {/* Filtres */}
      <div className="flex flex-wrap gap-2 print:hidden">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              category === c
                ? 'bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20'
                : 'border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Grille de scripts */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((s) => (
          <Card key={s.id} className="flex flex-col p-5 transition-colors hover:border-emerald-500/30">
            <span className="mb-3 w-fit rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400 ring-1 ring-emerald-500/20">
              {s.category}
            </span>
            <h3 className="mb-1.5 font-semibold text-white">{s.title}</h3>
            <p className="mb-4 text-sm text-zinc-400">{expandedId === s.id ? s.body : s.excerpt}</p>
            <div className="mt-auto flex gap-2 pt-2">
              <button
                onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
                className="rounded-lg border border-zinc-700 bg-zinc-800/60 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800"
              >
                {expandedId === s.id ? 'Réduire' : 'Voir tout'}
              </button>
              <button
                onClick={() => handleCopy(s)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-emerald-500 active:scale-[0.98]"
              >
                {copiedId === s.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId === s.id ? 'Copié !' : 'Copier'}
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Bandeau premium */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-600/10 via-zinc-900/60 to-zinc-900/60 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-500/10 blur-2xl" aria-hidden="true" />
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-white">
              <Sparkles className="h-5 w-5 text-emerald-400" />
              Débloquez les 40 scripts complets
            </h3>
            <p className="mt-1 text-sm text-zinc-400">
              Prospection, négociation, relance impayés, gestion de conflits : tous les mots exacts pour chaque situation.
            </p>
          </div>
          <a
            href="https://payhip.com/votre-boutique"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/25 transition-all hover:bg-emerald-400 hover:scale-105 active:scale-[0.98]"
          >
            <Lock className="h-4 w-4" />
            Accéder à l'offre
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
