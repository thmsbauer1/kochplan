/* rezept-foto – liest Fotos von Rezepten (Kochbuchseite, Zettel, Bildschirmfoto) oder von Zutaten
   und liefert ein Rezept für den Kochplan (Mahlzeiten auf 3 Portionen, Zutaten mit Abteilung, kcal und Eiweiß).
   Zweiter Modus (body.rezept + body.ziel): schreibt ein vorhandenes Rezept als gesündere / leichtere /
   eiweißreichere / Longevity-Variante um und erklärt die Änderungen.
   Aufruf nur für angemeldete Familienmitglieder (eigene Prüfung unten, deshalb verify_jwt = false).
   Der Anthropic-Schlüssel liegt als Secret ANTHROPIC_API_KEY in Supabase, nie im Code. */

const MODEL = "claude-sonnet-5-5";
const MAX_PER_DAY = 100; /* Schutz gegen versehentliche Dauerschleifen, gezählt werden nur erfolgreiche Lesungen */
const MAX_IMAGES = 10;
const MAX_TOTAL_CHARS = 14_000_000; /* alle Bilder zusammen, etwa 10 MB */
const MAX_IMAGE_CHARS = 2_800_000; /* base64, etwa 2 MB je Bild */
const PORTIONEN = 3;

const UNITS = ["g", "ml", "Stk", "EL", "TL", "Bund", "Dose", "Pck", "Zehe", "Prise", "Becher", "Glas", "Scheiben", "Handvoll", ""];
const DEPTS = ["obst", "brot", "kuehl", "fleisch", "trocken", "gewuerz", "tk", "vorrat"];
const MEDIA = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const SAMMLUNGEN = ["haupt", "suess", "kuchen", "gebaeck", "dessert", "fruehstueck", "brot", "sonst"];
const MAHLZEIT = ["haupt", "suess"];
const ZIELE: Record<string, string> = {
  gesuender: "allgemein gesünder im Sinne der DGE-Empfehlungen und des Ernährungskompasses von Bas Kast: weniger gesättigte Fette (Butter, Sahne, Schmand, fettes Fleisch, Speck, Wurst), weniger Zucker und Weißmehl, dafür mehr Gemüse, Vollkorn, Hülsenfrüchte und pflanzliche Öle (Oliven- oder Rapsöl)",
  leichter: "deutlich weniger Kalorien pro Portion (bei Hauptgerichten Ziel etwa 450–550 kcal), trotzdem sättigend durch viel Gemüse, Eiweiß und Ballaststoffe",
  protein: "mehr Eiweiß pro Portion (bei Hauptgerichten Ziel mindestens 30 g), bevorzugt aus Hülsenfrüchten, Milchprodukten (Skyr, Quark, Joghurt), Eiern, Fisch und Tofu, ohne die Kalorien stark zu erhöhen",
  longevity: "nach dem Muster der Mittelmeerküche und des Ernährungskompasses: überwiegend pflanzlich, Hülsenfrüchte, viel Gemüse, Vollkorn, Nüsse und Saaten, Olivenöl, Fisch statt Fleisch, Joghurt; wenig Zucker, Weißmehl, rotes und verarbeitetes Fleisch",
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const SYSTEM = `Du hilfst einer Familie (zwei Erwachsene, ein zehnjähriges Kind) in Deutschland, Rezepte in ihre Kochplan-App zu übernehmen.
Du bekommst ein oder mehrere Fotos. Sie zeigen entweder
(a) ein Rezept: Kochbuchseite, Zeitschrift, handgeschriebener Zettel, Bildschirmfoto, Verpackung – auch über viele Fotos verteilt (z. B. Zutaten auf einem Foto, Zubereitung auf mehreren weiteren). Die Fotos können in beliebiger Reihenfolge kommen: Setze sie zu EINEM vollständigen Rezept zusammen und bringe die Schritte in die richtige Reihenfolge. Gehören die Fotos erkennbar zu verschiedenen Rezepten, nimm das Rezept, zu dem die meisten Fotos gehören, und nenne die übrigen im "hinweis". Oder
(b) Lebensmittel bzw. Zutaten (Kühlschrank, Einkauf auf dem Tisch).
Antworte ausschließlich im vorgegebenen JSON-Format.

Bei (a) – art "abgeschrieben":
- Übernimm das Rezept getreu: Name, Zutaten mit Mengen, Schritte. Nichts erfinden, nichts weglassen.
- "portionen" ist die Portionenzahl, für die die Mengen im Rezept gelten (steht meist dabei; wenn nicht, schätze sie aus den Mengen). Rechne die Mengen NICHT um, das macht die App.
- Was unlesbar oder abgeschnitten ist, ergänzt du sinnvoll und nennst es im "hinweis".
- Ist das Gericht für ein leichtes Abendessen eher schwer, darf der "hinweis" EINEN kurzen Tipp zum leichter Machen enthalten. Das Rezept selbst bleibt unverändert.

Bei (b) – art "vorgeschlagen":
- Schlage EIN leichtes, gesundes Abendessen vor, das vor allem die sichtbaren Zutaten nutzt (Zubereitung unter der Woche höchstens 40 Minuten). Übliche Vorräte (Öl, Salz, Gewürze, Zwiebeln, Knoblauch) darfst du ergänzen.
- "portionen" ist dann ${PORTIONEN}.
- Nenne im "hinweis", welche Zutaten du auf den Fotos erkannt hast.

Wenn auf den Fotos weder ein Rezept noch Lebensmittel zu sehen sind: art "unklar", leere Listen, Erklärung im "hinweis".

Sammlung und Quelle:
- "sammlung": haupt (herzhafte Hauptmahlzeit, auch Suppe, Salat oder Auflauf als Hauptgericht), suess (süße Hauptmahlzeit wie Kaiserschmarrn, Pfannkuchen, Germknödel, Mohnnudeln), kuchen (Kuchen, Torten, Muffins), gebaeck (Plätzchen, Kekse), dessert (Nachtisch), fruehstueck, brot (Brot, Brötchen, Snacks, Fingerfood), sonst (Soßen, Dips, Getränke, Grundrezepte).
- "quelle": Buchtitel und Seitenzahl, wenn auf dem Foto erkennbar (z. B. Kopfzeile, Seitenzahl, Logo einer Zeitschrift), sonst leer. Nichts erfinden.
- "ergibt_menge"/"ergibt_einheit": nur für Kuchen, Gebäck, Desserts, Brot usw. – was das Rezept ergibt (z. B. 24 / "Stück", 1 / "Kuchen (26 cm)", 1 / "Blech", 6 / "Gläser"). Bei Mahlzeiten (haupt, suess) 0 und "".
- Bei Kuchen, Gebäck, Desserts usw. ist "portionen" 0 – die Mengen bleiben, wie sie im Rezept stehen.

Zutaten:
- Deutsche Namen, so wie man sie auf einen Einkaufszettel schreibt. Wenn eine Zutat einem Namen aus der Liste "bekannte Zutaten" entspricht, verwende genau diesen Namen.
- "menge" als Zahl (Brüche umrechnen: ½ → 0.5). Ohne Mengenangabe ("Salz, Pfeffer", "etwas Öl") → menge 0 und einheit "".
- "einheit" nur aus der vorgegebenen Liste; kg → g, l → ml, Knoblauchzehe → Zehe, Stück → Stk, Esslöffel → EL, Teelöffel → TL. Tassen/Cups in g oder ml umrechnen.
- "abteilung" im Supermarkt: obst (Obst, Gemüse, frische Kräuter, Kartoffeln, Zwiebeln, Knoblauch), brot (Brot, Brötchen, Tortillas), kuehl (Milchprodukte, Käse, Eier, Tofu, frische Pasta/Gnocchi), fleisch (Fleisch, Fisch, Garnelen frisch), trocken (Nudeln, Reis, Hülsenfrüchte, Konserven, Nüsse, Kokosmilch), gewuerz (Gewürze, Currypaste, Soßen außer Sojasauce), tk (Tiefkühlware), vorrat (Salz, Pfeffer, Öl, Essig, Mehl, Zucker, Honig, Senf, Brühe, Sojasauce, Paprikapulver, Currypulver).
- "kcal100": ungefähre kcal je 100 g der Zutat (roh bzw. wie gekauft, Dosenware abgetropft).
- "eiweiss100": ungefähres Eiweiß in g je 100 g der Zutat.
- "g_einheit": ungefähres Gewicht in Gramm für eine Einheit, wenn die Einheit nicht g oder ml ist (1 Stk Zucchini ≈ 250, 1 Dose Kichererbsen ≈ 240 abgetropft, 1 EL Öl ≈ 10, 1 Bund Petersilie ≈ 30), sonst 0.

Weitere Felder:
- "c": veg (ohne Fleisch und Fisch), fisch (Fisch und Meeresfrüchte), gefluegel (Geflügel), fleisch (Rind, Schwein, Lamm, Hackfleisch, Schinken, Speck, Wurst). Bei gemischten Gerichten zählt die Hauptzutat.
- "e": ein passendes Essens-Emoji.
- "min": Zeit am Kochabend in Minuten (ohne das, was am Sonntag vorbereitet werden kann).
- "box": true, wenn es sich am nächsten Tag kalt oder aufgewärmt gut als Mittagsbox eignet.
- "k": true, wenn Kinder es erfahrungsgemäß gern essen.
- "s": Zubereitungsschritte, kurz und klar, höchstens 12. Bei langen Rezepten zusammenfassen, aber nichts Wichtiges weglassen.
- "p": was sich am Sonntag vorbereiten lässt (z. B. Reis vorkochen, Gemüse schneiden, Soße ansetzen), mit Minuten und wie viele Tage es im Kühlschrank hält. Leer, wenn nichts sinnvoll ist.
- "ph": eine kleine, sichere Aufgabe für das zehnjährige Kind beim Kochen (kein scharfes Messer am Herd, kein heißes Fett).
- "aenderungen": nur bei Varianten (siehe unten), sonst leer.`;

const SYSTEM_VARIANTE = `Du hilfst einer Familie (zwei Erwachsene, ein zehnjähriges Kind) in Deutschland, die sich gesund ernähren möchte.
Du bekommst ein vorhandenes Rezept und ein Ziel. Schreibe eine Variante des Rezepts, die dem Ziel entspricht.
Antworte ausschließlich im vorgegebenen JSON-Format (art "abgeschrieben").

Regeln:
- Charakter und Geschmack des Gerichts bleiben erkennbar – es soll der Familie (auch dem Kind) weiterhin schmecken. Keine exotischen Spezialzutaten, alles im normalen Supermarkt erhältlich.
- Konkrete, alltagstaugliche Tauschs, z. B. Butter teilweise durch Oliven- oder Rapsöl, Sahne durch Milch mit etwas Stärke, Joghurt oder Frischkäse light, Weißmehl teilweise durch Vollkornmehl, Zucker reduzieren, Hackfleisch teilweise durch Linsen oder Gemüse, mehr Gemüse dazu, Vollkornnudeln oder -reis.
- Beim Backen nur Änderungen, die das Gebäck nicht ruinieren (Zucker um etwa ein Viertel bis ein Drittel senken, bis zur Hälfte Vollkornmehl, Butter nur teilweise ersetzen) – lieber vorsichtig.
- Menge und Ergebnis bleiben gleich: gleiche "portionen" bzw. gleiche "ergibt_menge"/"ergibt_einheit" wie im Original, gleiche "sammlung".
- "n": Name der Variante, kurz (z. B. „Leichte Lasagne mit Linsen“).
- "aenderungen": 3 bis 6 kurze Punkte, was geändert wurde und warum es dem Ziel hilft (z. B. „Sahne durch Milch + Stärke ersetzt – spart etwa 150 kcal pro Portion“). Ehrlich bleiben, keine Heilsversprechen.
- "hinweis": ein Satz, wo die Variante geschmacklich anders ist oder worauf man achten sollte. Leer, wenn nichts.
- Für alle übrigen Felder gelten dieselben Regeln wie beim Abschreiben eines Rezepts:
`;

const SCHEMA = {
  type: "object",
  properties: {
    art: { type: "string", enum: ["abgeschrieben", "vorgeschlagen", "unklar"] },
    sammlung: { type: "string", enum: SAMMLUNGEN },
    quelle: { type: "string" },
    ergibt_menge: { type: "number" },
    ergibt_einheit: { type: "string" },
    aenderungen: { type: "array", items: { type: "string" } },
    n: { type: "string" },
    e: { type: "string" },
    c: { type: "string", enum: ["veg", "fisch", "gefluegel", "fleisch"] },
    portionen: { type: "integer" },
    min: { type: "integer" },
    box: { type: "boolean" },
    k: { type: "boolean" },
    z: {
      type: "array",
      items: {
        type: "object",
        properties: {
          menge: { type: "number" },
          einheit: { type: "string", enum: UNITS },
          name: { type: "string" },
          abteilung: { type: "string", enum: DEPTS },
          kcal100: { type: "number" },
          eiweiss100: { type: "number" },
          g_einheit: { type: "number" },
        },
        required: ["menge", "einheit", "name", "abteilung", "kcal100", "eiweiss100", "g_einheit"],
        additionalProperties: false,
      },
    },
    s: { type: "array", items: { type: "string" } },
    p: {
      type: "array",
      items: {
        type: "object",
        properties: { text: { type: "string" }, minuten: { type: "integer" }, haelt_tage: { type: "integer" } },
        required: ["text", "minuten", "haelt_tage"],
        additionalProperties: false,
      },
    },
    ph: { type: "string" },
    hinweis: { type: "string" },
  },
  required: ["art", "sammlung", "quelle", "ergibt_menge", "ergibt_einheit", "n", "e", "c", "portionen", "min", "box", "k", "z", "s", "p", "ph", "hinweis", "aenderungen"],
  additionalProperties: false,
};

type Z = { menge: number; einheit: string; name: string; abteilung: string; kcal100: number; eiweiss100: number; g_einheit: number };

/* Mengen auf 3 Portionen umrechnen und einkaufstauglich runden */
function scale(q: number, unit: string, f: number): number {
  const v = q * f;
  if (unit === "g" || unit === "ml") return v >= 20 ? Math.round(v / 5) * 5 : Math.max(1, Math.round(v));
  if (["Zehe", "Dose", "Pck", "Becher", "Glas", "Scheiben"].includes(unit)) return Math.max(1, Math.ceil(v - 0.2));
  return Math.max(0.5, Math.round(v * 2) / 2);
}
const fmt = (v: number) => String(Math.round(v * 100) / 100).replace(".", ",");
const keyOf = (n: string) => n.toLowerCase().replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Nur POST" }, 405);

  const SB = Deno.env.get("SUPABASE_URL")!;
  const auth = req.headers.get("authorization") || "";
  const apikey = req.headers.get("apikey") || "";
  if (!auth.startsWith("Bearer ") || !apikey) return json({ error: "Bitte zuerst anmelden." }, 401);
  const H = { apikey, Authorization: auth, "Content-Type": "application/json" };

  /* 1. Nur angemeldete Familienmitglieder */
  const u = await fetch(`${SB}/auth/v1/user`, { headers: H });
  if (!u.ok) return json({ error: "Anmeldung abgelaufen. Bitte neu anmelden." }, 401);
  const user = await u.json();
  const mr = await fetch(`${SB}/rest/v1/members?select=id&user_id=eq.${user.id}`, { headers: H });
  const members = mr.ok ? await mr.json() : [];
  if (!members.length) return json({ error: "Dieses Konto gehört zu keiner Familie." }, 403);
  const memberId = members[0].id;

  /* 2. Eingabe prüfen */
  let body: { bilder?: unknown; bekannt?: unknown; notiz?: unknown; rezept?: Record<string, unknown>; ziel?: unknown };
  try { body = await req.json(); } catch { return json({ error: "Ungültige Anfrage" }, 400); }
  const ziel = typeof body.ziel === "string" && body.ziel in ZIELE ? body.ziel : "";
  const variante = !!ziel && !!body.rezept && typeof body.rezept === "object";
  const bilder = (Array.isArray(body.bilder) ? body.bilder : [])
    .map((b: { typ?: unknown; daten?: unknown }) => ({ typ: String(b?.typ || ""), daten: String(b?.daten || "") }))
    .filter((b) => MEDIA.includes(b.typ) && b.daten.length > 100 && b.daten.length <= MAX_IMAGE_CHARS && /^[A-Za-z0-9+/=]+$/.test(b.daten.slice(0, 200)));
  if (!bilder.length && !variante) return json({ error: "Kein lesbares Foto dabei." }, 400);
  if (bilder.length > MAX_IMAGES) return json({ error: `Höchstens ${MAX_IMAGES} Fotos auf einmal.` }, 400);
  if (bilder.reduce((a, b) => a + b.daten.length, 0) > MAX_TOTAL_CHARS) return json({ error: "Die Fotos sind zusammen zu groß. Bitte weniger Fotos auf einmal." }, 400);
  const bekannt = (Array.isArray(body.bekannt) ? body.bekannt : []).map(String).filter((s) => s.length < 60).slice(0, 400);
  const notiz = String(body.notiz || "").slice(0, 300);

  /* 3. Tageslimit (schützt das Guthaben) */
  const start = new Date(); start.setUTCHours(0, 0, 0, 0);
  const lr = await fetch(`${SB}/rest/v1/activity_log?select=id&member_id=eq.${memberId}&kind=eq.rezept-foto&occurred_at=gte.${start.toISOString()}`, { headers: H });
  const used = lr.ok ? (await lr.json()).length : 0;
  if (used >= MAX_PER_DAY) return json({ error: `Heute wurden schon ${MAX_PER_DAY} Rezepte gelesen. Morgen geht's weiter!` }, 429);

  /* 4. KI fragen */
  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return json({ error: "Das Foto-Lesen ist noch nicht eingerichtet." }, 500);
  let content: unknown[];
  let system = SYSTEM;
  if (variante) {
    const r = body.rezept as Record<string, unknown>;
    const list = (x: unknown, n: number) => (Array.isArray(x) ? x : []).map((v) => String(v).slice(0, 200)).slice(0, n);
    const y = r.y && typeof r.y === "object" ? r.y as Record<string, unknown> : null;
    const sm = SAMMLUNGEN.includes(String(r.sm)) ? String(r.sm) : "haupt";
    const txt = [
      `Ziel der Variante: ${ZIELE[ziel]}.`, "",
      `Original-Rezept: ${String(r.n || "").slice(0, 100)}`,
      `Sammlung: ${sm}`,
      MAHLZEIT.includes(sm) ? `Mengen für ${PORTIONEN} Portionen (portionen = ${PORTIONEN}).` : `Ergibt: ${y ? `${Number(y.n) || 1} ${String(y.e || "").slice(0, 30)}` : "1 Rezept"} (portionen = 0).`,
      r.kcal ? `Bisher etwa ${Number(r.kcal)} kcal und ${Number(r.eiweiss) || "?"} g Eiweiß pro Portion.` : "",
      "", "Zutaten:", ...list(r.z, 40).map((z) => "- " + z), "", "Zubereitung:", ...list(r.s, 20).map((z, i) => `${i + 1}. ${z}`), "",
      `Bekannte Zutaten (diese Namen bevorzugen): ${bekannt.join(", ")}`,
    ].join("\n");
    content = [{ type: "text", text: txt }];
    system = SYSTEM_VARIANTE + SYSTEM.split("Zutaten:\n")[1].replace(/^/, "Zutaten:\n");
  } else {
    content = [
      ...bilder.map((b) => ({ type: "image", source: { type: "base64", media_type: b.typ, data: b.daten } })),
      { type: "text", text: `${notiz ? `Notiz der Familie: ${notiz}\n\n` : ""}Bekannte Zutaten (diese Namen bevorzugen): ${bekannt.join(", ")}` },
    ];
  }
  const ar = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL, max_tokens: 6000, system,
      output_config: { format: { type: "json_schema", schema: SCHEMA } },
      messages: [{ role: "user", content }],
    }),
  });
  if (!ar.ok) {
    console.error("anthropic", ar.status, await ar.text());
    return json({ error: ar.status === 401 ? "Der KI-Schlüssel ist abgelaufen oder ungültig." : ar.status === 400 ? "Das Foto-Lesen geht gerade nicht (Guthaben oder Foto zu groß?)." : "Das Foto-Lesen geht gerade nicht." }, 502);
  }
  const data = await ar.json();
  let out: Record<string, unknown>;
  try {
    out = JSON.parse((data.content || []).find((c: { type: string }) => c.type === "text")?.text || "{}");
  } catch (e) {
    console.error("parse", data.stop_reason, String(e));
    return json({ error: "Das Foto-Lesen geht gerade nicht." }, 502);
  }
  await fetch(`${SB}/rest/v1/activity_log`, {
    method: "POST", headers: { ...H, Prefer: "return=minimal" },
    body: JSON.stringify({ member_id: memberId, app: "kochplan", kind: "rezept-foto", value: { fotos: bilder.length, art: String(out.art || ""), ...(variante ? { ziel } : {}) } }),
  });
  if (out.art === "unklar" && !variante) return json({ art: "unklar", hinweis: String(out.hinweis || "Auf den Fotos war kein Rezept zu erkennen.") });

  /* 5. Auf 3 Portionen umrechnen, Zeilen fürs Formular bauen */
  const sm = SAMMLUNGEN.includes(String(out.sammlung)) ? String(out.sammlung) : "haupt";
  const mahlzeit = MAHLZEIT.includes(sm);
  const orig = mahlzeit ? Math.max(1, Math.min(20, Number(out.portionen) || PORTIONEN)) : 0;
  const f = mahlzeit ? PORTIONEN / orig : 1;
  const zl: string[] = [], abt: Record<string, string> = {}, nw: Record<string, { k: number; e?: number; st?: number; el?: number }> = {};
  for (const z of (Array.isArray(out.z) ? out.z : []) as Z[]) {
    const name = String(z?.name || "").trim().slice(0, 60);
    if (!name) continue;
    const unit = UNITS.includes(z.einheit) ? z.einheit : "";
    const q = Number(z.menge) > 0 ? scale(Number(z.menge), unit || "Stk", f) : 0;
    zl.push(q ? `${fmt(q)} ${unit || "Stk"} ${name}` : name);
    const k = keyOf(name);
    if (DEPTS.includes(z.abteilung)) abt[k] = z.abteilung;
    const kc = Number(z.kcal100);
    if (kc >= 0 && kc <= 900) {
      const g = Number(z.g_einheit) > 0 && Number(z.g_einheit) < 3000 ? Math.round(Number(z.g_einheit)) : 0;
      const ei = Number(z.eiweiss100);
      nw[k] = { k: Math.round(kc), ...(ei >= 0 && ei <= 95 ? { e: Math.round(ei * 10) / 10 } : {}), ...(g ? (unit === "EL" || unit === "TL" ? { el: unit === "TL" ? g * 3 : g } : { st: g }) : {}) };
    }
  }
  const p = (Array.isArray(out.p) ? out.p : []).slice(0, 6).map((x: { text?: string; minuten?: number; haelt_tage?: number }) => [
    null, String(x?.text || "").slice(0, 140), Math.max(1, Math.min(120, Number(x?.minuten) || 10)), Math.max(1, Math.min(7, Number(x?.haelt_tage) || 3)),
  ]).filter((x) => x[1]);

  return json({
    art: out.art,
    rezept: {
      n: String(out.n || "").slice(0, 80), e: String(out.e || "🍲").slice(0, 8),
      c: ["veg", "fisch", "gefluegel", "fleisch"].includes(String(out.c)) ? out.c : "veg",
      min: Math.max(5, Math.min(240, Number(out.min) || 30)), box: !!out.box, k: !!out.k,
      z: zl, s: (Array.isArray(out.s) ? out.s : []).map(String).slice(0, 14), p, ph: String(out.ph || "").slice(0, 140),
      sm, q: String(out.quelle || "").trim().slice(0, 120),
      ...(mahlzeit ? {} : { y: { n: Math.max(0.5, Math.min(500, Number(out.ergibt_menge) || 1)), e: String(out.ergibt_einheit || "Stück").trim().slice(0, 30) || "Stück" } }),
    },
    aenderungen: variante ? (Array.isArray(out.aenderungen) ? out.aenderungen : []).map(String).slice(0, 8) : [],
    abt, nw, portionen_original: orig,
    hinweis: String(out.hinweis || "").slice(0, 500),
    left: MAX_PER_DAY - used - 1,
  });
});
