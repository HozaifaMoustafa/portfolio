import { SAMPLE_CSV } from "@/content/lab-sample";

/* The checker's fictional sample file (see src/content/lab-sample.ts). */
export function GET() {
  return new Response(SAMPLE_CSV, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'inline; filename="sample-orders.csv"' },
  });
}
