"use client";

import { useId } from "react";

export type ChartPoint = { label: string; value: number };

export function MetricChart({
  points,
  color = "#5c78eb",
  label = "Metric trend",
}: {
  points: ChartPoint[];
  color?: string;
  label?: string;
}) {
  const gradientId = useId().replaceAll(":", "");
  const width = 620;
  const height = 190;
  const left = 34;
  const right = 12;
  const top = 14;
  const bottom = 25;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const values = points.map((point) => point.value);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const padding = (max - min) * 0.18 || 1;
  const floor = Math.max(0, min - padding);
  const ceiling = max + padding;
  const coords = points.map((point, index) => ({
    x: left + (points.length <= 1 ? 0 : (index / (points.length - 1)) * chartWidth),
    y:
      top +
      chartHeight -
      ((point.value - floor) / (ceiling - floor)) * chartHeight,
  }));
  const line = coords
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`)
    .join(" ");
  const area = `${line} L${left + chartWidth},${top + chartHeight} L${left},${top + chartHeight} Z`;
  const labelIndexes = new Set([0, Math.floor((points.length - 1) / 3), Math.floor(((points.length - 1) * 2) / 3), points.length - 1]);

  return (
    <div className="chart-wrap">
      <svg
        aria-label={label}
        className="chart-svg"
        role="img"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity=".17" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((step) => {
          const y = top + (chartHeight / 3) * step;
          return (
            <g key={step}>
              <line className="chart-gridline" x1={left} x2={width - right} y1={y} y2={y} />
              <text className="chart-label" x={0} y={y + 3}>
                {(ceiling - ((ceiling - floor) / 3) * step).toFixed(0)}
              </text>
            </g>
          );
        })}
        <path d={area} fill={`url(#${gradientId})`} />
        <path d={line} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
        {coords.map((point, index) => (
          <circle
            className="chart-point"
            cx={point.x}
            cy={point.y}
            key={index}
            r={index === coords.length - 1 ? 4 : 0}
            style={{ stroke: color }}
          />
        ))}
        {points.map((point, index) =>
          labelIndexes.has(index) ? (
            <text
              className="chart-label"
              key={point.label}
              textAnchor={index === 0 ? "start" : index === points.length - 1 ? "end" : "middle"}
              x={coords[index]?.x ?? left}
              y={height - 5}
            >
              {point.label}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}
