import { useState, useEffect } from 'react';
import { Eye, EyeOff, Activity, CheckCircle2, XCircle, RefreshCw, Check } from 'lucide-react';
import { getModels, testConnection, type ModelItem } from '../../api/matrixServer';
import { useSettingsStore } from '../../store/useSettingsStore';

export const AISettingsPanel: React.FC = () => {
  const {
    modelId,
    setModelId,
    temperature,
    setTemperature,
    systemPrompt,
    setSystemPrompt,
    syncLMStudioStatus,
  } = useSettingsStore();

  const [baseUrl, setBaseUrl] = useState(localStorage.getItem('matrix_lmStudioUrl') || 'http://localhost:1234');
  const [apiKey, setApiKey] = useState(localStorage.getItem('matrix_apiKey') || 'lm-studio');
  const [showApiKey, setShowApiKey] = useState(false);
  const [availableModels, setAvailableModels] = useState<ModelItem[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; latency: number; error?: string } | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const loadModelList = async () => {
    setLoadingModels(true);
    try {
      const list = await getModels();
      setAvailableModels(list);
      if (list.length > 0 && !modelId) {
        setModelId(list[0].id);
      }
    } catch {
      // Ignored if offline
    } finally {
      setLoadingModels(false);
    }
  };

  useEffect(() => {
    loadModelList();
  }, []);

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testConnection(baseUrl, apiKey);
      setTestResult(res);
      if (res.ok) {
        await loadModelList();
        await syncLMStudioStatus();
      }
    } catch (err: any) {
      setTestResult({ ok: false, latency: 0, error: err.message });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
          Local LM Studio Configuration
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Matrix communicates securely with your local LLM engine via the dedicated Matrix Server layer.
        </p>
      </div>

      {/* Server Base URL */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>
          LM Studio Endpoint
        </label>
        <input
          type="text"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder="http://localhost:1234"
          style={{
            background: 'var(--bg-surface-3)',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-sm)',
            padding: '9px 12px',
            color: 'var(--text-primary)',
            fontSize: '0.88rem',
            outline: 'none',
          }}
        />
        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>
          Default local port for LM Studio is :1234
        </span>
      </div>

      {/* API Key */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>
          API Key
        </label>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            type={showApiKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="lm-studio"
            style={{
              width: '100%',
              background: 'var(--bg-surface-3)',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '9px 36px 9px 12px',
              color: 'var(--text-primary)',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          />
          <button
            type="button"
            onClick={() => setShowApiKey(!showApiKey)}
            className="matrix-btn matrix-btn-ghost"
            style={{ position: 'absolute', right: '8px', padding: '4px', color: 'var(--text-tertiary)' }}
          >
            {showApiKey ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
      </div>

      {/* Test Connection Button & Result */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={handleTestConnection}
          disabled={testing}
          className="matrix-btn matrix-btn-primary btn-tactile"
          style={{ padding: '8px 16px', fontSize: '0.84rem', gap: '6px' }}
        >
          <Activity size={14} />
          <span>{testing ? 'Testing ping...' : 'Test Connection'}</span>
        </button>

        {testResult && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-sm)',
              background: testResult.ok ? 'rgba(74, 222, 128, 0.12)' : 'rgba(239, 68, 68, 0.12)',
              border: `1px solid ${testResult.ok ? 'rgba(74, 222, 128, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
              fontSize: '0.8rem',
              color: testResult.ok ? '#4ADE80' : '#EF4444',
            }}
          >
            {testResult.ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
            <span>
              {testResult.ok ? `Status: 200 OK · ${testResult.latency}ms latency` : `Failed: ${testResult.error || 'Offline'}`}
            </span>
          </div>
        )}
      </div>

      {/* Model Selection */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>
            Active AI Model
          </label>
          <button
            onClick={loadModelList}
            className="matrix-btn matrix-btn-ghost btn-tactile"
            style={{ fontSize: '0.72rem', padding: '2px 6px', color: 'var(--glow-highlight)', gap: '4px' }}
          >
            <RefreshCw size={11} className={loadingModels ? 'animate-spin' : ''} />
            <span>Discover models</span>
          </button>
        </div>

        {availableModels.length > 0 ? (
          <select
            value={modelId}
            onChange={(e) => setModelId(e.target.value)}
            style={{
              background: 'var(--bg-surface-3)',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '9px 12px',
              color: 'var(--text-primary)',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          >
            {availableModels.map((m: ModelItem) => (
              <option key={m.id} value={m.id} style={{ background: '#110E0B', color: '#F5EDE4' }}>
                {m.id}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            value={modelId}
            onChange={(e) => setModelId(e.target.value)}
            placeholder="e.g. meta-llama-3.1-8b-instruct"
            style={{
              background: 'var(--bg-surface-3)',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '9px 12px',
              color: 'var(--text-primary)',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          />
        )}
      </div>

      {/* Temperature Slider */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
          <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>Temperature</span>
          <span style={{ color: 'var(--glow-highlight)', fontFamily: 'var(--font-mono)' }}>{temperature.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min="0.0"
          max="2.0"
          step="0.05"
          value={temperature}
          onChange={(e) => setTemperature(parseFloat(e.target.value))}
          style={{
            accentColor: 'var(--glow-secondary)',
            cursor: 'pointer',
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
          <span>0.0 Precise & Deterministic</span>
          <span>1.0 Balanced</span>
          <span>2.0 Creative</span>
        </div>
      </div>

      {/* System Prompt */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>
          Global Persona / System Instructions
        </label>
        <textarea
          rows={3}
          value={systemPrompt}
          onChange={(e) => setSystemPrompt(e.target.value)}
          placeholder="Override default instructions for all chats..."
          style={{
            background: 'var(--bg-surface-3)',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-sm)',
            padding: '9px 12px',
            color: 'var(--text-primary)',
            fontSize: '0.84rem',
            lineHeight: 1.4,
            outline: 'none',
            resize: 'vertical',
          }}
        />
        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>
          Acts as the core persona and system instruction across all conversation sessions.
        </span>
      </div>

      {/* Save Button & Confirmation Toast */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
        {savedToast ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              color: '#4ADE80',
              fontSize: '0.8rem',
              fontWeight: 500,
              animation: 'fadeUp 0.2s ease',
            }}
          >
            <Check size={14} />
            <span>Persona & AI configuration saved!</span>
          </div>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={() => {
            setSystemPrompt(systemPrompt);
            setTemperature(temperature);
            setModelId(modelId);
            localStorage.setItem('matrix_lmStudioUrl', baseUrl);
            localStorage.setItem('matrix_apiKey', apiKey);
            setSavedToast(true);
            syncLMStudioStatus();
            setTimeout(() => setSavedToast(false), 2500);
          }}
          className="matrix-btn matrix-btn-primary btn-tactile"
          style={{
            padding: '10px 22px',
            borderRadius: 'var(--radius-md)',
            fontWeight: 500,
            fontSize: '0.88rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Check size={16} />
          <span>Save Persona & Settings</span>
        </button>
      </div>
    </div>
  );
};
