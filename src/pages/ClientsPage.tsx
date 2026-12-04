import { useState } from 'react';
import { Plus, Mail, Building2, ReceiptText } from 'lucide-react';
import { Card, Button, Field, Input } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import type { Client } from '@/lib/types';
import { formatDate, uid } from '@/lib/format';

interface ClientsPageProps {
  clients: Client[];
  onAddClient: (client: Client) => void;
  onCreateInvoice: (clientId: string) => void;
}

export function ClientsPage({ clients, onAddClient, onCreateInvoice }: ClientsPageProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');

  function handleAdd() {
    if (!name.trim() || !email.trim()) {
      setError('Le nom et l’email sont obligatoires.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Veuillez saisir un email valide.');
      return;
    }
    onAddClient({
      id: uid(),
      name: name.trim(),
      email: email.trim(),
      company: company.trim(),
      createdAt: new Date().toISOString(),
    });
    setName('');
    setEmail('');
    setCompany('');
    setError('');
    setOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end print:hidden">
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Nouveau Client
        </Button>
      </div>

      <Card>
        {clients.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/60">
              <Building2 className="h-6 w-6 text-zinc-600" />
            </div>
            <p className="text-sm font-medium text-zinc-400">Aucun client</p>
            <p className="max-w-xs text-xs text-zinc-600">
              Ajoutez votre premier client pour commencer à facturer.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800/80 text-xs uppercase tracking-wider text-zinc-500">
                  <th className="px-6 py-4 font-medium">Nom</th>
                  <th className="px-6 py-4 font-medium">Email</th>
                  <th className="px-6 py-4 font-medium">Entreprise</th>
                  <th className="px-6 py-4 font-medium">Ajouté le</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {clients.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-zinc-800/30">
                    <td className="px-6 py-4 font-medium text-zinc-100">{c.name}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-zinc-400">
                        <Mail className="h-3.5 w-3.5" />
                        {c.email}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-400">{c.company || '—'}</td>
                    <td className="px-6 py-4 text-zinc-500">{formatDate(c.createdAt)}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => onCreateInvoice(c.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400 transition-all hover:bg-emerald-500/20"
                      >
                        <ReceiptText className="h-3.5 w-3.5" />
                        Créer une facture
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={open} title="Nouveau client" onClose={() => setOpen(false)}>
        <div className="space-y-4">
          <Field label="Nom complet *">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex : Amine Benali" />
          </Field>
          <Field label="Email *">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="amine@entreprise.fr" />
          </Field>
          <Field label="Entreprise">
            <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Ex : Studio Novel" />
          </Field>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <Button onClick={handleAdd} className="w-full">
            Ajouter le client
          </Button>
        </div>
      </Modal>
    </div>
  );
}
