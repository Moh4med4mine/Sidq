import { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Trash2,
  Database,
  CheckCircle2,
  AlertTriangle,
  Palette,
  FileSpreadsheet,
  ShieldCheck,
} from 'lucide-react';
import { Card, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { downloadJson } from '@/lib/format';
import { THEMES } from '@/lib/themes';
import { useApp } from '@/lib/appContext';
import { CsvExport } from '@/components/CsvExport';
import { FileSpreadsheet, ShieldCheck } from 'lucide-react';
import type { Invoice } from '@/lib/types';

interface SettingsPageProps {
  themeId: string;
  onThemeChange: (id: string) => void;
  onExport: () => void;
  onImport: (json: string) => boolean;
  onReset: () => void;
  invoices: Invoice[];
  onSaveActivity: (message: string) => void;
}

export function SettingsPage({
  themeId,
  onThemeChange,
  onExport,
  onImport,
  onReset,
  invoices,
  onSaveActivity,
}: SettingsPageProps) {
  const { markExported } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImport(String(reader.result));
      setFeedback(
        ok
          ? { ok: true, msg: 'Données importées avec succès.' }
          : { ok: false, msg: 'Fichier invalide : format JSON non reconnu.' }
      );
      setTimeout(() => setFeedback(null), 4000);
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleExport() {
    onExport();
    markExported();
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Thème */}
      <Card className="p-6">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-white">
          <Palette className="h-5 w-5 text-primary" />
          Couleur d'accentuation
        </h2>
        <p className="mb-6 text-xs text-zinc-500">
          Personnalisez l'interface avec la couleur de votre choix. Votre préférence est mémorisée.
        </p>
        <div className="flex flex-wrap gap-3">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => onThemeChange(t.id)}
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium transition-all ${
                themeId === t.id
                  ? 'border-primary/50 bg-primary/10 text-white ring-2 ring-primary/30'
                  : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              <span
                className="h-4 w-4 rounded-full"
                style={{ background: `rgb(${t.accent})` }}
                aria-hidden="true"
              />
              {t.label}
            </button>
          ))}
        </div>
        <p className="mt-4 text-xs text-zinc-600">Thème actuel : {THEMES.find((t) => t.id === themeId)?.label ?? 'Émeraude'} (par défaut : Émeraude)</p>
      </Card>

      {/* Sauvegarde */}
      <Card className="p-6">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-white">
          <Database className="h-5 w-5 text-primary" />
          Sauvegarde de vos données
        </h2>
        <p className="mb-6 text-xs text-zinc-500">
          Vos données sont stockées localement dans ce navigateur. Exportez-les régulièrement pour les
          conserver ou les transférer sur un autre appareil.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={handleExport} className="flex-1">
            <Download className="h-4 w-4" />
            Exporter les données (JSON)
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()} className="flex-1">
            <Upload className="h-4 w-4" />
            Importer les données
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFile}
          />
        </div>

        {feedback && (
          <p
            className={`mt-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
              feedback.ok
                ? 'border-primary/30 bg-primary/10 text-primary'
                : 'border-red-500/30 bg-red-500/10 text-red-400'
            }`}
          >
            {feedback.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
            {feedback.msg}
          </p>
        )}
      </Card>

      {/* Export comptable (Pro) */}
      <CsvExport invoices={invoices} onSaveActivity={onSaveActivity} />

      {/* Licence */}
      <Card className="p-6">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-white">
          <ShieldCheck className="h-5 w-5 text-primary" />
          Licence
        </h2>
        <p className="mb-6 text-xs text-zinc-500">
          Votre licence détermine l'accès aux modules premium (contrats, CSV, frameworks).
        </p>
        <p className="rounded-xl bg-zinc-950/60 px-4 py-3 text-sm text-zinc-300">
          Statut actuel : <strong className="text-primary">Gratuit</strong> — modules premium verrouillés.
        </p>
        <p className="mt-3 text-xs text-zinc-600">
          Utilisez le bouton « Activer Sidq Pro » dans la barre latérale pour saisir votre clé.
        </p>
      </Card>

      {/* Danger */}
      <Card className="border-red-500/20 p-6">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-white">
          <Trash2 className="h-5 w-5 text-red-400" />
          Zone de danger
        </h2>
        <p className="mb-6 text-xs text-zinc-500">
          Cette action effacera définitivement tous vos clients, factures et historique d'activité de ce
          navigateur. Pensez à exporter vos données avant.
        </p>
        <Button variant="danger" onClick={() => setConfirmOpen(true)}>
          <Trash2 className="h-4 w-4" />
          Tout réinitialiser
        </Button>
      </Card>

      <Modal open={confirmOpen} title="Confirmer la réinitialisation" onClose={() => setConfirmOpen(false)}>
        <p className="mb-6 text-sm text-zinc-400">
          Toutes vos données (clients, factures, activité) seront définitivement supprimées. Cette action
          est irréversible.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmOpen(false)}>
            Annuler
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              onReset();
              setConfirmOpen(false);
            }}
          >
            Confirmer
          </Button>
        </div>
      </Modal>
    </div>
  );
}
