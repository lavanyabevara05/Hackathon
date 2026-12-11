import { useEffect, useState } from 'react';
import { Save, CheckCircle2, Cpu, Database } from 'lucide-react';
import { fetchAdminSettings, updateAdminSettings } from '../../services/adminService';
import Loading from '../../components/common/Loading';

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [threshold, setThreshold] = useState(0.35);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    fetchAdminSettings()
      .then((res) => {
        setSettings(res);
        setThreshold(res.ai_confidence_threshold ?? 0.35);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      const updated = await updateAdminSettings({ ai_confidence_threshold: Number(threshold) });
      setSettings(updated);
      setNotice('AI safety threshold updated.');
    } catch {
      setNotice('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) return <Loading label="Loading system configuration..." />;

  const integ = settings.integrations || {};

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card-clean space-y-2 p-5">
          <div className="flex items-center gap-2 text-godavari-800">
            <Database className="h-5 w-5" />
            <h3 className="text-sm font-bold">Database Connection</h3>
          </div>
          <p className="text-xs text-stone-600">
            Active storage mode: <strong className="uppercase text-deepteal-800">{settings.database_mode}</strong>
          </p>
          <p className="text-[11px] text-stone-500">
            Uses MongoDB via Motor when `MONGODB_URI` is reachable; falls back to persistent local JSON store only if configured.
          </p>
        </div>

        <div className="card-clean space-y-2 p-5">
          <div className="flex items-center gap-2 text-saffron-700">
            <Cpu className="h-5 w-5" />
            <h3 className="text-sm font-bold">AI &amp; Voice Providers</h3>
          </div>
          <ul className="space-y-1 text-xs text-stone-600">
            <li>
              Hugging Face Inference Key:{' '}
              <strong className={integ.huggingface_configured ? 'text-emerald-700' : 'text-amber-700'}>
                {integ.huggingface_configured ? 'Configured' : 'Not Set (Browser/Fallback Active)'}
              </strong>
            </li>
            <li>Whisper Model: <strong>{integ.whisper_model}</strong></li>
            <li>Translation Model: <strong>{integ.translation_model}</strong></li>
            <li>
              IndicF5 GPU TTS Endpoint:{' '}
              <strong>{integ.indic_tts_endpoint_configured ? 'Configured' : 'Not Set'}</strong>
            </li>
          </ul>
        </div>
      </div>

      <form onSubmit={handleSave} className="card-surface space-y-4 p-6">
        <h3 className="text-base font-extrabold text-godavari-900">AI Safety &amp; Confidence Threshold</h3>
        <p className="text-xs text-stone-600">
          Minimum retrieval confidence required before the AI answers from verified knowledge base entries. Queries below this threshold are marked as needing human assistance instead of generating an unverified answer.
        </p>

        <div className="flex items-center gap-4">
          <input
            type="range"
            min="0.15"
            max="0.85"
            step="0.05"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            className="flex-1 accent-deepteal-700"
          />
          <span className="rounded-xl bg-deepteal-50 px-3 py-1.5 text-sm font-extrabold text-deepteal-800">
            {Number(threshold).toFixed(2)}
          </span>
        </div>

        {notice && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {notice}
          </p>
        )}

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-teal px-5 py-2 text-xs">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
