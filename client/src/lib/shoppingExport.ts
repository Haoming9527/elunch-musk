import type { GroceryItem } from "@elunch/shared";

function capitalizeName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function formatQty(quantity: number | null, unit: string): string {
  const u = unit.trim();
  if (quantity === null) return u;
  const rounded = Number(quantity.toFixed(2));
  return u ? `${rounded} ${u}` : `${rounded}`;
}

export function formatShoppingListText(
  items: GroceryItem[],
  estimatedTotalSgd: number,
  matchedCount: number,
): string {
  const lines: string[] = ["🛒 E-lunch Musk — Shopping List", ""];
  for (const item of items) {
    const name = capitalizeName(item.name);
    const qty = formatQty(item.quantity, item.unit);
    const price =
      item.catalogMatch?.bestPriceSgd != null
        ? ` (~S$${item.catalogMatch.bestPriceSgd.toFixed(2)}${
            item.catalogMatch.bestVendorLabel
              ? ` · ${item.catalogMatch.bestVendorLabel}`
              : ""
          })`
        : "";
    lines.push(`☐ ${name}${qty ? ` — ${qty}` : ""}${price}`);
  }
  if (matchedCount > 0 && estimatedTotalSgd > 0) {
    lines.push("", `Est. total: S$${estimatedTotalSgd.toFixed(2)}`);
  }
  return lines.join("\n");
}

export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/**
 * Renders the skeuomorphic pen-and-paper notepad shopping list directly to a
 * 2x Retina PNG Blob using Canvas 2D (immune to CSS color-space issues).
 */
export async function renderShoppingListPng(
  items: GroceryItem[],
  estimatedTotalSgd: number,
  matchedCount: number,
): Promise<Blob> {
  const scale = 2;
  const width = 440;
  const headerHeight = 84;
  const lineHeight = 36;
  const minRows = Math.max(items.length + 1, 6);
  const footerHeight = 52;
  const height = headerHeight + minRows * lineHeight + footerHeight;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }
  ctx.scale(scale, scale);

  // Paper base (warm cream notepad)
  ctx.fillStyle = "#fffdf2";
  ctx.fillRect(0, 0, width, height);

  // Top dark kraft/leatherette notepad binding
  ctx.fillStyle = "#2b2118";
  ctx.fillRect(0, 0, width, 28);

  // Spiral binding rings
  const ringCount = 9;
  const ringSpacing = (width - 64) / (ringCount - 1);
  for (let i = 0; i < ringCount; i += 1) {
    const x = 32 + i * ringSpacing;
    // Punched hole
    ctx.fillStyle = "#d6ccb2";
    ctx.beginPath();
    ctx.arc(x, 36, 5, 0, Math.PI * 2);
    ctx.fill();
    // Metallic wire loop
    ctx.strokeStyle = "#9ca3af";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 2, 12);
    ctx.quadraticCurveTo(x - 6, 24, x - 1, 36);
    ctx.stroke();
  }

  // Ruled horizontal blue lines
  ctx.strokeStyle = "#cde0f5";
  ctx.lineWidth = 1;
  for (let y = headerHeight; y < height - 16; y += lineHeight) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Classic red vertical margin line
  const marginX = 52;
  ctx.strokeStyle = "#f2a0a0";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX, 28);
  ctx.lineTo(marginX, height);
  ctx.stroke();

  // Header title
  ctx.fillStyle = "#1e293b";
  ctx.font = '700 20px "Bradley Hand", "Segoe Print", "Chalkboard SE", Georgia, serif';
  ctx.fillText("Shopping List", marginX + 14, 68);

  // Item count + date on right
  ctx.fillStyle = "#64748b";
  ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const countLabel = `${items.length} ${items.length === 1 ? "item" : "items"}`;
  const countWidth = ctx.measureText(countLabel).width;
  ctx.fillText(countLabel, width - 20 - countWidth, 66);

  // List rows
  items.forEach((item, index) => {
    const baselineY = headerHeight + index * lineHeight + 25;

    // Bullet dot in margin
    ctx.fillStyle = "#059669";
    ctx.beginPath();
    ctx.arc(marginX - 16, baselineY - 5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Item name + quantity
    const name = capitalizeName(item.name);
    const qty = formatQty(item.quantity, item.unit);
    ctx.fillStyle = "#1e293b";
    ctx.font = '600 15px "Bradley Hand", "Segoe Print", "Chalkboard SE", Georgia, serif';
    const label = qty ? `${name} — ${qty}` : name;
    ctx.fillText(label, marginX + 14, baselineY, width - marginX - 110);

    // Optional price on right
    if (item.catalogMatch?.bestPriceSgd != null) {
      const priceStr = `~S$${item.catalogMatch.bestPriceSgd.toFixed(2)}`;
      ctx.fillStyle = "#047857";
      ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const pw = ctx.measureText(priceStr).width;
      ctx.fillText(priceStr, width - 20 - pw, baselineY - 1);
    }
  });

  // Footer
  const footerY = height - 20;
  ctx.fillStyle = "#64748b";
  ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("E-lunch Musk", marginX + 14, footerY);

  if (matchedCount > 0 && estimatedTotalSgd > 0) {
    const totalStr = `Est. Total: S$${estimatedTotalSgd.toFixed(2)}`;
    ctx.fillStyle = "#047857";
    ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    const tw = ctx.measureText(totalStr).width;
    ctx.fillText(totalStr, width - 20 - tw, footerY);
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Failed to encode PNG"));
      }
    }, "image/png");
  });
}
