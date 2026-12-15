import type { Example } from "@/types/content";

export function ExampleList({ examples }: { examples: Example[] }) {
  if (!examples.length) return null;
  return (
    <ul className="flex flex-col divide-y divide-border rounded-xl border border-border">
      {examples.map((ex, i) => (
        <li key={i} className="px-4 py-3">
          <p lang="ru" className="text-[15px] font-medium text-heading">
            {ex.ru}
          </p>
          {ex.uz && <p className="text-sm text-muted">{ex.uz}</p>}
        </li>
      ))}
    </ul>
  );
}
