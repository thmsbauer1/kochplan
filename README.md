# Kochplan

Essensplanung der Familie: Wochenplan, Einkaufszettel, Sonntags-Vorbereitung, „Heute“-Ansicht und eigene Rezepte.
Läuft unter `https://thmsbauer1.github.io/kochplan/`. Anmeldung mit dem eigenen Konto des Familienspeichers (wie Lern-Match, Spürnase, Lernweg).

## Wochenrhythmus

- **Do/Fr – planen:** Kochtage an- und abwählen (Mo–Fr vorbelegt, Wochenende flexibel), „Woche vorschlagen“, einzelne Tage tauschen. Ab Donnerstag zeigt die App automatisch die nächste Woche.
- **Philip wählt:** Er sucht für einen Tag eins von drei kinderfreundlichen Gerichten aus (⭐, bleibt beim Neu-Mischen).
- **Sa – einkaufen:** Zettel nach REWE-Abteilungen, gemeinsam abhaken (Abgleich alle 10 Sekunden), Vorrat prüfen, Extras dazuschreiben. „Teilen/kopieren“ für Picnic oder WhatsApp.
- **So – vorbereiten:** Was sich vorbereiten lässt, zusammengefasst (z. B. Reis für zwei Gerichte auf einmal). Was nicht bis zum Kochtag hält, steht unter „Unter der Woche“.
- **Abends – Heute:** Rezept mit Mengen, Philips Job (Kochmützen), Bewertung 👍/👎.

## Vorschläge

Jeder Kochtag bekommt das Gericht mit der besten Passung: gemeinsame frische Zutaten mit dem Rest der Woche, Mischung (gut die Hälfte vegetarisch, etwa ein Drittel Fisch/Garnelen, höchstens einmal Geflügel), verschiedene Arten (nicht zwei Currys), unter der Woche höchstens 40 Minuten, keine Gerichte der letzten zwei Wochen, eure Bewertungen. Gerichte mit zwei oder mehr 👎 werden nicht mehr vorgeschlagen.

- **Wie viel kochen (je Kochtag):** 👥 Personen am Tisch (z. B. Gäste), 🍱 Mittagsboxen für den nächsten Tag, ❄️ Portionen für später (einfrieren oder für eine andere Variante). Einkaufszettel, Vorbereiten und Heute rechnen mit; in jedem Rezept lässt sich die Personenzahl zum Hochrechnen einstellen.
- **„+ Hähnchen für 2“:** einige vegetarische Gerichte haben einen Zusatz für die Fleischesser.

## Dateien

- `index.html` – die App
- `rezepte.js` – Grundstock (45 Gerichte, Mengen für 3 Portionen). Format steht oben in der Datei.
- `thermomix.js` – Eignung und TM7-Schritte für die 45 Grundstock-Gerichte. Format steht oben in der Datei.
- `naehrwerte.js` – ungefähre kcal je 100 g der Zutaten. Daraus rechnet die App kcal je Portion und je 100 g fertiges Gericht (Einschätzung, etwa ±15 %). Eltern sehen die Kalorien, Philip nicht.
- `familie-sync.js` – Anmeldung, in allen Repos gleich

## Rezeptsammlung

Neben Hauptgerichten gibt es Sammlungen für süße Hauptgerichte, Kuchen & Torten, Plätzchen & Kekse, Desserts, Frühstück, Brot & Snacks und Sonstiges.
Automatisch vorgeschlagen werden nur Hauptgerichte (außer sie sind mit „🚫 Nicht vorschlagen“ markiert). Süße Hauptgerichte lassen sich von Hand einplanen.
Kuchen, Plätzchen usw. behalten ihre Originalmengen („ergibt 40 Stück“) und lassen sich mit Faktor als „Extra“ auf den Einkaufszettel setzen. Jedes Rezept kann eine Quelle haben (Buch, Seite) – die Suche findet auch Buchtitel.

## Gesundheit und Themenwochen (nur Elternansicht)

- Je Rezept: Eiweiß, Gemüse (g je Portion), Hülsenfrüchte, Vollkorn, Nüsse/Olivenöl, Fisch, Fleisch/Wurst, viel Butter/Sahne und Longevity-Punkte (0–5). Werte sind Schätzungen aus den Zutaten (`naehrwerte.js`, jetzt mit Eiweiß je 100 g).
- Thema je Woche: ⚖️ Ausgewogen (DGE), 🪶 Leicht & Abnehmen, 💪 Proteinreich, 🌿 Longevity (Ernährungskompass / Mittelmeerküche). Das Thema steuert die Vorschläge.
- Wochen-Check nach den DGE-Empfehlungen 2024: Hülsenfrüchte mind. 1×, Fisch 1–2×, Fleisch höchstens 300 g, Gemüse, Vollkorn, Eiweiß.
- „✨ Variante erstellen“ im Rezept: Claude schreibt das Rezept gesünder, leichter, eiweißreicher oder nach Longevity-Muster um und erklärt die Änderungen; die Variante wird als neues Rezept gespeichert und mit dem Original verknüpft.

## Rezept aus Fotos

