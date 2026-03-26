import { useState } from "react";
import { Globe, Search, ShieldAlert } from "lucide-react";

interface UrlZoneProps {
  onScan: (url: string) => void;
}

function isValidUrl(str: string): boolean {
  try {
    const url = new URL(str);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function UrlZone({ onScan }: UrlZoneProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError("Por favor, introduce una URL.");
      return;
    }
    const normalized = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
    if (!isValidUrl(normalized)) {
      setError("La URL no es válida. Asegúrate de incluir http:// o https://");
      return;
    }
    setError(null);
    onScan(normalized);
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start gap-3 text-red-400 animate-in fade-in slide-in-from-top-2">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="bg-slate-900/40 border border-slate-700 rounded-2xl p-8 md:p-12 flex flex-col gap-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="p-4 rounded-full bg-slate-800 text-slate-400">
            <Globe className="w-10 h-10" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-semibold text-slate-200">Analiza una URL</h3>
            <p className="text-sm text-slate-400">
              Introduce una dirección web para detectar phishing, malware o contenido peligroso
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 focus-within:border-cyan-500/60 focus-within:shadow-[0_0_0_1px_rgba(0,255,255,0.15)] transition-all">
            <Globe className="w-4 h-4 text-slate-500 shrink-0" />
            <input
              type="text"
              value={url}
              onChange={(e) => { setUrl(e.target.value); setError(null); }}
              placeholder="https://ejemplo.com"
              className="flex-1 bg-transparent text-slate-200 text-sm placeholder-slate-600 outline-none font-mono"
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 w-full py-3 px-6 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/30 rounded-xl font-medium text-sm transition-all duration-200 hover:shadow-[0_0_16px_rgba(0,255,255,0.1)]"
          >
            <Search className="w-4 h-4" />
            Escanear URL
          </button>
        </form>

        <p className="text-xs text-slate-600 text-center font-mono">
          El análisis puede tardar unos segundos mientras se procesa el contenido
        </p>
      </div>
    </div>
  );
}
