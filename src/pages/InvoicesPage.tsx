import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Printer, Send, CircleCheck, CircleAlert, CircleDollarSign } from 'lucide-react';
import { Card, Button, Field, Input, Select } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import type { Client, Invoice, InvoiceItem, InvoiceStatus } from '@/lib/types';
import { STATUS_LABELS } from '@/lib/types';
import { formatDate, formatEuro, invoiceTotals, uid } from '@/lib/format';

interface InvoicesPageProps {
  invoices: Invoice[];
  clients: Client[];
  onSaveInvoice: (invoice: Invoice) => void;
  onUpdateStatus: (id: string, status: InvoiceStatus) => void;
  onAddActivity: (message: string) => void;
  onPrint: (invoice: Invoice) => void;
  startClientId?: string;
  onConsumedStartClient?: () => void;
}

const statusStyles: Record<InvoiceStatus, string> = {
  paye: 'bg-emerald-500/15 text-emerald-400 ring-emerald-500/30',
  attente: 'bg-amber-500/15 text-amber-400 ring-amber-500/30',
  retard: 'bg-red-500/15 text-red-400 ring-red-500/30',
};

export function InvoicesPage({ invoices, clients, onSaveInvoice, onUpdateStatus, onAddActivity, onPrint, startClientId, onConsumedStartClient }: InvoicesPageProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Invoice | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (startClientId && clients.some((c) => c.id === startClientId)) {
      openNewInvoice(startClientId);
    }
    onConsumedStartClient?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startClientId]);

  const clientById = useMemo(() => {
    const map = new Map<string, Client>();
    clients.forEach((c) => map.set(c.id, c));
    return map;
  }, [clients]);

  function openNewInvoice(clientId?: string) {
    setEditing({
      id: uid(),
      number: `FA-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, '0')}`,
      clientId: clientId ?? clients[0]?.id ?? '',
      items: [{ id: uid(), description: '', quantity: 1, unitPrice: 0 }],
      vatRate: 20,
      status: 'attente',
      dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    });
    setOpen(true);
  }

  function saveInvoice() {
    if (!editing) return;
    const client = clientById.get(editing.clientId);
    onSaveInvoice(editing);
    onAddActivity(`Facture ${editing.number} créée pour ${client?.name ?? 'un client'}`);
    setOpen(false);
    setEditing(null);
  }

  async function handleRelance(inv: Invoice) {
    const client = clientById.get(inv.clientId);
    const { totalTTC } = invoiceTotals(inv.items, inv.vatRate);
    const text = `Bonjour ${client?.name ?? ''},\n\nJe me permets un petit rappel concernant la facture ${inv.number} d'un montant de ${formatEuro(totalTTC)}, en attente de règlement depuis le ${formatDate(inv.dueDate)}.\n\nSi vous avez déjà effectué le virement, ignorez ce message. Dans le cas contraire, je vous remercie de bien vouloir procéder au règlement dès que possible.\n\nJe reste à votre disposition pour toute question.\n\nBien cordialement,`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(inv.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // presse-papiers indisponible
    }
  }

  return (
    <div className="space-y-6 print:hidden">
      <div className="flex justify-end">
        <Button onClick={() => openNewInvoice()} disabled={clients.length === 0}>
          <Plus className="h-4 w-4" />
          Nouvelle facture
        </Button>
      </div>

      {clients.length === 0 && (
        <p className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm text-zinc-400">
          Ajoutez d'abord un client dans l'onglet « Clients » pour pouvoir créer une facture.
        </p>
      )}

      <Card>
        {invoices.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-zinc-600">Aucune facture pour le moment.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800/80 text-xs uppercase tracking-wider text-zinc-500">
                  <th className="px-6 py-4 font-medium">Facture</th>
                  <th className="px-6 py-4 font-medium">Client</th>
                  <th className="px-6 py-4 font-medium">Total TTC</th>
                  <th className="px-6 py-4 font-medium">Échéance</th>
                  <th className="px-6 py-4 font-medium">Statut</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {invoices.map((inv) => {
                  const { totalTTC } = invoiceTotals(inv.items, inv.vatRate);
                  const client = clientById.get(inv.clientId);
                  return (
                    <tr key={inv.id} className="transition-colors hover:bg-zinc-800/30">
                      <td className="px-6 py-4 font-mono text-xs text-zinc-300">{inv.number}</td>
                      <td className="px-6 py-4 text-zinc-200">{client?.name ?? '—'}</td>
                      <td className="px-6 py-4 font-semibold tabular-nums text-white">{formatEuro(totalTTC)}</td>
                      <td className="px-6 py-4 text-zinc-500">{formatDate(inv.dueDate)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${statusStyles[inv.status]}`}>
                          {inv.status === 'paye' && <CircleCheck className="h-3 w-3" />}
                          {inv.status === 'attente' && <CircleDollarSign className="h-3 w-3" />}
                          {inv.status === 'retard' && <CircleAlert className="h-3 w-3" />}
                          {STATUS_LABELS[inv.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-1.5">
                          <Select
                            value={inv.status}
                            onChange={(e) => onUpdateStatus(inv.id, e.target.value as InvoiceStatus)}
                            className="!w-auto !px-2 !py-1.5 text-xs"
                          >
                            {(Object.keys(STATUS_LABELS) as InvoiceStatus[]).map((s) => (
                              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                            ))}
                          </Select>
                          <button
                            onClick={() => onPrint(inv)}
                            className="rounded-lg border border-zinc-700 bg-zinc-800/60 p-2 text-zinc-300 transition-colors hover:bg-zinc-800"
                            title="Télécharger / Imprimer"
                          >
                            <Printer className="h-4 w-4" />
                          </button>
                          {inv.status !== 'paye' && (
                            <button
                              onClick={() => handleRelance(inv)}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 text-xs font-medium text-amber-400 transition-colors hover:bg-amber-500/20"
                              title="Copier un texte de relance"
                            >
                              <Send className="h-3.5 w-3.5" />
                              {copiedId === inv.id ? 'Copié !' : 'Relancer'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modale de création de facture */}
      <Modal open={open} title="Nouvelle facture" onClose={() => setOpen(false)} wide>
        {editing && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Numéro">
                <Input value={editing.number} onChange={(e) => setEditing({ ...editing, number: e.target.value })} />
              </Field>
              <Field label="Client">
                <Select value={editing.clientId} onChange={(e) => setEditing({ ...editing, clientId: e.target.value })}>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Date d'échéance">
                <Input type="date" value={editing.dueDate} onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })} />
              </Field>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-medium text-zinc-400">Articles</p>
                <button
                  onClick={() =>
                    setEditing({
                      ...editing,
                      items: [...editing.items, { id: uid(), description: '', quantity: 1, unitPrice: 0 }],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 transition-colors hover:text-emerald-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter une ligne
                </button>
              </div>
              <div className="space-y-2">
                {editing.items.map((item: InvoiceItem) => (
                  <div key={item.id} className="grid grid-cols-[1fr_70px_90px_36px] items-center gap-2">
                    <Input
                      value={item.description}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          items: editing.items.map((it) => (it.id === item.id ? { ...it, description: e.target.value } : it)),
                        })
                      }
                      placeholder="Description"
                    />
                    <Input
                      type="number"
                      min="0"
                      value={item.quantity || ''}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          items: editing.items.map((it) => (it.id === item.id ? { ...it, quantity: parseFloat(e.target.value) || 0 } : it)),
                        })
                      }
                      placeholder="Qté"
                    />
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice || ''}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          items: editing.items.map((it) => (it.id === item.id ? { ...it, unitPrice: parseFloat(e.target.value) || 0 } : it)),
                        })
                      }
                      placeholder="Prix"
                    />
                    <button
                      onClick={() => setEditing({ ...editing, items: editing.items.filter((it) => it.id !== item.id) })}
                      disabled={editing.items.length === 1}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                      aria-label="Supprimer la ligne"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="TVA (%)">
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={editing.vatRate}
                  onChange={(e) => setEditing({ ...editing, vatRate: parseFloat(e.target.value) || 0 })}
                />
              </Field>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Total HT</span>
                  <span className="tabular-nums">{formatEuro(invoiceTotals(editing.items, editing.vatRate).totalHT)}</span>
                </div>
                <div className="mt-1 flex justify-between text-zinc-400">
                  <span>TVA ({editing.vatRate}%)</span>
                  <span className="tabular-nums">{formatEuro(invoiceTotals(editing.items, editing.vatRate).vat)}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-zinc-800 pt-2 font-bold text-emerald-400">
                  <span>Total TTC</span>
                  <span className="tabular-nums">{formatEuro(invoiceTotals(editing.items, editing.vatRate).totalTTC)}</span>
                </div>
              </div>
            </div>

            <Button onClick={saveInvoice} className="w-full" disabled={!editing.clientId}>
              Enregistrer la facture
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}

/** Version imprimable d'une facture (visible uniquement à l'impression). */
export function InvoicePrintView({ invoice, clients }: { invoice: Invoice; clients: Client[] }) {
  const client = clients.find((c) => c.id === invoice.clientId);
  const { totalHT, vat, totalTTC } = invoiceTotals(invoice.items, invoice.vatRate);
  return (
    <div className="hidden print:block print:text-black">
      <h1 className="mb-1 text-2xl font-bold">Facture {invoice.number}</h1>
      <p className="mb-6 text-sm">Date d'échéance : {formatDate(invoice.dueDate)} — Statut : {STATUS_LABELS[invoice.status]}</p>
      <p className="mb-6 text-sm">Client : {client ? `${client.name}${client.company ? ` (${client.company})` : ''} — ${client.email}` : '—'}</p>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="border-b border-gray-300 py-2 text-left">Description</th>
            <th className="border-b border-gray-300 py-2 text-right">Qté</th>
            <th className="border-b border-gray-300 py-2 text-right">Prix unitaire</th>
            <th className="border-b border-gray-300 py-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((it) => (
            <tr key={it.id}>
              <td className="border-b border-gray-200 py-2">{it.description || '—'}</td>
              <td className="border-b border-gray-200 py-2 text-right">{it.quantity}</td>
              <td className="border-b border-gray-200 py-2 text-right">{formatEuro(it.unitPrice)}</td>
              <td className="border-b border-gray-200 py-2 text-right">{formatEuro(it.quantity * it.unitPrice)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-6 ml-auto w-64 text-sm">
        <div className="flex justify-between py-1"><span>Total HT</span><span>{formatEuro(totalHT)}</span></div>
        <div className="flex justify-between py-1"><span>TVA ({invoice.vatRate}%)</span><span>{formatEuro(vat)}</span></div>
        <div className="flex justify-between border-t border-gray-400 pt-2 text-base font-bold"><span>Total TTC</span><span>{formatEuro(totalTTC)}</span></div>
      </div>
    </div>
  );
}
