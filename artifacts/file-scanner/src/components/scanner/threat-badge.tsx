type Severity = 'low' | 'medium' | 'high' | 'critical';

interface ThreatBadgeProps {
  severity: Severity | string;
}

export function ThreatBadge({ severity }: ThreatBadgeProps) {
  const normalizedSeverity = (severity || 'low').toLowerCase() as Severity;
  
  const config: Record<Severity, { color: string; bg: string; border: string; label: string }> = {
    low: { 
      color: 'text-blue-400', 
      bg: 'bg-blue-500/10', 
      border: 'border-blue-500/30', 
      label: 'BAJO' 
    },
    medium: { 
      color: 'text-yellow-400', 
      bg: 'bg-yellow-500/10', 
      border: 'border-yellow-500/30', 
      label: 'MEDIO' 
    },
    high: { 
      color: 'text-orange-400', 
      bg: 'bg-orange-500/10', 
      border: 'border-orange-500/30', 
      label: 'ALTO' 
    },
    critical: { 
      color: 'text-red-400', 
      bg: 'bg-red-500/10', 
      border: 'border-red-500/30', 
      label: 'CRÍTICO' 
    },
  };
  
  const style = config[normalizedSeverity] || config.low;

  return (
    <span className={`px-2.5 py-1 text-[10px] uppercase font-mono font-bold rounded-md border ${style.bg} ${style.color} ${style.border}`}>
      {style.label}
    </span>
  );
}
