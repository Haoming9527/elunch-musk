/** Generate the Salt Bae-inspired interlude. Run with node --env-file=.env. */
import { readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const assets = new URL("client/public/landing/", root);
const key = process.env.GEMINI_API_KEY;
if (!key) throw new Error("GEMINI_API_KEY is required.");

async function edit(references, prompt, output) {
  const images = await Promise.all(references.map(async reference => ({ inlineData: { mimeType: "image/png", data: (await readFile(reference)).toString("base64") } })));
  console.log(`Generating ${output}…`);
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ role: "user", parts: [...images, { text: prompt }] }], generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: "16:9", imageSize: "1K" } } }),
    signal: AbortSignal.timeout(180_000),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message ?? `Image request failed: ${response.status}`);
  const parts = result.candidates?.[0]?.content?.parts ?? [];
  const image = parts.find(part => part.inlineData?.mimeType?.startsWith("image/"));
  if (!image) throw new Error(parts.map(part => part.text ?? "").join(" ") || "No image returned");
  await writeFile(new URL(output, assets), Buffer.from(image.inlineData.data, "base64"));
  console.log(`Saved ${output}`);
}

await edit([
  new URL("scene3-reveal.png", assets),
  new URL("salt-bae.png", root),
], `Create a photorealistic 16:9 continuation of the cooking story in the FIRST reference image.
The person must be ELON MUSK with exactly the recognisable clean-shaven face and identity from the FIRST reference, now performing the iconic raised-elbow salt-sprinkling pose in the SECOND reference. The second reference is ONLY for the pose, wrist gesture and falling salt. Replace Salt Bae's entire face with Elon Musk's face. No moustache, beard or Salt Bae facial features.
Keep the first reference's beige T-shirt, charcoal cooking apron and luxury dark kitchen. No chef hat in this scene: show Elon's own short hair. Add small round tinted sunglasses worn slightly low so his features and eyes remain recognisable. His right elbow is bent, forearm raised at the left side of his face, fingers pinching salt, wrist dramatically bent downward. Frozen crystal grains trickle over the forearm in a graceful cascade onto a pan of golden chicken and broccoli in the bottom third. Anatomically natural hands and fingers.
Place him centrally, with his face in the upper middle-right, plenty of clean darker kitchen space at the lower left for website captions. Medium-wide waist-up composition, not a face close-up. The pan must be clearly visible. Match the first reference's warm amber key light, restrained teal rim light and realistic premium food-photography look. A playful confident expression, a cinematic finishing flourish.
Full-bleed photograph. NO text, logos, UI, graphic overlays, borders, fog or white vignette.`, "scene-season.png");

await edit([
  new URL("scene-season.png", assets),
  new URL("scene1-groceries-light.png", assets),
], `Edit the FIRST image into its bright DAYLIGHT version. Preserve the exact composition, Elon Musk identity, round sunglasses, arm and hand pose, falling salt, clothing, pan, food and every object position. Use the SECOND image only as the reference for the same sunny premium kitchen: warm ivory plaster, pale oak shelves, limestone backsplash and off-white cabinetry. Broad natural morning window light from camera left, soft realistic shadows, clear luminous skin and appetising food. Retain photographic contrast and depth. The kitchen itself must be bright, not a white layer over the photo. No text, UI, borders, haze, fog, washed-out overlay or vignette. Output the same full-bleed 16:9 photograph.`, "scene-season-light.png");
