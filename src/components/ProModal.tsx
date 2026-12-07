import { useState } from 'react';
import { Crown, Lock, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button, Input } from '@/components/ui/primitives';
import { verifyLicenseKey, PRO_CHECKOUT_URL } from '@/lib/license';

interface ProModalProps {
  open: boolean;
  isPro: boolean;
  onClose: () => void;
  onActivated: () => void;
}

export function ProModal({ open, isPro, onClose, onActivated }: ProModalProps) {
  const [key, setKey] = useState('');
  const [state, setState] = useState<'idle' | 'checking' | 'invalid'>('idle');

  async function handleActivate() {
    if (!key.trim()) return;
    setState('checking');
    const valid = await verifyLicenseKey(key);
    if (valid) {
      onActivated();
      setKey('');
      setState('idle');
      onClose();
    } else {
      setState('invalid');
    }
  }

  return (
    <Modal open={open} title="Sidq Pro" onClose={onClose}>
      {isPro ? (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
          <p className="text-sm text-zinc-300">
            Votre licence Pro est active. Tous les modules premium sont déverrouillés.
          </p>
          <Button variant="secondary" className="w-full" onClick={onClose}>
            Fermer
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <Crown className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="text-xs leading-relaxed text-zinc-300">
              Débloquez le générateur de contrats, l'export comptable CSV et les 40 frameworks de
              communication avec une licence à vie.
            </p>
          </div>

          <Input
            value={key}
            onChange={(e) => {
              setKey(e.target.value);
              setState('idle');
            }}
            placeholder="Ex : SIDQ-PRO-XXXX"
            onKeyDown={(e) => e.key === 'Enter' && handleActivate()}
          />

          {state === 'invalid' && (
            <p className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Clé invalide. Vérifiez votre saisie ou achetez une licence.
            </p>
          )}

          <Button onClick={handleActivate} disabled={!key.trim() || state === 'checking'} className="w-full">
            {state === 'checking' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Vérification...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Activer Sidq Pro
              </>
            )}
          </Button>

          <a
            href={PRO_CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/60 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition-colors hover:bg-zinc-800"
          >
            <Crown className="h-4 w-4 text-amber-400" />
            Acheter l'accès Pro (9,99 €)
          </a>
        </div>
      )}
    </Modal>
  );
}
