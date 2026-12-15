export function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function RichText({ text }: { text: string }) {
  if (!text) return null;
  return <div className="whitespace-pre-line text-[15px] leading-7">{text}</div>;
}

export function DataTable({ title, headers, rows }: { title?: string; headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      {title && <div className="border-b border-border bg-subtle px-4 py-2 text-sm font-medium text-heading">{title}</div>}
      <table className="w-full text-sm" lang="ru">
        {headers.length > 0 && (
          <thead>
            <tr className="border-b border-border text-left">
              {headers.map((h, i) => (
                <th key={i} className="px-4 py-2 font-medium text-heading">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className="divide-y divide-border">
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-2">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ExternalLinks({ links }: { links: { title: string; url: string }[] }) {
  if (!links.length) return null;
  return (
    <ul className="flex flex-col gap-2">
      {links.map((l) => (
        <li key={l.url}>
          <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline">
            {l.title} ↗
          </a>
        </li>
      ))}
    </ul>
  );
}
