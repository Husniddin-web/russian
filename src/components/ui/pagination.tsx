import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

export function Pagination({
  page,
  totalPages,
  total,
  onChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  onChange: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm text-muted">
      <span>Jami: {total}</span>
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="icon" className="size-9" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Oldingi sahifa">
            <ChevronLeft />
          </Button>
          <span className="min-w-16 text-center text-heading">
            {page} / {totalPages}
          </span>
          <Button variant="secondary" size="icon" className="size-9" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Keyingi sahifa">
            <ChevronRight />
          </Button>
        </div>
      )}
    </div>
  );
}
