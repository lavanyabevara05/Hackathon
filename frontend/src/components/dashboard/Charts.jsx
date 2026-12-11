export function LanguageBarChart({ data = [], title = 'Language-wise Query Distribution' }) {
  const maxVal = Math.max(1, ...data.map((d) => d.count || 0));
  const barColors = {
    te: 'bg-deepteal-700',
    ta: 'bg-godavari-700',
    en: 'bg-indigo-600',
    hi: 'bg-orange-600',
  };

  return (
    <div className="card-clean p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-stone-900 sm:text-base">{title}</h3>
        <span className="text-xs font-medium text-stone-500">4 Languages</span>
      </div>
      <div className="space-y-3.5">
        {data.map((item) => {
          const pct = Math.round(((item.count || 0) / maxVal) * 100);
          return (
            <div key={item.code} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-800">
                  {item.name} <span className="text-stone-500">({item.native_name})</span>
                </span>
                <span className="font-bold text-stone-900">{item.count || 0}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-sandstone-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColors[item.code] || 'bg-deepteal-700'}`}
                  style={{ width: `${Math.max(item.count ? 6 : 0, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CategoryBreakdownChart({ data = [], title = 'Queries by Category' }) {
  const maxVal = Math.max(1, ...data.map((d) => d.count || 0));

  return (
    <div className="card-clean p-5">
      <h3 className="mb-4 text-sm font-bold text-stone-900 sm:text-base">{title}</h3>
      {data.length === 0 ? (
        <p className="text-xs text-stone-500">No query category data recorded yet.</p>
      ) : (
        <div className="space-y-3">
          {data.slice(0, 7).map((item) => {
            const pct = Math.round(((item.count || 0) / maxVal) * 100);
            return (
              <div key={item.category} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-stone-700">{item.category}</span>
                  <span className="font-bold text-godavari-800">{item.count}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-sandstone-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-godavari-700 to-deepteal-600"
                    style={{ width: `${Math.max(6, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
