import type { ReactNode, ButtonHTMLAttributes } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-zinc-800/80 bg-zinc-900/60 shadow-lg backdrop-blur-lg ${className}`}
    >
      {children}
    </div>
  );
}

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

const variants: Record<Variant, string> = {
  primary: 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-600/20',
  secondary: 'border border-zinc-700 bg-zinc-800/60 text-zinc-200 hover:bg-zinc-800',
  danger: 'bg-red-600 text-white hover:bg-red-500 shadow-lg shadow-red-600/20',
  ghost: 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

const inputClass =
  'w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-zinc-400">{label}</label>
      {children}
    </div>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputClass} ${props.className ?? ''}`} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`${inputClass} appearance-none [color-scheme:dark] [&>option]:bg-zinc-900 ${props.className ?? ''}`}
    />
  );
}

export function StatCard({
  label,
  value,
  sub,
  icon,
  accent = 'emerald',
}: {
  label: string;
  value: string;
  sub?: string;
  icon: ReactNode;
  accent?: 'emerald' | 'amber' | 'red' | 'white';
}) {
  const accents = {
    emerald: 'bg-emerald-500/15 text-emerald-400',
    amber: 'bg-amber-500/15 text-amber-400',
    red: 'bg-red-500/15 text-red-400',
    white: 'bg-zinc-700/40 text-zinc-300',
  };
  return (
    <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6 shadow-lg backdrop-blur-lg transition-all duration-300 hover:scale-[1.02] hover:border-emerald-500/30">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-medium text-zinc-400">{label}</span>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accents[accent]}`}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{value}</p>
      {sub && <p className="mt-2 text-xs text-zinc-500">{sub}</p>}
    </div>
  );
}
