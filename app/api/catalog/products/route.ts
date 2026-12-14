// GET /api/catalog/products?model=<uuid>: aktive Produkte, die ein Modell
// fitten (oder fits_all), gruppiert für den Kategorie-Schritt des
// Kundenflows, plus Hinweise. Siehe docs/architektur.md, Abschnitt
// "Kundenflow", und lib/catalog/queries.ts (getProductsForModel).
//
// getProductsForModel() greift direkt über den Postgres-Pool zu
// (lib/db/client.ts).
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getProductsForModel } from "@/lib/catalog/queries";

const querySchema = z.object({
  model: z.string().uuid({ message: "'model' muss eine gültige UUID sein." }),
});

export async function GET(request: NextRequest) {
  const parsedQuery = querySchema.safeParse({ model: request.nextUrl.searchParams.get("model") });
  if (!parsedQuery.success) {
    return NextResponse.json(
      { ok: false, error: parsedQuery.error.issues[0]?.message ?? "Ungültiger Parameter 'model'." },
      { status: 400 },
    );
  }
  const { model } = parsedQuery.data;

  try {
    // Kein next/cache-unstable_cache mehr, siehe Kommentar in
    // app/api/catalog/route.ts (Befund #3, Bericht).
    const result = await getProductsForModel(model);

    if (!result) {
      return NextResponse.json({ ok: false, error: "Modell nicht gefunden." }, { status: 404 });
    }

    return NextResponse.json(
      {
        ok: true,
        groups: result.groups,
        notes: result.notes,
        translations: result.translations,
        model: result.model,
        family: result.family,
      },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=60" } },
    );
  } catch (err) {
    // Interne Fehlertexte (DB) nicht an den Browser geben, nur loggen.
    console.error("GET /api/catalog/products fehlgeschlagen.", err);
    return NextResponse.json(
      { ok: false, error: "Produkte konnten nicht geladen werden." },
      { status: 500 },
    );
  }
}
