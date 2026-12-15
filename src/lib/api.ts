import "server-only";
import { NextResponse } from "next/server";
import { ZodError, z } from "zod";
import "@/lib/validation/zod-uz";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ data }, init);
}

/** Route handler'ni o'rab, xatolarni bir xil JSON formatda qaytaradi. */
export function handler<Args extends unknown[]>(fn: (...args: Args) => Promise<Response>) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (error) {
      if (error instanceof ApiError) {
        return NextResponse.json(
          { error: { message: error.message, details: error.details } },
          { status: error.status },
        );
      }
      if (error instanceof ZodError) {
        return NextResponse.json(
          { error: { message: "Ma'lumotlar noto'g'ri", details: z.flattenError(error).fieldErrors } },
          { status: 400 },
        );
      }
      console.error(error);
      return NextResponse.json(
        { error: { message: "Serverda xatolik yuz berdi. Keyinroq urinib ko'ring." } },
        { status: 500 },
      );
    }
  };
}
