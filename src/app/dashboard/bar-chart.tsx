import { formatPeso } from "@/lib/format";

type Bar = { label: string; value: number; current?: boolean };

/**
 * One-series bar chart: thin teal bars on a recessive grid, a tooltip per bar on hover or
 * keyboard focus, and the same numbers as a table for screen readers.
 */
export function BarChart({ title, data, labelEvery = 1 }: { title: string; data: Bar[]; labelEvery?: number }) {
  const max = Math.max(...data.map((d) => d.value), 0);
  // A round top value for the single gridline label.
  const step = max <= 0 ? 1 : 10 ** Math.floor(Math.log10(max));
  const top = max <= 0 ? 0 : Math.ceil(max / step) * step;

  return (
    <figure className="m-0">
      <div className="relative h-40" aria-hidden>
        {/* Recessive grid: top and middle lines with the top value */}
        <div className="absolute inset-x-0 top-0 border-t border-line" />
        <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-line" />
        <span className="absolute top-0 right-0 -translate-y-full pb-0.5 text-[11px] text-muted">{formatPeso(top)}</span>
        <div className="absolute inset-0 flex items-end gap-[2px] border-b border-stone-300">
          {data.map((d) => {
            const pct = top > 0 ? (d.value / top) * 100 : 0;
            return (
              <div
                key={d.label}
                tabIndex={0}
                className="group relative flex h-full flex-1 items-end outline-none focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <div
                  className="w-full rounded-t-[4px] bg-brand-700 transition-[height] duration-500"
                  style={{ height: d.value > 0 ? `max(${pct}%, 3px)` : 0 }}
                />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-lg bg-ink px-2 py-1 text-xs whitespace-nowrap text-white group-hover:block group-focus-visible:block">
                  {d.label}: {formatPeso(d.value)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-1.5 flex gap-[2px]" aria-hidden>
        {data.map((d, i) => {
          // Every Nth label, plus the current bar; neighbours of the current bar step aside so labels never touch.
          const nearCurrent = labelEvery > 1 && !d.current && (data[i - 1]?.current || data[i + 1]?.current);
          const show = d.current || (i % labelEvery === 0 && !nearCurrent);
          return (
            <span key={d.label} className="relative h-4 min-w-0 flex-1">
              {show && (
                <span
                  className={`absolute left-1/2 -translate-x-1/2 text-[10px] whitespace-nowrap sm:text-[11px] ${d.current ? "font-bold text-ink" : "text-muted"}`}
                >
                  {d.label}
                </span>
              )}
            </span>
          );
        })}
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row">{d.label}</th>
              <td>{formatPeso(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
