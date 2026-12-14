import type { ImportType } from "@/lib/import-formats";

export type ImportPreviewItem = {
  index: number;
  label: string;
  status: "new" | "duplicate" | "invalid";
  existingId?: string;
  duplicateInFile?: boolean;
  errors: string[];
  warnings: string[];
};

export type ImportPreview = {
  type: ImportType;
  total: number;
  valid: number;
  invalid: number;
  duplicates: number;
  items: ImportPreviewItem[];
};

export type ImportResult = {
  type: ImportType;
  created: number;
  updated: number;
  skipped: number;
  failed: number;
  errors: string[];
};

export type ImportHistoryItem = {
  id: string;
  type: ImportType;
  fileName: string;
  mode: string;
  total: number;
  created: number;
  updated: number;
  skipped: number;
  failed: number;
  errorMessages: string[];
  createdAt: string;
};