Unter Rezepte → „📷 Foto“ (oder im Formular „Eigenes Rezept“): bis zu 10 Fotos (Reihenfolge egal) von einer Kochbuchseite, einem Zettel oder einem Bildschirmfoto – oder von Zutaten, dann gibt es einen Vorschlag.
Die Edge Function `rezept-foto` (Quelltext in `supabase/functions/rezept-foto/`) liest die Fotos mit Claude, rechnet auf 3 Portionen um und liefert Abteilung, ungefähre kcal und Eiweiß je Zutat, erkennt Sammlung, Quelle (Buch/Seite) und bei Gebäck die Stückzahl. Mit `ziel` statt Fotos schreibt sie Varianten.
Das Formular wird vorausgefüllt und erst nach dem Prüfen gespeichert. Nur für angemeldete Familienmitglieder, höchstens 100 erfolgreiche Lesungen am Tag je Person (Schutz gegen Dauerschleifen).
Nutzt das Secret `ANTHROPIC_API_KEY` im Familienspeicher (derselbe Schlüssel wie der Rechtschreib-Tie-Break).

## Thermomix (TM7)

Jedes Rezept kann eine Einstufung haben: **komplett** (Hauptgericht samt Soße gart im Thermomix, Reis oder Nudeln dürfen nebenbei garen), **teilweise** (z. B. Teig, Soße, Reis) oder **nicht geeignet**, dazu eine kurze Begründung.
Filter gibt es unter Rezepte und in der Gerichtsauswahl. Im Rezept und unter „Heute“ schaltet man zwischen „Klassisch“ und „🌀 Thermomix“ um.

- Grundstock: Daten in `thermomix.js`. Eigene Rezepte: Feld `tm` in `meal_recipes.data` (`v`, `g`, `min`, `s`, `h`).
- Schritte sind Text mit Einstellungen in Klammern: `Zwiebel zerkleinern [5 Sek / Stufe 5]`. Unter „Bearbeiten“ lassen sie sich anpassen.
- „Thermomix-Fassung erstellen“ (Eltern, eigene Rezepte): Die Edge Function `rezept-foto` mit `ziel: "thermomix"` schreibt die Schritte um. Die Gerätegrenzen aus der Gebrauchsanleitung stehen in der Anweisung, Temperatur und Stufe werden im Code zusätzlich begrenzt. Zählt zum selben Tageslimit.
- Neue Rezepte aus Fotos und Varianten bekommen die Einstufung automatisch, die Schritte auf Knopfdruck.
- Die Einstellungen sind Vorschläge und nicht am Gerät getestet.
- „📋 Für Cookidoo kopieren“ (Eltern, im Rezept) liefert Name, Zutaten und Schritte in Thermomix-Schreibweise zum Einfügen unter „Meine Kreationen“. Rezepte mit Buchquelle und deren Varianten sind ausgenommen, weil Cookidoo die Rechte am Rezept verlangt.
- `rezept/pilzrisotto/` ist eine öffentliche Testseite mit Rezeptdaten (schema.org/Recipe). Der Link-Import in Cookidoo hat sie im Test am 27.12.2026 abgelehnt, laut Vorwerk nimmt er nur ausgewählte Partnerseiten an.

## Gerichte aus Cookidoo

- Rezepte → „📗 Cookidoo“: geteilten Link einfügen (auch mehrere auf einmal, sie kommen nacheinander dran). Gespeichert werden Name, Link (`cd`) und das, was die Familie einträgt: Kategorie, Zeit, Portionen (`por`), Zutaten für den Einkauf.
- Die App ruft Cookidoo nicht ab, die Nutzungsbedingungen erlauben das Herunterladen nur auf den vorgesehenen Wegen. Die Schritte bleiben dort, die App öffnet das Original.
- „📷 Screenshots der Zutaten einlesen“ (bis zu 5): Die Edge Function `rezept-zutaten` liest aus eigenen Screenshots Zutaten, Portionen und Gesamtzeit, keine Zubereitung. Die Bilder werden im Familienspeicher nicht abgelegt.
- „Ohne Screenshot: Zutaten schätzen lassen“ (Eltern): Dieselbe Funktion schätzt typische Zutaten nur aus dem Namen. Bis zum Haken „Mit Cookidoo verglichen“ sind sie als geschätzt markiert (`est`). Zählt zum Tageslimit von `rezept-foto`.
- Mengen gelten für `por` Portionen. Eingekauft wird mindestens die ganze Rezeptmenge, erst bei mehr Essern wird hochgerechnet (`facOf`).
- Neue Cookidoo-Hauptgerichte kommen bei „Woche vorschlagen“ zuerst dran, bis sie einmal eingeplant waren. Ohne Zutaten zeigt die App keine Kalorien, und der Einkaufszettel weist darauf hin.
- `?cd=<Link oder geteilter Text>` öffnet direkt das Formular (Grundlage für einen Kurzbefehl).

## Familienspeicher (Supabase)

- `meal_weeks` – Wochenplan je Familie und Woche (Montag). Jeder Eintrag (Tag, Häkchen) hat einen Zeitstempel; beim Abgleich gewinnt je Eintrag der neuere. So können zwei Handys gleichzeitig abhaken.
- `meal_recipes` – eigene Rezepte (alle aus der Familie dürfen anlegen und ändern; löschen Ersteller oder Eltern)
- `meal_ratings` – 👍/👎 je Mitglied und Gericht

Ohne Anmeldung läuft alles nur auf dem Handy. Nach der Anmeldung wird der lokale Plan in den Familienspeicher übernommen.
