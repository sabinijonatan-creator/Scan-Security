import { motion } from "framer-motion";

export function RiskGauge({ score }: { score: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  let color = "#00FF94"; // Neon Green
  let shadowColor = "rgba(0, 255, 148, 0.4)";
  
  if (score >= 67) {
    color = "#FF003C"; // Neon Red
    shadowColor = "rgba(255, 0, 60, 0.4)";
  } else if (score >= 34) {
    color = "#FFB800"; // Neon Yellow/Orange
    shadowColor = "rgba(255, 184, 0, 0.4)";
  }

  return (
    <div className="relative w-40 h-40 flex items-center justify-center">
      <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
        {/* Background track */}
        <circle 
          cx="50" 
          cy="50" 
          r={radius} 
          stroke="currentColor" 
          strokeWidth="6" 
          fill="transparent" 
          className="text-slate-800" 
        />
        {/* Value track */}
        <motion.circle
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
          cx="50" 
          cy="50" 
          r={radius}
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          fill="transparent"
          strokeDasharray={circumference}
          style={{ filter: `drop-shadow(0 0 8px ${shadowColor})` }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <motion.span 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="text-4xl font-display font-bold tracking-tighter" 
          style={{ color, textShadow: `0 0 10px ${shadowColor}` }}
        >
          {score}
        </motion.span>
        <span className="text-[10px] font-mono font-medium text-slate-400 tracking-widest mt-1">
          RIESGO
        </span>
      </div>
    </div>
  );
}
