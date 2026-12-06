import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { ReadinessCategory } from '../types/nst';

interface ReadinessIndicatorProps {
  category: ReadinessCategory;
  label?: string;
  size?: 'sm' | 'md';
}

export function ReadinessIndicator({ category, label, size = 'sm' }: ReadinessIndicatorProps) {
  const config = {
    SIAP: {
      icon: CheckCircle2,
      text: label || 'Siap Masuk SD',
      colorClass: 'text-teal-700',
    },
    DIPERTIMBANGKAN: {
      icon: AlertTriangle,
      text: label || 'Dipertimbangkan',
      colorClass: 'text-amber-700',
    },
    BELUM_SIAP: {
      icon: XCircle,
      text: label || 'Belum Siap',
      colorClass: 'text-rose-700',
    },
  }[category];

  const Icon = config.icon;
  const textSize = size === 'md' ? 'text-sm font-semibold' : 'text-xs font-medium';
  const iconSize = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${config.colorClass} ${textSize}`}>
      <Icon className={iconSize} aria-hidden="true" />
      <span>{config.text}</span>
    </span>
  );
}
