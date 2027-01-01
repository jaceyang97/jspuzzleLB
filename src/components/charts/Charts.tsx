import React, { memo, useMemo } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';
import { useThemeColors } from '../../hooks/useThemeColors';
import ChartTooltipContent from './ChartTooltipContent';
import type { LeaderboardData } from '../../features/leaderboard/types';
import './trend-panel.css';

export const SolversGrowthBody = memo(({ data }: { data: LeaderboardData['solversGrowth'] }) => {
  const colors = useThemeColors();
  const recorded = useMemo(() => data.filter(row => row.totalSolvers > 0), [data]);
  const latest = recorded[recorded.length - 1];
  if (!latest) return <div className="chart-loading">Solver history is unavailable.</div>;
  const ceiling = Math.max(10000, Math.ceil(Math.max(...recorded.map((row) => row.totalSolvers)) / 10000) * 10000);
  return (
    <div className="growth-chart-body">
      <div className="chart-canvas">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <AreaChart data={recorded} accessibilityLayer margin={{ top: 20, right: 6, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={colors.gridStroke} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: colors.textColor }} height={22}
              ticks={[recorded[0].month, latest.month]}
              interval="preserveStartEnd" minTickGap={20} axisLine={false} tickLine={false} />
            <YAxis width={34} tickCount={3} domain={[0, ceiling]} ticks={[0, ceiling / 2, ceiling]} tick={{ fontSize: 12, fill: colors.textColor }}
              tickFormatter={(value: number) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : `${value}`}
              axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltipContent />} isAnimationActive={false} wrapperStyle={{ visibility: 'hidden', pointerEvents: 'none' }}
              contentStyle={{ backgroundColor: colors.tooltipBg, color: colors.textColor,
              border: `1px solid ${colors.tooltipBorder}`, fontSize: 12, borderRadius: 6 }}
              formatter={(value: number) => [value.toLocaleString(), 'Unique solvers']} />
            <Area type="monotone" dataKey="totalSolvers" stroke="var(--accent-primary)" fill="var(--accent-primary)"
              fillOpacity={0.12} strokeWidth={2} strokeLinecap="round" isAnimationActive={false}
              activeDot={{ r: 3.5, fill: 'var(--accent-primary)', stroke: 'var(--flow-panel, var(--bg-secondary))', strokeWidth: 1.5 }}
              dot={({ cx, cy, index }) => {
                if (index !== recorded.length - 1) return <React.Fragment key={index} />;
                return <g key={index} className="solvers-growth-endpoint" pointerEvents="none">
                  <circle cx={cx} cy={cy} r={3.5} fill="var(--accent-primary)" stroke="var(--flow-panel, var(--bg-secondary))" strokeWidth={1.5} />
                  <text x={cx - 8} y={cy - 8} textAnchor="end" fill="var(--text-primary)" fontSize={16} fontWeight={600}>{latest.totalSolvers.toLocaleString()}</text>
                </g>;
              }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});

const compactNumber = (value: number) => value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k` : `${value}`;
const shortMonth = (value: string) => value.replace(/ (\d{2})(\d{2})$/, " '$2");

export const MonthlyParticipationChart = memo(({ data }: { data: LeaderboardData['monthlyBreakdown'] }) => {
  const colors = useThemeColors();
  const latest = data[data.length - 1];
  if (!latest) return <div className="chart-loading">New and returning solver history is unavailable.</div>;
  return (
    <div className="growth-chart-body new-returning-chart">
      <div className="trend-composition-summary">
        <dl className="trend-composition-key">
          <div><dt><i aria-hidden="true" style={{ backgroundColor: colors.textColor }} />Returning</dt><dd>{latest.returningSolvers.toLocaleString()}</dd></div>
          <div><dt><i aria-hidden="true" style={{ backgroundColor: 'var(--accent-primary)' }} />New</dt><dd>{latest.newSolvers.toLocaleString()}</dd></div>
        </dl>
      </div>
      <div className="chart-canvas">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <BarChart accessibilityLayer data={data} maxBarSize={20} barCategoryGap="24%" margin={{ top: 8, right: 6, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={colors.gridStroke} strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: colors.textColor }} height={24}
              tickFormatter={shortMonth} interval="preserveStartEnd" minTickGap={30} axisLine={false} tickLine={false} />
            <YAxis width={34} tickCount={3} tickFormatter={compactNumber} allowDecimals={false}
              tick={{ fontSize: 12, fill: colors.textColor }} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltipContent />} isAnimationActive={false} wrapperStyle={{ visibility: 'hidden', pointerEvents: 'none' }} contentStyle={{ backgroundColor: colors.tooltipBg, color: colors.textColor,
              border: `1px solid ${colors.tooltipBorder}`, fontSize: 12, borderRadius: 6 }}
              cursor={{ fill: colors.gridStroke, fillOpacity: 0.5 }}
              formatter={(value: number, name) => [value.toLocaleString(), name]} />
            <Bar name="Returning" dataKey="returningSolvers" stackId="solvers" fill={colors.textColor} isAnimationActive={false} />
            <Bar name="New" dataKey="newSolvers" stackId="solvers" fill="var(--accent-primary)" radius={[2, 2, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});
