export default function Loading({ label = 'Loading Pushkaralu Sahayak...' }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 p-6">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-deepteal-200 border-t-deepteal-700" />
      <p className="text-sm font-medium text-stone-600">{label}</p>
    </div>
  );
}
