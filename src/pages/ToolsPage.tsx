import { useMemo, useState } from 'react';
import { Briefcase, Scale, Droplets, Info } from 'lucide-react';
import { Card, Field, Input } from '@/components/ui/primitives';
import { formatEuro } from '@/lib/format';
import { NISAB_GRAMS_GOLD, ZAKAT_RATE } from '@/lib/types';

function Result({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      className={`flex items-center justify-between rounded-xl px-4 py-3 ${
        highlight ? 'bg-emerald-500/10 ring-1 ring-emerald-500/30' : 'bg-zinc-950/60'
      }`}
    >
      <span className={`text-sm ${highlight ? 'font-medium text-emerald-300' : 'text-zinc-400'}`}>{label}</span>
      <span className={`text-sm font-bold tabular-nums ${highlight ? 'text-emerald-400' : 'text-zinc-100'}`}>{value}</span>
    </div>
  );
}

function CalculatorShell({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-6 transition-colors hover:border-emerald-500/30">
      <div className="mb-1 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
          {icon}
        </div>
        <h2 className="text-lg font-semibold text-white">{title}</h2>
      </div>
      <p className="mb-6 text-xs text-zinc-500">{description}</p>
      <div className="space-y-6">
        <div className="space-y-3">{children}</div>
      </div>
    </Card>
  );
}

export function ToolsPage() {
  // TJM
  const [netIncome, setNetIncome] = useState('3500');
  const [charges, setCharges] = useState('650');
  const [days, setDays] = useState('18');

  const tjm = useMemo(() => {
    const net = parseFloat(netIncome) || 0;
    const ch = parseFloat(charges) || 0;
    const d = parseFloat(days) || 0;
    if (d <= 0) return 0;
    // Approximation : coût employeur/charges sociales ~ 80% du net facturé
    const brutCible = (net + ch) / (1 - 0.22);
    return Math.ceil(brutCible / d / 5) * 5;
  }, [netIncome, charges, days]);

  // Zakat
  const [epargne, setEpargne] = useState('10000');
  const [or_, setOr_] = useState('1500');
  const [argent, setArgent] = useState('800');
  const [actions, setActions] = useState('4000');
  const [dettes, setDettes] = useState('2000');
  const [goldPrice, setGoldPrice] = useState('75');

  const zakat = useMemo(() => {
    const base =
      (parseFloat(epargne) || 0) + (parseFloat(or_) || 0) + (parseFloat(argent) || 0) + (parseFloat(actions) || 0) - (parseFloat(dettes) || 0);
    const nisab = (parseFloat(goldPrice) || 0) * NISAB_GRAMS_GOLD;
    const due = base >= nisab && base > 0 ? base * ZAKAT_RATE : 0;
    return { base, nisab, due };
  }, [epargne, or_, argent, actions, dettes, goldPrice]);

  // Purification Riba
  const [riba, setRiba] = useState('120');

  const ribaAmount = parseFloat(riba) || 0;

  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <CalculatorShell
        icon={<Briefcase className="h-4 w-4" />}
        title="Calculateur de TJM"
        description="Trouvez votre taux journalier minimum pour atteindre le revenu net visé."
      >
        <Field label="Revenu net souhaité (€/mois)">
          <Input type="number" min="0" value={netIncome} onChange={(e) => setNetIncome(e.target.value)} />
        </Field>
        <Field label="Charges mensuelles (€)">
          <Input type="number" min="0" value={charges} onChange={(e) => setCharges(e.target.value)} />
        </Field>
        <Field label="Jours travaillés par mois">
          <Input type="number" min="1" max="31" value={days} onChange={(e) => setDays(e.target.value)} />
        </Field>
        <Result label="TJM recommandé (HT)" value={`${formatEuro(tjm)} / jour`} highlight />
        <p className="flex items-start gap-1.5 text-xs text-zinc-600">
          <Info className="mt-0.5 h-3 w-3 shrink-0" />
          Estimation indicative incluant charges sociales et fiscales (~22%). Ajustez selon votre statut.
        </p>
      </CalculatorShell>

      <CalculatorShell
        icon={<Scale className="h-4 w-4" />}
        title="Calculateur de Zakat"
        description="Base imposable, Nisab (85g d'or) et Zakat due à 2.5%."
      >
        <Field label="Épargne (€)">
          <Input type="number" min="0" value={epargne} onChange={(e) => setEpargne(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Or (€)">
            <Input type="number" min="0" value={or_} onChange={(e) => setOr_(e.target.value)} />
          </Field>
          <Field label="Argent (€)">
            <Input type="number" min="0" value={argent} onChange={(e) => setArgent(e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Actions (€)">
            <Input type="number" min="0" value={actions} onChange={(e) => setActions(e.target.value)} />
          </Field>
          <Field label="Dettes à déduire (€)">
            <Input type="number" min="0" value={dettes} onChange={(e) => setDettes(e.target.value)} />
          </Field>
        </div>
        <Field label="Prix du gramme d'or (€)">
          <Input type="number" min="0" step="0.01" value={goldPrice} onChange={(e) => setGoldPrice(e.target.value)} />
        </Field>
        <Result label="Base imposable" value={formatEuro(zakat.base)} />
        <Result label={`Nisab (${NISAB_GRAMS_GOLD}g d'or)`} value={formatEuro(zakat.nisab)} />
        <Result
          label={zakat.base >= zakat.nisab ? 'Zakat due (2.5%)' : 'Zakat due (sous le Nisab)'}
          value={formatEuro(zakat.due)}
          highlight={zakat.due > 0}
        />
      </CalculatorShell>

      <CalculatorShell
        icon={<Droplets className="h-4 w-4" />}
        title="Purification (Riba)"
        description="Déterminez le montant des intérêts perçus à donner en aumône, sans en tirer de bénéfice."
      >
        <Field label="Montant des intérêts perçus (€)">
          <Input type="number" min="0" step="0.01" value={riba} onChange={(e) => setRiba(e.target.value)} />
        </Field>
        <Result label="Montant à donner en aumône" value={formatEuro(ribaAmount)} highlight />
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <p className="text-xs leading-relaxed text-amber-300/80">
            Les intérêts (Riba) ne vous appartiennent pas : ils doivent être intégralement distribués à des œuvres
            caritatives, sans en tirer aucun avantage. Ce montant n'est pas déductible de votre Zakat.
          </p>
        </div>
      </CalculatorShell>
    </div>
  );
}
