import { useState, useRef } from "react";
import { UploadCloud, FileWarning, ShieldAlert } from "lucide-react";
import { formatBytes } from "@/lib/file-utils";

interface UploadZoneProps {
  onUpload: (file: File) => void;
}

const MAX_FILE_SIZE = 2000 * 1024 * 1024; // 2000MB

export function UploadZone({ onUpload }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file?: File) => {
    if (!file) return;
    
    if (file.size > MAX_FILE_SIZE) {
      setError(`El archivo "${file.name}" (${formatBytes(file.size)}) supera el límite de 2000MB.`);
      return;
    }
    
    setError(null);
    onUpload(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-4">
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start gap-3 text-red-400 animate-in fade-in slide-in-from-top-2">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`
          relative overflow-hidden group cursor-pointer
          border-2 border-dashed rounded-2xl p-12 md:p-20
          transition-all duration-300 ease-out
          flex flex-col items-center justify-center gap-6
          ${isDragging 
            ? 'border-cyan-500 bg-cyan-500/5 shadow-[0_0_30px_rgba(0,255,255,0.1)]' 
            : 'border-slate-700 bg-slate-900/40 hover:border-cyan-500/50 hover:bg-slate-800/60'
          }
        `}
      >
        {/* Glow effect on hover */}
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/0 via-cyan-500/0 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className={`p-4 rounded-full transition-colors duration-300 ${isDragging ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-cyan-400'}`}>
          <UploadCloud className="w-10 h-10" />
        </div>

        <div className="text-center space-y-2 z-10">
          <h3 className="text-xl font-display font-semibold text-slate-200 group-hover:text-white transition-colors">
            Arrastra y suelta tu archivo aquí
          </h3>
          <p className="text-sm text-slate-400">
            o haz clic para seleccionar un archivo local
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-950 border border-slate-800 text-xs font-mono text-slate-400">
          <FileWarning className="w-3.5 h-3.5" />
          <span>Límite de tamaño: 2000MB</span>
        </div>

        <input 
          type="file" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={(e) => processFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}
