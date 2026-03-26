import { motion } from "framer-motion";
import { ScanFace } from "lucide-react";

export function ScanAnimation({ fileName }: { fileName: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-16 px-4 space-y-8 max-w-md mx-auto"
    >
      <div className="relative w-40 h-40 flex items-center justify-center">
        {/* Outer rotating dashed ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border border-dashed border-cyan-500/40"
        />
        
        {/* Inner rotating solid rings */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute inset-4 rounded-full border-t-2 border-r-2 border-cyan-400 opacity-70"
        />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="absolute inset-8 rounded-full border-b-2 border-l-2 border-blue-500 opacity-50"
        />
        
        {/* Center pulsing icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <ScanFace className="w-12 h-12 text-cyan-400 animate-pulse drop-shadow-[0_0_8px_rgba(0,255,255,0.6)]" />
        </div>

        {/* Scanning laser line */}
        <motion.div
          animate={{ y: [-70, 70, -70] }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="absolute left-0 right-0 h-0.5 bg-cyan-400 shadow-[0_0_10px_3px_rgba(0,255,255,0.5)] z-10"
        />
      </div>

      <div className="text-center space-y-3 w-full">
        <h3 className="text-2xl font-display font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
          Analizando con IA...
        </h3>
        
        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3 overflow-hidden text-left relative">
          <p className="text-xs font-mono text-cyan-500/70 truncate mb-1">OBJETIVO: {fileName}</p>
          <div className="flex gap-2 text-xs font-mono text-slate-500">
             <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ duration: 0.5, repeat: Infinity }}>&gt;</motion.span>
             <motion.span animate={{ opacity: [0, 1] }} transition={{ duration: 0.1, repeat: Infinity, repeatType: "mirror" }}>
               Extrayendo descriptores...
             </motion.span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-6 relative">
          <motion.div
            className="absolute top-0 bottom-0 left-0 bg-cyan-500 shadow-[0_0_8px_rgba(0,255,255,0.8)]"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 3.5, ease: "easeInOut" }}
          />
        </div>
      </div>
    </motion.div>
  );
}
