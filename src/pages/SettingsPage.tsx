import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, Moon, Sun, Trash2, Upload } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { speak } from '../services/speech';
import { normalizeProgress } from '../lib/progress';

export default function SettingsPage() {
  const { progress, setSettings, resetAll, importProgress } = useProgress();
  const s = progress.settings;
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'english-zero-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = async (file: File) => {
    try {
      const data = normalizeProgress(JSON.parse(await file.text()));
      if (!data) throw new Error('formato');
      importProgress(data);
      setMsg('Backup importado! Seu progresso foi restaurado.');
    } catch {
      setMsg('Esse arquivo não parece um backup do english-zero.');
    }
  };

  const row = 'card flex flex-wrap items-center justify-between gap-4 p-5';

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-ink-500 hover:text-grape-600"><ArrowLeft size={16} /> Trilha</Link>
      <h1 className="mt-3 font-display text-4xl font-black">Configurações</h1>
      <p className="mt-2 text-ink-500 dark:text-ink-300">Tudo fica salvo neste navegador (localStorage). Faça backup de vez em quando.</p>

      <div className="mt-8 space-y-4">
        <div className={row}>
          <div><p className="font-bold">Tema</p><p className="text-sm text-ink-500">Claro ou escuro.</p></div>
          <button type="button" className="btn-soft" onClick={() => setSettings({ theme: s.theme === 'dark' ? 'light' : 'dark' })}>
            {s.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />} {s.theme === 'dark' ? 'Claro' : 'Escuro'}
          </button>
        </div>

        <div className={row}>
          <div><p className="font-bold">Voz do áudio</p><p className="text-sm text-ink-500">Inglês americano (Estados Unidos), padrão de todo o curso.</p></div>
          <button type="button" className="btn-soft"
            onClick={() => { setSettings({ voice: 'en-US' }); speak('Hello! This is my voice.', { voice: 'en-US', rate: s.rate }); }}>
            🇺🇸 Americano · ouvir
          </button>
        </div>

        <div className={row}>
          <div><p className="font-bold">Velocidade do áudio</p><p className="text-sm text-ink-500">{s.rate.toFixed(2)}×</p></div>
          <input type="range" min={0.6} max={1.2} step={0.05} value={s.rate}
            onChange={(e) => setSettings({ rate: Number(e.target.value) })} className="w-52 shrink-0" aria-label="Velocidade do áudio" />
        </div>

        <div className={row}>
          <div><p className="font-bold">Traduções visíveis por padrão</p><p className="text-sm text-ink-500">Desligado = tradução oculta, clique para revelar (recomendado).</p></div>
          <button type="button" className="btn-soft" onClick={() => setSettings({ showTranslation: !s.showTranslation })}>
            {s.showTranslation ? 'Ligado' : 'Desligado'}
          </button>
        </div>

        <div className={row}>
          <div><p className="font-bold">Meta diária de XP</p></div>
          <div className="flex gap-2">
            {[30, 50, 80, 120].map((n) => (
              <button key={n} type="button" onClick={() => setSettings({ dailyGoalXp: n })}
                className={`chip px-4 py-2 text-sm ${s.dailyGoalXp === n ? 'bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900' : 'bg-ink-100 dark:bg-ink-800'}`}>{n}</button>
            ))}
          </div>
        </div>

        <div className={row}>
          <div><p className="font-bold">Cartões novos por dia</p><p className="text-sm text-ink-500">Teto do SRS para não virar avalanche.</p></div>
          <div className="flex gap-2">
            {[10, 20, 30, 50].map((n) => (
              <button key={n} type="button" onClick={() => setSettings({ newCardsPerDay: n })}
                className={`chip px-4 py-2 text-sm ${s.newCardsPerDay === n ? 'bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900' : 'bg-ink-100 dark:bg-ink-800'}`}>{n}</button>
            ))}
          </div>
        </div>

        <div className={row}>
          <div><p className="font-bold">Desbloquear tudo</p><p className="text-sm text-ink-500">Para quem já sabe um pouco e quer pular. O caminho recomendado é o sequencial.</p></div>
          <button type="button" className="btn-soft" onClick={() => setSettings({ unlockAll: !s.unlockAll })}>
            {s.unlockAll ? 'Ligado' : 'Desligado'}
          </button>
        </div>

        <div className={row}>
          <div><p className="font-bold">Backup do progresso</p><p className="text-sm text-ink-500">Exporte e importe um arquivo JSON.</p></div>
          <div className="flex gap-2">
            <button type="button" className="btn-soft" onClick={exportBackup}><Download size={16} /> Exportar</button>
            <button type="button" className="btn-soft" onClick={() => fileRef.current?.click()}><Upload size={16} /> Importar</button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden"
              onChange={(e) => e.target.files?.[0] && importBackup(e.target.files[0])} />
          </div>
        </div>

        <div className={row}>
          <div><p className="font-bold text-coral-600">Zerar progresso</p><p className="text-sm text-ink-500">Apaga XP, lições e flashcards deste navegador.</p></div>
          <button type="button" className="btn bg-coral-500 text-white hover:bg-coral-600"
            onClick={() => { if (window.confirm('Tem certeza? Isso apaga todo o progresso.')) { resetAll(); setMsg('Progresso zerado. Fresh start!'); } }}>
            <Trash2 size={16} /> Zerar
          </button>
        </div>

        <div className={row}>
          <div><p className="font-bold">Diagnóstico inicial</p><p className="text-sm text-ink-500">Teste curto para sugerir onde começar (não apaga seu progresso).</p></div>
          <Link to="/diagnostico" className="btn-soft">Fazer diagnóstico</Link>
        </div>

        {msg && <p className="rounded-2xl border border-grape-300 bg-grape-100 p-4 font-semibold text-ink-800 dark:border-grape-700 dark:bg-grape-700/20 dark:text-ink-100">{msg}</p>}
      </div>
    </div>
  );
}
