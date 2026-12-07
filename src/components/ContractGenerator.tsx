import { useState } from 'react';
import { FileText, Lock, Printer } from 'lucide-react';
import { Card, Button, Field, Input } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useApp } from '@/lib/appContext';
import { formatEuro, formatDate } from '@/lib/format';

interface ContractGeneratorProps {
  onSaveActivity: (message: string) => void;
}

export function ContractGenerator({ onSaveActivity }: ContractGeneratorProps) {
  const { isPro, openProModal } = useApp();
  const [open, setOpen] = useState(false);
  const [client, setClient] = useState('');
  const [service, setService] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('');

  function handleOpen() {
    if (!isPro) {
      openProModal();
      return;
    }
    setOpen(true);
  }

  function handlePrint() {
    if (!client.trim() || !service.trim() || !price.trim() || !duration.trim()) return;
    onSaveActivity(`Contrat généré pour ${client.trim()}`);
    setTimeout(() => window.print(), 100);
  }

  const filled = client.trim() && service.trim() && price.trim() && duration.trim();

  return (
    <Card className="p-6 transition-colors hover:border-primary/30 print:hidden">
      <div className="mb-1 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <FileText className="h-4 w-4" />
        </div>
        <h2 className="text-lg font-semibold text-white">Générateur de contrats</h2>
        {!isPro && <Lock className="h-4 w-4 text-amber-400" />}
      </div>
      <p className="mb-6 text-xs text-zinc-500">
        Générez un contrat de prestation imprimable en PDF (client, prestation, prix, durée).
      </p>
      <Button onClick={handleOpen} className="w-full">
        <FileText className="h-4 w-4" />
        {isPro ? 'Créer un contrat' : 'Module Pro — Déverrouiller'}
      </Button>

      <Modal open={open} title="Nouveau contrat de prestation" onClose={() => setOpen(false)} wide>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nom du client *">
              <Input value={client} onChange={(e) => setClient(e.target.value)} placeholder="Ex : Amine Benali" />
            </Field>
            <Field label="Durée de la prestation *">
              <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Ex : 3 mois, 10 jours..." />
            </Field>
          </div>
          <Field label="Prestation *">
            <Input value={service} onChange={(e) => setService(e.target.value)} placeholder="Ex : Refonte du site vitrine" />
          </Field>
          <Field label="Prix total (€ HT) *">
            <Input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
          </Field>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button className="flex-1" onClick={handlePrint} disabled={!filled}>
              <Printer className="h-4 w-4" />
              Imprimer / PDF
            </Button>
          </div>
          <p className="text-xs text-zinc-600">
            Modèle indicatif : faites valider vos contrats par un conseil juridique adapté à votre situation.
          </p>
        </div>
      </Modal>

      {/* Rendu imprimable du contrat */}
      {filled && (
        <div className="hidden print:block print:text-black">
          <h1 className="mb-1 text-2xl font-bold">Contrat de prestation de services</h1>
          <p className="mb-8 text-sm">Fait le {formatDate(new Date().toISOString())}</p>
          <p className="mb-4 text-sm">
            <strong>Le Prestataire :</strong> [Votre nom / société]{'\n'}
          </p>
          <p className="mb-4 text-sm">
            <strong>Le Client :</strong> {client}
          </p>
          <p className="mb-4 text-sm">
            <strong>Objet de la mission :</strong> {service}
          </p>
          <p className="mb-4 text-sm">
            <strong>Durée :</strong> {duration}
          </p>
          <p className="mb-4 text-sm">
            <strong>Rémunération totale :</strong> {formatEuro(parseFloat(price) || 0)} HT
          </p>
          <p className="mt-8 text-xs leading-relaxed">
            Le présent contrat est régi par les conditions générales conclues entre les parties. Toute
            prestation entamée vaut acceptation du périmètre et du calendrier définis ci-dessus. Un
            acompte peut être demandé avant le démarrage de la mission.
          </p>
          <div className="mt-16 flex justify-between text-xs">
            <div>
              <p className="font-semibold">Signature du Prestataire</p>
              <p className="mt-10 border-t border-gray-400 w-48" />
            </div>
            <div>
              <p className="font-semibold">Signature du Client</p>
              <p className="mt-10 border-t border-gray-400 w-48" />
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
