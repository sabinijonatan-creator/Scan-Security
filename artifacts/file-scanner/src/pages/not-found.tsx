import { ShieldAlert } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#060913] text-slate-200 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6 bg-slate-900/50 p-10 rounded-3xl border border-slate-800">
        <ShieldAlert className="w-20 h-20 text-cyan-500 mx-auto opacity-50" />
        <h1 className="text-6xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
          404
        </h1>
        <p className="text-slate-400 font-mono text-sm">
          SECTOR DESCONOCIDO. RUTA NO ENCONTRADA.
        </p>
        <div className="pt-6">
          <Link 
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-lg font-medium transition-colors"
          >
            Volver a la Terminal Principal
          </Link>
        </div>
      </div>
    </div>
  );
}
