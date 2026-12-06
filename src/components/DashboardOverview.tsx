import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SUBTESTS } from '../data/nstData';
import { StudentAssessment } from '../types/nst';
import { evaluateNstAssessment } from '../utils/nstScoring';

interface DashboardOverviewProps {
  assessments: StudentAssessment[];
}

export function DashboardOverview({ assessments }: DashboardOverviewProps) {
  const { subtestAverages, scoreDistribution, priorityAreas, overallAvg } = useMemo(() => {
    const count = assessments.length;
    if (count === 0) {
      return {
        subtestAverages: [],
        scoreDistribution: [],
        priorityAreas: [],
        overallAvg: 0,
      };
    }

    const subStats = SUBTESTS.map((sub) => {
      const total = assessments.reduce((sum, a) => sum + (a.scores[sub.id] ?? 0), 0);
      const avg = Number((total / count).toFixed(2));
      return {
        name: `${sub.number}. ${sub.shortName}`,
        fullName: sub.name,
        cluster: sub.cluster,
        avg,
        target: sub.normTarget,
      };
    });

    const sortedLowest = [...subStats].sort((a, b) => a.avg - b.avg).slice(0, 3);

    const bands = [
      { range: '0–44', label: 'Perlu Stimulasi Intensif (<45)', min: 0, max: 44, count: 0, color: '#e11d48' },
      { range: '45–54', label: 'Dasar Berkembang (45–54)', min: 45, max: 54, count: 0, color: '#d97706' },
      { range: '55–64', label: 'Transisi Kesiapan (55–64)', min: 55, max: 64, count: 0, color: '#0284c7' },
      { range: '65–80', label: 'Matang Optimal (65–80)', min: 65, max: 80, count: 0, color: '#0f766e' },
    ];

    let totalAll = 0;
    assessments.forEach((a) => {
      const res = evaluateNstAssessment(a);
      totalAll += res.totalScore;
      const band = bands.find((b) => res.totalScore >= b.min && res.totalScore <= b.max);
      if (band) band.count += 1;
    });

    return {
      subtestAverages: subStats,
      scoreDistribution: bands,
      priorityAreas: sortedLowest,
      overallAvg: Number((totalAll / count).toFixed(1)),
    };
  }, [assessments]);

  if (assessments.length === 0) {
    return null;
  }

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left 7 cols: Average Score per 10 NST Subtests */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Rata-rata 10 Subtes NST & Area Pengembangan Umum
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Garis putus-putus menandai batas kematangan minimal (6.0 / 8.0) di seluruh peserta.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-teal-700" aria-hidden="true" />
              Matang (≥ 6)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-600" aria-hidden="true" />
              Perlu Stimulasi (&lt; 6)
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={subtestAverages} margin={{ top: 10, right: 12, left: -18, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10.5, fill: '#475569' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
                interval={0}
                angle={-18}
                textAnchor="end"
              />
              <YAxis
                domain={[0, 8]}
                ticks={[0, 2, 4, 6, 8]}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                formatter={(value) => [`${value} / 8`, 'Rata-rata']}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
              />
              <ReferenceLine
                y={6}
                stroke="#0d9488"
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
              <Bar dataKey="avg" radius={[4, 4, 0, 0]} maxBarSize={32}>
                {subtestAverages.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={entry.avg >= 6 ? '#0f766e' : entry.avg >= 5 ? '#d97706' : '#e11d48'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Common Development Priorities */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-700">Prioritas Stimulasi Terbanyak:</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-600">
            {priorityAreas.map((area, idx) => (
              <span key={area.name} className="tabular-nums">
                <span className="font-medium text-slate-900">{area.fullName}</span>{' '}
                <span className="font-mono text-amber-700">({area.avg}/8)</span>
                {idx < priorityAreas.length - 1 ? ' ·' : ''}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right 5 cols: Total Readiness Score Distribution */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Distribusi Rentang Skor Total NST
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sebaran jumlah anak berdasarkan total skor kesiapan (/80).
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs text-slate-500">Rata-rata Total</div>
            <div className="text-base font-mono font-semibold text-teal-700 tabular-nums">
              {overallAvg} / 80
            </div>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={scoreDistribution}
              layout="vertical"
              margin={{ top: 8, right: 18, left: 6, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="range"
                width={52}
                tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                formatter={(value) => [`${value} anak`, 'Jumlah Peserta']}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.label || ''}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={24}>
                {scoreDistribution.map((entry) => (
                  <Cell key={entry.range} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
          {scoreDistribution.map((b) => (
            <div key={b.range} className="flex items-center justify-between gap-2">
              <span className="truncate">{b.label}</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                {b.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
