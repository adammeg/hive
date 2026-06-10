import { NextRequest, NextResponse } from "next/server";
import { getRestaurantAuth } from "@/lib/jwt";
import { chatCompletion } from "@/lib/openrouter";

// pdf-parse uses pdfjs-dist which requires DOMMatrix (browser-only API).
// This stub satisfies the requirement in Node.js without affecting text extraction.
if (typeof (global as Record<string, unknown>).DOMMatrix === "undefined") {
  class DOMMatrixStub {
    a=1;b=0;c=0;d=1;e=0;f=0;
    m11=1;m12=0;m13=0;m14=0;m21=0;m22=1;m23=0;m24=0;
    m31=0;m32=0;m33=1;m34=0;m41=0;m42=0;m43=0;m44=1;
    is2D=true; isIdentity=true;
    multiply() { return this; }
    translate() { return this; }
    scale() { return this; }
    rotate() { return this; }
    invertSelf() { return this; }
    transformPoint(p: unknown) { return p; }
    static fromMatrix() { return new DOMMatrixStub(); }
    static fromFloat32Array() { return new DOMMatrixStub(); }
    static fromFloat64Array() { return new DOMMatrixStub(); }
  }
  (global as Record<string, unknown>).DOMMatrix = DOMMatrixStub;
}

export async function POST(req: NextRequest) {
  try {
    await getRestaurantAuth(req);

    const formData = await req.formData();
    const file = formData.get("pdf") as File | null;
    if (!file) return NextResponse.json({ error: "Fichier PDF requis." }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());

    // Import the internal lib directly to avoid pdf-parse's test runner being
    // triggered by require() which tries to open a non-existent test PDF file.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse: (buf: Buffer) => Promise<{ text: string }> = require("pdf-parse/lib/pdf-parse.js");
    const pdfData = await pdfParse(buffer);

    const menuText = pdfData.text?.trim();
    if (!menuText) return NextResponse.json({ error: "PDF vide ou illisible." }, { status: 422 });

    const prompt = `Tu es un assistant qui extrait les données d'un menu de restaurant.
Voici le texte brut du menu :

${menuText.slice(0, 8000)}

Extrait toutes les catégories et tous les plats avec leurs prix.
Réponds UNIQUEMENT avec un JSON valide, sans markdown, sans texte autour.
Format :
{
  "categories": [
    {
      "name": "Entrées & Salades",
      "items": [
        { "name": "Salade Tunisienne", "price": 18, "description": "" }
      ]
    }
  ]
}`;

    const raw = await chatCompletion(
      [
        {
          role: "system",
          content: "Tu es un parseur de menu. Réponds uniquement en JSON valide, sans markdown.",
        },
        { role: "user", content: prompt },
      ],
      { maxTokens: 4000, jsonMode: true },
    );

    const stripped = raw.replace(/```json\s*|```\s*/gi, "").trim();
    const parsed = JSON.parse(stripped.match(/\{[\s\S]*\}/)?.[0] ?? stripped);

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("[menu/parse]", err);
    const msg = err instanceof Error ? err.message : "Erreur inconnue";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
