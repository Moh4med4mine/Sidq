import { useState, type ReactNode } from 'react';
import {
  LayoutDashboard,
  Users,
  ReceiptText,
  BookOpen,
  Calculator,
  Settings,
  Menu,
  Moon,
  Crown,
  FileText,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export type PageId = 'dashboard' | 'clients' | 'invoices' | 'scripts' | 'tools' | 'settings' | 'contracts';

export const PAGES: { id: PageId; label: string; icon: ReactNode; pro?: boolean }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'clients', label: 'Clients', icon: <Users className="h-4 w-4" /> },
  { id: 'invoices', label: 'Facturation', icon: <ReceiptText className="h-4 w-4" /> },
  { id: 'scripts', label: 'Boîte à outils', icon: <BookOpen className="h-4 w-4" /> },
  { id: 'tools', label: 'Calculateurs', icon: <Calculator className="h-4 w-4" /> },
  { id: 'contracts', label: 'Contrats', icon: <FileText className="h-4 w-4" />, pro: true },
  { id: 'settings', label: 'Paramètres', icon: <Settings className="h-4 w-4" /> },
];

interface LayoutProps {
  page: PageId;
  onNavigate: (page: PageId) => void;
  isPro: boolean;
  onOpenPro: () => void;
  children: ReactNode;
}

export function Layout({ page, onNavigate, isPro, onOpenPro, children }: LayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const active = PAGES.find((p) => p.id === page);

  const nav = (
    <nav className="flex flex-col gap-1">
      {PAGES.map((p) => (
        <button
          key={p.id}
          onClick={() => {
            onNavigate(p.id);
            setMenuOpen(false);
          }}
          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
            page === p.id
              ? 'bg-primary/15 text-primary ring-1 ring-primary/30'
              : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
          }`}
        >
          {p.icon}
          {p.label}
        </button>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
      {/* Halo décoratif */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-primary/8 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-primary-strong/5 blur-3xl" />
      </div>

      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-zinc-800/80 bg-zinc-950/90 p-6 backdrop-blur-xl lg:flex print:hidden">
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/30">
            <Moon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-bold tracking-tight text-white">Sidq.</p>
            <p className="text-xs text-zinc-500">Espace de travail</p>
          </div>
        </div>
        {nav}
        {/* Bouton Pro */}
        <button
          onClick={onOpenPro}
          className={`mt-6 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
            isPro
              ? 'bg-primary/15 text-primary ring-1 ring-primary/30'
              : 'bg-gradient-to-r from-amber-500/15 to-amber-600/10 text-amber-400 ring-1 ring-amber-500/30 hover:bg-amber-500/20'
          }`}
        >
          <Crown className="h-4 w-4" />
          {isPro ? 'Sidq Pro actif' : 'Activer Sidq Pro'}
        </button>
        <div className="mt-auto rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <p className="text-xs font-medium text-zinc-300">Version {isPro ? 'Pro' : 'Gratuite'}</p>
          <p className="mt-1 text-xs text-zinc-500">
            {isPro ? 'Tous les modules premium sont déverrouillés.' : 'Débloquez contrats, CSV et frameworks.'}
          </p>
        </div>
      </aside>

      {/* Barre mobile */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-zinc-800/80 bg-zinc-950/90 px-4 py-4 backdrop-blur-xl lg:hidden print:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15">
            <Moon className="h-4 w-4 text-primary" />
          </div>
          <span className="font-bold text-white">Sidq.</span>
        </div>
        <button
          onClick={() => setMenuOpen(true)}
          className="rounded-lg border border-zinc-800 bg-zinc-900/80 p-2 text-zinc-300"
          aria-label="Ouvrir le menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Drawer mobile */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenuOpen(false)}
          >
            <motion.aside
              className="flex h-full w-72 flex-col border-r border-zinc-800 bg-zinc-950 p-6"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-8 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15">
                  <Moon className="h-5 w-5 text-primary" />
                </div>
                <p className="font-bold text-white">Sidq.</p>
              </div>
              {nav}
              {/* Bouton Pro mobile */}
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onOpenPro();
                }}
                className={`mt-6 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                  isPro
                    ? 'bg-primary/15 text-primary ring-1 ring-primary/30'
                    : 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/30'
                }`}
              >
                <Crown className="h-4 w-4" />
                {isPro ? 'Sidq Pro actif' : 'Activer Sidq Pro'}
              </button>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contenu principal */}
      <main className="px-4 py-8 sm:px-6 lg:ml-64 lg:px-10 lg:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <h1 className="mb-1 text-2xl font-bold tracking-tight text-white sm:text-3xl print:hidden">
              {active?.label}
            </h1>
            <p className="mb-8 text-sm text-zinc-400 print:hidden">
              {SUBTITLES[page]}
            </p>
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

const SUBTITLES: Record<PageId, string> = {
  dashboard: "Vue d'ensemble de votre activité",
  clients: 'Gérez votre portefeuille clients',
  invoices: 'Créez et suivez vos factures',
  scripts: '40 frameworks prêts à l’emploi pour chaque situation',
  tools: 'Calculez votre TJM, votre Zakat et purifiez vos revenus',
  settings: 'Thème, licence, sauvegarde et restauration de vos données',
  contracts: 'Générez des contrats de prestation imprimables',
};
