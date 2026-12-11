export default function StatCard({ title, value, subtitle, icon: Icon, tone = 'teal' }) {
  const tones = {
    teal: 'bg-deepteal-50 text-deepteal-700 border-deepteal-200',
    blue: 'bg-godavari-50 text-godavari-700 border-godavari-100',
    saffron: 'bg-saffron-50 text-saffron-700 border-saffron-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <div className="card-clean flex items-start justify-between gap-4 p-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{title}</p>
        <p className="mt-2 text-2xl font-extrabold text-stone-900 sm:text-3xl">{value ?? 0}</p>
        {subtitle && <p className="mt-1 text-xs text-stone-500">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${tones[tone] || tones.teal}`}>
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );
}
