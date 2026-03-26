import { motion } from "framer-motion";
import { ShieldCheck, AlertTriangle, ShieldAlert, RefreshCw, ChevronRight, CheckCircle, Info } from "lucide-react";
import { RiskGauge } from "./risk-gauge";
import { ThreatBadge } from "./threat-badge";
import type { ScanResult } from "@workspace/api-client-react";

interface ResultDashboardProps {
  result: ScanResult;
  onReset: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export function ResultDashboard({ result, onReset }: ResultDashboardProps) {
  const isSafe = result.verdict === 'safe';
  const isSuspicious = result.verdict === 'suspicious';
  
  const Icon = isSafe ? ShieldCheck : isSuspicious ? AlertTriangle : ShieldAlert;
  const verdictText = isSafe ? 'SEGURO' : isSuspicious ? 'SOSPECHOSO' : 'PELIGROSO';
  
  const headerColor = isSafe ? 'text-green-400' : isSuspicious ? 'text-yellow-400' : 'text-red-400';
  const bgGradient = isSafe ? 'from-green-500/10' : isSuspicious ? 'from-yellow-500/10' : 'from-red-500/10';
  const borderColor = isSafe ? 'border-green-500/30' : isSuspicious ? 'border-yellow-500/30' : 'border-red-500/30';

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="w-full max-w-5xl mx-auto space-y-6"
    >
      {/* Top Banner */}
      <motion.div variants={itemVariants} className={`relative overflow-hidden rounded-2xl border ${borderColor} bg-slate-900/50 backdrop-blur-sm p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8`}>
        <div className={`absolute top-0 left-0 w-full h-full bg-gradient-to-br ${bgGradient} to-transparent opacity-50 pointer-events-none`} />
        
        <div className="relative z-10 flex items-center gap-6">
          <div className={`p-4 rounded-full bg-slate-950 border ${borderColor}`}>
            <Icon className={`w-12 h-12 ${headerColor}`} />
          </div>
          <div>
            <h2 className="text-sm font-mono text-slate-400 mb-1">Veredicto del Análisis</h2>
            <h1 className={`text-4xl md:text-5xl font-display font-bold tracking-tight ${headerColor}`}>
              {verdictText}
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-md leading-relaxed">
              {result.summary}
            </p>
          </div>
        </div>

        <div className="relative z-10 shrink-0">
          <RiskGauge score={result.riskScore} />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Threats List */}
        <motion.div variants={itemVariants} className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <AlertTriangle className="w-5 h-5 text-cyan-500" />
            <h3 className="text-lg font-display font-semibold text-slate-200">Amenazas Detectadas</h3>
            <span className="ml-auto bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-xs font-mono font-bold">
              {result.threats.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {result.threats.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400 border border-dashed border-slate-700/50 rounded-xl">
                <CheckCircle className="w-12 h-12 text-green-500/50 mb-3" />
                <p className="font-medium text-slate-300">El archivo está limpio.</p>
                <p className="text-sm mt-1">No se han detectado firmas maliciosas ni comportamientos sospechosos.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {result.threats.map((threat, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + (i * 0.1) }}
                    className="p-4 border border-slate-800 bg-slate-950/50 hover:bg-slate-900 transition-colors rounded-xl flex flex-col gap-2"
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-mono text-sm font-semibold text-slate-200">{threat.type}</span>
                      <ThreatBadge severity={threat.severity} />
                    </div>
                    <p className="text-sm text-slate-400 leading-relaxed">{threat.description}</p>
                  </motion.li>
                ))}
              </ul>
            )}
          </div>
        </motion.div>

        {/* Recommendations */}
        <motion.div variants={itemVariants} className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <Info className="w-5 h-5 text-cyan-500" />
            <h3 className="text-lg font-display font-semibold text-slate-200">Recomendaciones</h3>
          </div>

          <ul className="space-y-4 flex-1">
            {result.recommendations.map((rec, i) => (
              <motion.li 
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + (i * 0.1) }}
                className="flex items-start gap-3"
              >
                <ChevronRight className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" />
                <span className="text-sm text-slate-300 leading-relaxed">{rec}</span>
              </motion.li>
            ))}
          </ul>

          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs font-mono text-slate-500">
              Analizado el: {new Date(result.analyzedAt).toLocaleString()}
            </span>
            <button
              onClick={onReset}
              className="w-full sm:w-auto px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors border border-slate-700 hover:border-slate-600"
            >
              <RefreshCw className="w-4 h-4" />
              Escanear otro archivo
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
