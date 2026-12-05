import type { ReactNode } from "react";

export type Range = "15m" | "1h" | "6h" | "24h";

export function PageHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="page-title">{title}</h1>
        <p className="page-description">{description}</p>
      </div>
      {actions && <div className="heading-actions">{actions}</div>}
    </div>
  );
}

export function RangeSelect({
  value,
  onChange,
}: {
  value: Range;
  onChange: (value: Range) => void;
}) {
  return (
    <label>
      <span className="sr-only">Time range</span>
      <select
        className="select"
        value={value}
        onChange={(event) => onChange(event.target.value as Range)}
      >
        <option value="15m">Last 15 minutes</option>
        <option value="1h">Last 1 hour</option>
        <option value="6h">Last 6 hours</option>
        <option value="24h">Last 24 hours</option>
      </select>
    </label>
  );
}

export function DemoNote({ children }: { children?: ReactNode }) {
  return (
    <div className="demo-note">
      <span aria-hidden="true">ⓘ</span>
      <span>
        <strong>Demo telemetry.</strong>{" "}
        {children ?? "Sample data is generated locally and is not connected to a live account."}
      </span>
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-header">
        <div>
          <h2 className="panel-title">{title}</h2>
          {subtitle && <div className="panel-subtitle">{subtitle}</div>}
        </div>
        {action}
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}

export function StatusPill({
  status,
  children,
}: {
  status: "ok" | "error" | "warn" | "muted";
  children: ReactNode;
}) {
  return <span className={`status-pill status-${status}`}>{children}</span>;
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="empty-state">
      <div aria-hidden="true" className="empty-icon">⌕</div>
      <div className="empty-title">{title}</div>
      <div className="empty-description">{description}</div>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="error-banner" role="alert">
      <div>{message}</div>
      <button className="button button-quiet" onClick={onRetry} style={{ marginTop: 8 }}>
        Try again
      </button>
    </div>
  );
}

export function LoadingRows({ count = 5 }: { count?: number }) {
  return (
    <div aria-label="Loading data" aria-live="polite" style={{ padding: "3px 14px 14px" }}>
      {Array.from({ length: count }, (_, index) => (
        <div
          className="skeleton"
          key={index}
          style={{ height: 34, marginTop: 10, opacity: 1 - index * 0.1 }}
        />
      ))}
    </div>
  );
}
