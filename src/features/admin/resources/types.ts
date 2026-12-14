import type { CategoryType } from "@/lib/constants";
import type { ContentKey } from "@/lib/validation/content";

export type Option = { value: string; label: string };

export type RefSource = { resource: ContentKey; labelField: string; filter?: Record<string, string> };

export type FieldDef =
  | { name: string; label: string; type: "text" | "url"; placeholder?: string; hint?: string; lang?: "ru" }
  | { name: string; label: string; type: "textarea"; rows?: number; hint?: string; lang?: "ru" }
  | { name: string; label: string; type: "number"; hint?: string }
  | { name: string; label: string; type: "select"; options: Option[]; allowEmpty?: boolean; hint?: string }
  | { name: string; label: string; type: "ref"; source: RefSource; hint?: string }
  | { name: string; label: string; type: "refs"; source: RefSource; hint?: string }
  | { name: string; label: string; type: "lines"; hint?: string; lang?: "ru" }
  | { name: string; label: string; type: "examples"; hint?: string }
  | { name: string; label: string; type: "links"; hint?: string }
  | { name: string; label: string; type: "tables"; hint?: string };

export type Section = { title?: string; fields: FieldDef[] };

export type ColumnDef = {
  label: string;
  render: (item: Record<string, unknown>) => React.ReactNode;
  className?: string;
};

export type FilterDefUI =
  | { param: string; label: string; options: Option[] }
  | { param: string; label: string; source: RefSource };

export type AdminResourceConfig = {
  key: ContentKey;
  title: string;
  singular: string;
  description: string;
  importType?: string;
  sections: Section[];
  columns: ColumnDef[];
  filters: FilterDefUI[];
  defaults: Record<string, unknown>;
  /** Slug avtomatik qaysi maydondan yaratiladi */
  slugFrom?: string;
};

export const categoryRef = (type: CategoryType): RefSource => ({
  resource: "categories",
  labelField: "name",
  filter: { type },
});
