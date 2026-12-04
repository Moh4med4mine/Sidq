import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  Clock,
  ArrowDownCircle,
  Scale,
  Activity,
} from 'lucide-react';
import { Card, StatCard } from '@/components/ui/primitives';
import type { ActivityEntry, Client, Invoice } from '@/lib/types';
import { formatDate, formatEuro, invoiceTotals } from '@/lib/format';

interface DashboardProps {
  clients: Client[];
  invoices: Invoice[];
  activity: ActivityEntry[];
}

const DEMO_MONTHS = [
  { month: 'Juil', revenus: 3200, depenses: 1400 },
  { month: 'Août', revenus: 2100, depenses: 1100 },
  { month: 'Sept', revenus: 4100, depenses: 1800 },
  { month: 'Oct', revenus: 3800, depenses: 2100 },
  { month: 'Nov', revenus: 5200, depenses: 1900 },
  { month: 'Déc', revenus: 4600, depenses: 1600 },
];

export function Dashboard({ clients, invoices, activity }: DashboardProps) {
  const stats = useMemo(() => {
    const ca = invoices
      .filter((f) => f.status === 'paye')
      .reduce((sum, f) => sum + invoiceTotals(f.items, f.vatRate).totalTTC, 0);
    const enAttente = invoices
      .filter((f) => f.status !== 'paye')
      .reduce((sum, f) => sum + invoiceTotals(f.items, f.vatRate).totalTTC, 0);
    const depenses = DEMO_MONTHS.reduce((sum, m) => sum + m.depenses, 0);
    const soldeNet = ca - depenses;
    return {
      ca,
      enAttente,
      depenses,
      zakat: soldeNet > 0 ? soldeNet * 0.025 : 0,
    };
  }, [invoices]);

  const data = useMemo(() => {
    const current = DEMO_MONTHS[DEMO_MONTHS.length - 1];
    return [
      ...DEMO_MONTHS.slice(0, -1),
      { ...current, revenus: current.revenus + stats.ca },
    ];
  }, [stats.ca]);

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Chiffre d'affaires"
          value={formatEuro(stats.ca)}
          sub="Factures payées (TTC)"
          icon={<TrendingUp className="h-4 w-4" />}
          accent="emerald"
        />
        <StatCard
          label="En attente de paiement"
          value={formatEuro(stats.enAttente)}
          sub={`${invoices.filter((f) => f.status !== 'paye').length} facture(s) non payée(s)`}
          icon={<Clock className="h-4 w-4" />}
          accent="amber"
        />
        <StatCard
          label="Dépenses estimées"
          value={formatEuro(stats.depenses)}
          sub="6 derniers mois"
          icon={<ArrowDownCircle className="h-4 w-4" />}
          accent="red"
        />
        <StatCard
          label="Zakat (2.5%)"
          value={formatEuro(stats.zakat)}
          sub="Sur le solde net positif"
          icon={<Scale className="h-4 w-4" />}
          accent="white"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        {/* Graphique */}
        <Card className="p-6">
          <h2 className="mb-1 text-lg font-semibold text-white">Revenus vs Dépenses</h2>
          <p className="mb-6 text-xs text-zinc-500">Évolution sur les 6 derniers mois</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: -10 }}>
                <defs>
                  <linearGradient id="gRevenus" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gDepenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="month" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v: number) => `${v / 1000}k`} />
                <Tooltip
                  formatter={(value, name) => [formatEuro(Number(value)), String(name)]}
                  contentStyle={{
                    backgroundColor: '#18181b',
                    border: '1px solid #3f3f46',
                    borderRadius: '12px',
                    color: '#f4f4f5',
                  }}
                />
                <Legend wrapperStyle={{ color: '#a1a1aa', fontSize: 12 }} />
                <Area type="monotone" dataKey="revenus" name="Revenus" stroke="#10b981" strokeWidth={2} fill="url(#gRevenus)" />
                <Area type="monotone" dataKey="depenses" name="Dépenses" stroke="#ef4444" strokeWidth={2} fill="url(#gDepenses)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Flux d'activité */}
        <Card className="p-6">
          <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-white">
            <Activity className="h-5 w-5 text-emerald-400" />
            Activité récente
          </h2>
          <p className="mb-6 text-xs text-zinc-500">
            {clients.length} client(s) · {invoices.length} facture(s)
          </p>
          {activity.length === 0 ? (
            <p className="py-10 text-center text-sm text-zinc-600">
              Aucune activité pour l'instant. Créez un client ou une facture pour voir le flux.
            </p>
          ) : (
            <ul className="max-h-80 space-y-3 overflow-y-auto pr-1">
              {activity.slice(0, 12).map((a) => (
                <li key={a.id} className="flex items-start gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                  <div className="min-w-0">
                    <p className="text-sm text-zinc-200">{a.message}</p>
                    <p className="text-xs text-zinc-600">{formatDate(a.date)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
