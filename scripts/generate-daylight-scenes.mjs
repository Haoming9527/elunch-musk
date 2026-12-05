/**
 * Make composition-matched daylight edits of the original landing photographs.
 * Run: node --env-file=.env scripts/generate-daylight-scenes.mjs
 * Requires GEMINI_API_KEY. Existing originals are never overwritten.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const directory = new URL("../client/public/landing/", import.meta.url);
const key = process.env.GEMINI_API_KEY;
if (!key) throw new Error("GEMINI_API_KEY is required.");
const model = "gemini-3.1-flash-image";
const instructions = `Perform a precise photographic image EDIT of the FIRST supplied image, not a redesign or a new composition.
Produce the exact same scene, same subject identity, camera position, framing, object positions, scale, pose, clothes and food.
Convert this dark nighttime kitchen photograph into a genuinely bright, elegant DAYLIGHT photograph.
The room itself must change to a sunlit premium kitchen: warm ivory plaster / light limestone backsplash, pale natural oak shelves, warm off-white cabinet fronts, and a lightly toned natural counter. Keep the existing architecture and every object in its original position.
Light the scene with broad soft morning window light from camera left and realistic bounced daylight. Maintain dimensional shadows, natural skin texture, richly green broccoli and appetising food colours. Use a premium editorial food-photography look with balanced contrast and no clipped highlights. The entire kitchen should feel naturally light, airy, clean and expensive.
Preserve the recognisable face, white chef hat, beige shirt and charcoal apron exactly when present. Do not replace the person. Keep all hands, dishes, ingredients and equipment precisely where they are in the first image, so this can be swapped with the original in an animation.
NO white foreground overlays, fog, haze, white vignette, text, logos, borders, graphic effects, UI, or added objects. Keep a full-bleed landscape 16:9 photographic image.
If a SECOND image is supplied, use it ONLY as a reference for the daylight kitchen materials, lighting and colour palette. The composition must remain that of the FIRST image.`;

async function generate(name, reference) {
  const source = await readFile(new URL(`${name}.png`, directory));
  const parts = [
    { inlineData: { mimeType: "image/png", data: source.toString("base64") } },
    ...(reference ? [{ inlineData: { mimeType: "image/png", data: reference.toString("base64") } }] : []),
    { text: instructions },
  ];
  console.log(`Generating ${name}-light.png…`);
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: "16:9", imageSize: "1K" } } }),
    signal: AbortSignal.timeout(180_000),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(`${name}: ${result.error?.message ?? response.status}`);
  const outputParts = result.candidates?.[0]?.content?.parts ?? [];
  const image = outputParts.find(part => part.inlineData?.mimeType?.startsWith("image/"));
  if (!image) throw new Error(`${name}: No image returned. ${outputParts.map(part => part.text ?? "").join(" ")}`);
  const bytes = Buffer.from(image.inlineData.data, "base64");
  const destination = new URL(`${name}-light.png`, directory);
  await writeFile(destination, bytes);
  console.log(`Saved ${fileURLToPath(destination)}`);
  return bytes;
}

const daylightReference = await generate("scene1-groceries");
await Promise.all([
  generate("scene2-sear", daylightReference),
  generate("scene3-reveal", daylightReference),
]);
