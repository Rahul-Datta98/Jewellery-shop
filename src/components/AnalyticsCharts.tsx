import React, { useState } from 'react';
import {
  AnalyticsSummary,
  TimeframeRange,
} from '../types/store';
import { formatCurrency } from '../utils/commerce';
import { InteractivePanel } from './MotionEffects';

interface AnalyticsChartsProps {
  analytics: AnalyticsSummary;
  timeframe: TimeframeRange;
  onTimeframeChange: (range: TimeframeRange) => void;
}

const RANGES: TimeframeRange[] = ['7D', '30D', '90D', '12M'];

export function AnalyticsCharts({
  analytics,
  timeframe,
  onTimeframeChange,
}: AnalyticsChartsProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series = analytics.series;
  const maxRevenue = Math.max(...series.map((p) => p.revenue), 1000);
  const chartHeight = 220;
  const chartWidth = 640;
  const padX = 36;
  const padTop = 20;
  const padBottom = 34;
  const plotW = chartWidth - padX * 2;
  const plotH = chartHeight - padTop - padBottom;

  const coords = series.map((point, index) => {
    const x =
      series.length === 1
        ? padX + plotW / 2
        : padX + (index / (series.length - 1)) * plotW;
    const y = padTop + plotH - (point.revenue / maxRevenue) * plotH;
    return { ...point, x, y };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const activePoint = hoveredIdx !== null ? coords[hoveredIdx] : null;

  return (
    <div className="space-y-6">
      {/* 4-Column Tabular KPI Strip with Interactive Specular Glass Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <InteractivePanel tilt maxTilt={2.2} className="luxury-glass-panel p-5">
          <div className="relative z-10">
            <p className="text-xs font-medium text-neutral-500">Gross Revenue ({timeframe})</p>
            <p
              data-testid="kpi-gross-revenue"
              className="mt-2 font-mono tabular-nums text-2xl font-semibold text-neutral-950"
            >
              {formatCurrency(analytics.grossRevenue)}
            </p>
            <p className="mt-2 text-xs text-emerald-700 font-medium">
              +{analytics.revenueGrowthPct}% vs prior {timeframe}
            </p>
          </div>
        </InteractivePanel>

        <InteractivePanel tilt maxTilt={2.2} className="luxury-glass-panel p-5">
          <div className="relative z-10">
            <p className="text-xs font-medium text-neutral-500">Settled Orders</p>
            <p
              data-testid="kpi-completed-orders"
              className="mt-2 font-mono tabular-nums text-2xl font-semibold text-neutral-950"
            >
              {analytics.completedOrders}
            </p>
            <p className="mt-2 text-xs text-neutral-500">
              Insured armored fulfillment
            </p>
          </div>
        </InteractivePanel>

        <InteractivePanel tilt maxTilt={2.2} className="luxury-glass-panel p-5">
          <div className="relative z-10">
            <p className="text-xs font-medium text-neutral-500">Average Order Value</p>
            <p className="mt-2 font-mono tabular-nums text-2xl font-semibold text-neutral-950">
              {formatCurrency(analytics.avgOrderValue)}
            </p>
            <p className="mt-2 text-xs text-neutral-500">
              Across fine jewelry categories
            </p>
          </div>
        </InteractivePanel>

        <InteractivePanel tilt maxTilt={2.2} className="luxury-glass-panel p-5">
          <div className="relative z-10">
            <p className="text-xs font-medium text-neutral-500">Active Client Roster</p>
            <p
              data-testid="kpi-active-clients"
              className="mt-2 font-mono tabular-nums text-2xl font-semibold text-neutral-950"
            >
              {analytics.activeClients}
            </p>
            <p className="mt-2 text-xs text-[#9A5E3B] font-medium">
              Private salon &amp; digital buyers
            </p>
          </div>
        </InteractivePanel>
      </div>

      {/* Interactive Revenue Trajectory Chart */}
      <InteractivePanel className="luxury-glass-panel p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-100">
          <div>
            <h3 className="text-base font-semibold text-neutral-950">
              Revenue &amp; Order Trajectory
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Hover any interval to inspect settled sales volume and order count.
            </p>
          </div>

          <div
            role="group"
            aria-label="Analytics timeframe"
            className="inline-flex items-center p-1 bg-neutral-100 rounded-lg self-start sm:self-auto"
          >
            {RANGES.map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => onTimeframeChange(range)}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-all whitespace-nowrap ${
                  timeframe === range
                    ? 'bg-black text-white shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 relative">
          {/* Interactive Hover Readout */}
          <div className="mb-3 min-h-[24px] flex items-center justify-between text-xs">
            {activePoint ? (
              <p className="font-medium text-neutral-900">
                <span className="text-neutral-500 mr-2">{activePoint.label}:</span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatCurrency(activePoint.revenue)}
                </span>
                <span className="text-neutral-400 mx-2">·</span>
                <span className="font-mono tabular-nums text-neutral-700">
                  {activePoint.orders} order{activePoint.orders === 1 ? '' : 's'}
                </span>
              </p>
            ) : (
              <p className="text-neutral-400">
                Peak interval: <span className="font-mono text-neutral-700">{formatCurrency(maxRevenue)}</span>
              </p>
            )}
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full min-w-[460px] h-auto"
              role="img"
              aria-label={`Revenue trend chart for ${timeframe}`}
            >
              <defs>
                <linearGradient id="revenueAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F2BFA4" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#F2BFA4" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Subtle horizontal gridlines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padTop + plotH * (1 - ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={padX}
                      x2={chartWidth - padX}
                      y1={y}
                      y2={y}
                      stroke="#EFEFEF"
                      strokeWidth="1"
                    />
                  </g>
                );
              })}

              {/* Area + Trend Line */}
              {areaPath && <path d={areaPath} fill="url(#revenueAreaFill)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#111111"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}

              {/* Data Points + Labels */}
              {coords.map((pt, idx) => {
                const isHovered = hoveredIdx === idx;
                return (
                  <g
                    key={pt.label}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={pt.x - 24}
                      y={padTop}
                      width="48"
                      height={plotH + padBottom}
                      fill="transparent"
                    />
                    {isHovered && (
                      <line
                        x1={pt.x}
                        x2={pt.x}
                        y1={padTop}
                        y2={padTop + plotH}
                        stroke="#C88A65"
                        strokeDasharray="3 3"
                        strokeWidth="1.2"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 6 : 4}
                      fill={isHovered ? '#111111' : '#FFFFFF'}
                      stroke={isHovered ? '#FBD6C0' : '#111111'}
                      strokeWidth="2.2"
                    />
                    <text
                      x={pt.x}
                      y={chartHeight - 10}
                      textAnchor="middle"
                      fill="#737373"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </InteractivePanel>

      {/* Category Revenue & Payment Gateway Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <InteractivePanel className="luxury-glass-panel p-5 sm:p-6">
          <h3 className="text-base font-semibold text-neutral-950">
            Sales by Collection
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Share of merchandise value across signature jewelry categories.
          </p>
          <div className="mt-5 space-y-4">
            {analytics.categoryBreakdown.length === 0 ? (
              <p className="text-xs text-neutral-500 py-4">
                No active orders in this timeframe yet.
              </p>
            ) : (
              analytics.categoryBreakdown.map((item) => (
                <div key={item.category} className="group">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-neutral-900 group-hover:text-[#9A5E3B] transition-colors">
                      {item.category}
                    </span>
                    <span className="font-mono tabular-nums text-neutral-600">
                      {formatCurrency(item.revenue)} · {item.share}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-neutral-900 group-hover:bg-[#C88A65] rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(item.share, 4)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </InteractivePanel>

        <InteractivePanel className="luxury-glass-panel p-5 sm:p-6">
          <h3 className="text-base font-semibold text-neutral-950">
            Payment Gateway Settlement Share
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Encrypted payment method breakdown across settled client orders.
          </p>
          <div className="mt-5 space-y-4">
            {analytics.gatewayBreakdown.map((gw) => (
              <div key={gw.gateway} className="group">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-neutral-900">
                    {gw.label}
                    <span className="text-neutral-400 font-normal ml-1.5">
                      ({gw.orders} order{gw.orders === 1 ? '' : 's'})
                    </span>
                  </span>
                  <span className="font-mono tabular-nums text-neutral-700">
                    {formatCurrency(gw.revenue)} · {gw.share}%
                  </span>
                </div>
                <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#C88A65] group-hover:bg-neutral-900 rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(gw.share, gw.orders > 0 ? 4 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </InteractivePanel>
      </div>
    </div>
  );
}
