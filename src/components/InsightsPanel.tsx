import React from 'react';
import {
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import type { ManagementInsight } from '../types/dashboard';

interface InsightsPanelProps {
  insights: ManagementInsight[];
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({ insights }) => {
  if (insights.length === 0) return null;

  const styleMap = {
    opportunity: {
      icon: Sparkles,
      border: 'border-l-amber-500',
      badge: 'bg-amber-50 text-amber-800 border-amber-200',
      iconColor: 'text-amber-600',
    },
    warning: {
      icon: AlertTriangle,
      border: 'border-l-rose-500',
      badge: 'bg-rose-50 text-rose-800 border-rose-200',
      iconColor: 'text-rose-600',
    },
    action: {
      icon: ArrowUpRight,
      border: 'border-l-sky-500',
      badge: 'bg-sky-50 text-sky-800 border-sky-200',
      iconColor: 'text-sky-600',
    },
    strength: {
      icon: CheckCircle2,
      border: 'border-l-emerald-500',
      badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      iconColor: 'text-emerald-600',
    },
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-slate-900 p-1.5 text-amber-400">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Executive Decision Support & Visual Insights
            </h3>
            <p className="text-xs text-slate-500">
              Automatically synthesized from the active filter slice to guide management actions
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {insights.map((ins) => {
          const st = styleMap[ins.type];
          const Icon = st.icon;
          return (
            <div
              key={ins.id}
              className={`rounded-lg border border-slate-200 border-l-4 ${st.border} bg-slate-50/50 p-3.5`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 shrink-0 ${st.iconColor}`} />
                  <h4 className="text-xs font-bold text-slate-900">{ins.title}</h4>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 font-mono-num text-[11px] font-semibold ${st.badge}`}
                >
                  {ins.metric}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {ins.description}
              </p>
              <div className="mt-2 rounded-md bg-white px-2.5 py-1.5 border border-slate-200/70 text-[11px] text-slate-700">
                <span className="font-semibold text-slate-900">Action: </span>
                {ins.recommendation}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
