import { FileSpreadsheet, Lock, Download } from 'lucide-react';
import { Card, Button } from '@/components/ui/primitives';
import { useApp } from '@/lib/appContext';
import { downloadJson } from '@/lib/format';
import type { Invoice, InvoiceItem } from '@/lib/types';
import { invoiceTotals } from '@/lib/format';

interface CsvExportProps {
  invoices: Invoice[];
  onSaveActivity: (message: string) => void;
}

function csvEscape(value: string | number): string {
  const s = String(value);
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function CsvExport({ invoices, onSaveActivity }: CsvExportProps) {
  const { isPro, openProModal, markExported } = useApp();

  function handleExport() {
    if (!isPro) {
      openProModal();
      return;
    }
    const header = ['Facture', 'Description', 'Quantite', 'Prix unitaire HT', 'Total ligne HT', 'TVA %', 'Total TTC', 'Statut'];
    const rows: string[] = [header.join(';')];
    invoices.forEach((inv) => {
      inv.items.forEach((it: InvoiceItem) => {
        const { totalTTC } = invoiceTotals(inv.items, inv.vatRate);
        rows.push(
          [
            csvEscape(inv.number),
            csvEscape(it.description),
            it.quantity,
            it.unitPrice.toFixed(2).replace('.', ','),
            (it.quantity * it.unitPrice).toFixed(2).replace('.', ','),
            inv.vatRate,
            totalTTC.toFixed(2).replace('.', ','),
            inv.status,
          ].join(';')
        );
      });
    });
    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sidq-comptabilite-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    // Export volontaire : l'alerte anti-perte se désactive aussi pour l'export JSON
    markExported();
    onSaveActivity('Export comptable CSV téléchargé');
    void downloadJson; // conservé pour homogénéité avec l'export JSON des paramètres
  }

  return (
    <Card className="p-6 transition-colors hover:border-primary/30">
      <div className="mb-1 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <FileSpreadsheet className="h-4 w-4" />
        </div>
        <h2 className="text-lg font-semibold text-white">Export comptable (CSV)</h2>
        {!isPro && <Lock className="h-4 w-4 text-amber-400" />}
      </div>
      <p className="mb-6 text-xs text-zinc-500">
        Téléchargez l'historique de vos factures en CSV (compatible Excel, pour votre comptable).
      </p>
      <Button onClick={handleExport} className="w-full">
        {isPro ? (
          <>
            <Download className="h-4 w-4" />
            Télécharger le CSV
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" />
            Module Pro — Déverrouiller
          </>
        )}
      </Button>
    </Card>
  );
}
