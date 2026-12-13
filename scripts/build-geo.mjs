// precomputes the airmail map so no geo library ships at runtime.
// writes src/data/world.json: projected country outlines (110m), graticule, and a
// point per country (ISO alpha-2) from the more detailed 50m set so small countries exist too.
// usage: node scripts/build-geo.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { geoNaturalEarth1, geoPath, geoGraticule10, geoArea, geoCentroid } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const countries = require("i18n-iso-countries");
const load = (f) => JSON.parse(readFileSync(require.resolve(`world-atlas/${f}`), "utf8"));

const W = 1000;
const H = 500;

const t110 = load("countries-110m.json");
const t50 = load("countries-50m.json");
const fc110 = feature(t110, t110.objects.countries);
const fc50 = feature(t50, t50.objects.countries);

// no antarctica: it eats space and nobody is writing from there (probably)
const keep = (f) => f.id !== "010" && f.properties?.name !== "Antarctica";
fc110.features = fc110.features.filter(keep);
fc50.features = fc50.features.filter(keep);

const projection = geoNaturalEarth1().fitExtent([[8, 8], [W - 8, H - 8]], fc110);
const path = geoPath(projection);
// whole pixels are plenty for a hand-drawn map, and keep the html small
const round = (d) => d?.replace(/(\d+)\.\d+/g, "$1") ?? "";

const numToAlpha = {};
for (const a2 of Object.keys(countries.getAlpha2Codes())) {
  const n = countries.alpha2ToNumeric(a2);
  if (n) numToAlpha[String(n).padStart(3, "0")] = a2;
}

const outline = fc110.features.map((f) => ({ id: numToAlpha[f.id] ?? null, d: round(path(f)) })).filter((c) => c.d);

// a point inside each country: centroid of its biggest polygon (so france isn't in the atlantic)
const points = {};
for (const f of fc50.features) {
  const a2 = numToAlpha[f.id];
  if (!a2) continue;
  let target = f;
  if (f.geometry?.type === "MultiPolygon") {
    let best = 0;
    for (const coords of f.geometry.coordinates) {
      const g = { type: "Feature", geometry: { type: "Polygon", coordinates: coords } };
      const a = geoArea(g);
      if (a > best) {
        best = a;
        target = g;
      }
    }
  }
  const p = projection(geoCentroid(target));
  if (p && Number.isFinite(p[0])) points[a2] = [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
}

const graticule = round(path(geoGraticule10()));
const sphere = round(path({ type: "Sphere" }));

mkdirSync("src/data", { recursive: true });
writeFileSync("src/data/world.json", JSON.stringify({ width: W, height: H, sphere, graticule, countries: outline, points }));
console.log(`countries ${outline.length}, points ${Object.keys(points).length}, IN at ${points.IN}, SG at ${points.SG}`);
