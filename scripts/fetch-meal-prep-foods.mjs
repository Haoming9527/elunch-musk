#!/usr/bin/env node
/**
 * Fetch an extensive meal-prep food catalog using Exa Search API (https://api.exa.ai/search):
 *   1. Vendor listings & SGD prices across FairPrice, Shopee SG, Lazada SG, and RedMart
 *   2. Macros (carbs, fat, protein) via Exa nutrition search (nutritionvalue.org / fatsecret.com / myfooddata.com)
 *
 * Usage:
 *   node scripts/fetch-meal-prep-foods.mjs
 *   node scripts/fetch-meal-prep-foods.mjs --macros-only
 *   node scripts/fetch-meal-prep-foods.mjs --category proteins --limit 3
 *   node scripts/fetch-meal-prep-foods.mjs --vendors fairprice,redmart --dry-run
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

const VENDORS = {
  fairprice: {
    label: 'NTUC FairPrice',
    domains: ['fairprice.com.sg'],
    searchUrl: (q) => `https://www.fairprice.com.sg/search?query=${encodeURIComponent(q)}`,
  },
  shopee: {
    label: 'Shopee SG',
    domains: ['shopee.sg'],
    searchUrl: (q) => `https://shopee.sg/search?keyword=${encodeURIComponent(q)}`,
  },
  lazada: {
    label: 'Lazada SG',
    domains: ['lazada.sg'],
    searchUrl: (q) => `https://www.lazada.sg/catalog/?q=${encodeURIComponent(q)}`,
  },
  redmart: {
    label: 'RedMart',
    domains: ['redmart.lazada.sg', 'lazada.sg/shop/redmart'],
    searchUrl: (q) => `https://redmart.lazada.sg/catalog/?q=${encodeURIComponent(q)}`,
  },
};

const MEAL_PREP_CATALOG = {
  proteins: [
    'boneless chicken breast',
    'boneless chicken thigh',
    'salmon fillet',
    'fresh eggs',
    'firm tofu',
    'lean minced pork',
    'lean minced beef',
    'frozen prawns',
    'canned tuna in water',
    'greek yogurt plain',
    'tempeh',
    'edamame',
  ],
  carbs: [
    'jasmine rice',
    'brown rice',
    'rolled oats',
    'quinoa',
    'spaghetti pasta',
    'soba noodles',
    'udon noodles',
    'sweet potato',
    'wholemeal bread',
    'russet potatoes',
  ],
  vegetables: [
    'broccoli',
    'baby spinach',
    'xiao bai cai bok choy',
    'carrots',
    'bell pepper capsicum',
    'cherry tomatoes',
    'shiitake mushrooms',
    'yellow onion',
    'garlic',
    'scallions spring onion',
    'fresh ginger',
    'frozen mixed vegetables',
    'edamame',
    'cucumber',
  ],
  pantry: [
    'light soy sauce',
    'dark soy sauce',
    'sesame oil',
    'extra virgin olive oil',
    'oyster sauce',
    'miso paste',
    'canned chopped tomatoes',
    'coconut milk',
    'chicken stock',
    'honey',
    'garlic powder',
    'black pepper',
    'chili flakes',
    'apple cider vinegar',
  ],
  fruits_snacks: [
    'bananas',
    'blueberries',
    'apples',
    'avocado',
    'raw almonds',
    'chia seeds',
    'peanut butter',
  ],
};

function parseArgs(argv) {
  const args = {
    vendors: Object.keys(VENDORS),
    category: null,
    limit: Infinity,
    numResults: 5,
    includeMacros: true,
    macrosOnly: false,
    normalizeOnly: false,
    dryRun: false,
    out: path.join(ROOT_DIR, 'data', 'meal-prep-foods.json'),
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--vendors' && argv[i + 1]) {
      args.vendors = argv[++i]
        .split(',')
        .map((v) => v.trim().toLowerCase())
        .filter((v) => v in VENDORS);
    } else if (arg === '--category' && argv[i + 1]) {
      args.category = argv[++i].trim().toLowerCase();
    } else if (arg === '--limit' && argv[i + 1]) {
      args.limit = Math.max(1, Number.parseInt(argv[++i], 10));
    } else if (arg === '--num-results' && argv[i + 1]) {
      args.numResults = Math.min(20, Math.max(1, Number.parseInt(argv[++i], 10)));
    } else if (arg === '--no-macros') {
      args.includeMacros = false;
    } else if (arg === '--macros-only') {
      args.macrosOnly = true;
    } else if (arg === '--normalize-only') {
      args.normalizeOnly = true;
    } else if (arg === '--dry-run') {
      args.dryRun = true;
    } else if (arg === '--out' && argv[i + 1]) {
      args.out = path.resolve(ROOT_DIR, argv[++i]);
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    }
  }
  return args;
}

function printHelp() {
  console.log(`
Fetch Meal-Prep Foods (Exa Search API)

Options:
  --vendors <list>       Comma-separated: fairprice,shopee,lazada,redmart
  --category <name>      One of: ${Object.keys(MEAL_PREP_CATALOG).join(', ')}
  --limit <n>            Max number of ingredients to process
  --num-results <n>      Exa results per vendor per ingredient (default: 5, max: 20)
  --macros-only          Enrich existing --out JSON with Exa carbs/fat/protein only
  --normalize-only       Compute pricePer100gSgd on existing --out JSON (no API calls)
  --no-macros            Skip carbs/fat/protein macro lookup
  --dry-run              Print planned queries without calling external APIs
  --out <path>           Output JSON path (default: data/meal-prep-foods.json)
  -h, --help             Show this help
`);
}

async function loadEnvFile(envPath) {
  try {
    const raw = await fs.readFile(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  } catch {
    // .env is optional if environment variable is already exported
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function computePricePer100(priceSgd, weight) {
  if (priceSgd == null || !weight) {
    return { weightGramsOrMl: null, pricePer100gSgd: null, priceUnit: null };
  }
  const m = String(weight).trim().match(/^(\d+(?:\.\d+)?)\s*(kg|g|ml|l)$/i);
  if (!m) {
    return { weightGramsOrMl: null, pricePer100gSgd: null, priceUnit: null };
  }
  const value = Number.parseFloat(m[1]);
  const unit = m[2].toLowerCase();
  if (!Number.isFinite(value) || value <= 0) {
    return { weightGramsOrMl: null, pricePer100gSgd: null, priceUnit: null };
  }

  const baseAmount = unit === 'kg' || unit === 'l' ? value * 1000 : value;
  const pricePer100 = Math.round(((priceSgd / baseAmount) * 100) * 100) / 100;
  const priceUnit = unit === 'ml' || unit === 'l' ? '100ml' : '100g';

  return {
    weightGramsOrMl: Math.round(baseAmount * 100) / 100,
    pricePer100gSgd: pricePer100,
    priceUnit,
  };
}

function extractPriceAndWeight(text) {
  if (!text) return { price: null, originalPrice: null, pricesFound: [], weight: null };
  const priceMatches = [...text.matchAll(/(?:S?\$)\s*(\d+(?:\.\d{1,2})?)/g)].map((m) =>
    Number.parseFloat(m[1])
  );
  const uniquePrices = [...new Set(priceMatches.filter((n) => Number.isFinite(n) && n > 0))];
  const weightMatch = text.match(/\b(\d+(?:\.\d+)?\s*(?:kg|g|ml|l|pcs|pack|s))\b/i);

  return {
    price: uniquePrices[0] ?? null,
    originalPrice: uniquePrices.length > 1 ? uniquePrices[1] : null,
    pricesFound: uniquePrices,
    weight: weightMatch ? weightMatch[1] : null,
  };
}

async function searchExaVendor({ apiKey, ingredient, vendorKey, numResults }) {
  const vendor = VENDORS[vendorKey];
  const body = {
    query: `${ingredient} grocery buy Singapore`,
    type: 'auto',
    numResults,
    includeDomains: vendor.domains,
    contents: {
      text: {
        maxCharacters: 1500,
      },
    },
  };

  const res = await fetch('https://api.exa.ai/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Exa API ${res.status} (${vendorKey} / ${ingredient}): ${errText}`);
  }

  const data = await res.json();
  const results = Array.isArray(data.results) ? data.results : [];

  return results.map((item) => {
    const parsed = extractPriceAndWeight(item.text);
    const normalized = computePricePer100(parsed.price, parsed.weight);
    return {
      title: item.title || null,
      url: item.url,
      priceSgd: parsed.price,
      originalPriceSgd: parsed.originalPrice,
      weight: parsed.weight,
      ...normalized,
    };
  });
}

function parseMacrosFromText(text) {
  if (!text) return null;

  const num = (re) => {
    const m = text.match(re);
    if (!m) return null;
    const v = Number.parseFloat(m[1]);
    return Number.isFinite(v) ? v : null;
  };

  const servingG =
    num(/Serving size\s*\*?\s*\|\s*(\d+(?:\.\d+)?)\s*\|\s*g/i) ??
    num(/Portion Size\s*\|\s*(\d+(?:\.\d+)?)\s*g/i) ??
    num(/per\s+(\d+(?:\.\d+)?)\s*g/i) ??
    100;

  const carbsRaw =
    num(/Total Carbohydrate\s+(\d+(?:\.\d+)?)\s*g/i) ??
    num(/Carbohydrate(?:s)?\s*\|\s*(\d+(?:\.\d+)?)\s*\|\s*g/i) ??
    num(/Carbs?\s*[:|]?\s*(\d+(?:\.\d+)?)\s*g/i);

  const fatRaw =
    num(/Total Fat\s+(\d+(?:\.\d+)?)\s*g/i) ??
    num(/Fat\s*\|\s*(\d+(?:\.\d+)?)\s*\|\s*g/i) ??
    num(/Fat\s*[:|]?\s*(\d+(?:\.\d+)?)\s*g/i);

  const proteinRaw =
    num(/Protein\s+(\d+(?:\.\d+)?)\s*g/i) ??
    num(/Protein\s*\|\s*(\d+(?:\.\d+)?)\s*\|\s*g/i) ??
    num(/Protein\s*[:|]?\s*(\d+(?:\.\d+)?)\s*g/i);

  if (carbsRaw === null && fatRaw === null && proteinRaw === null) {
    return null;
  }

  const scale = servingG > 0 ? 100 / servingG : 1;
  const round1 = (v) => (v === null ? null : Math.round(v * scale * 10) / 10);

  return {
    carbsG: round1(carbsRaw),
    fatG: round1(fatRaw),
    proteinG: round1(proteinRaw),
  };
}

async function fetchMacrosViaExa({ apiKey, ingredient }) {
  const res = await fetch('https://api.exa.ai/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify({
      query: `${ingredient} nutrition facts per 100g protein carbs fat`,
      type: 'auto',
      numResults: 3,
      includeDomains: ['nutritionvalue.org', 'fatsecret.com', 'myfooddata.com'],
      contents: {
        text: {
          maxCharacters: 1200,
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Exa macros API ${res.status} (${ingredient}): ${errText}`);
  }

  const data = await res.json();
  const results = Array.isArray(data.results) ? data.results : [];

  for (const item of results) {
    const parsed = parseMacrosFromText(item.text);
    if (parsed && (parsed.carbsG !== null || parsed.fatG !== null || parsed.proteinG !== null)) {
      return {
        ...parsed,
        sourceTitle: item.title || null,
        sourceUrl: item.url,
      };
    }
  }

  return null;
}

function buildIngredientQueue(categoryFilter, limit) {
  const entries = [];
  const seen = new Set();

  for (const [category, items] of Object.entries(MEAL_PREP_CATALOG)) {
    if (categoryFilter && category !== categoryFilter) continue;
    for (const ingredient of items) {
      if (seen.has(ingredient)) continue;
      seen.add(ingredient);
      entries.push({ category, ingredient });
    }
  }

  return entries.slice(0, limit);
}

async function runMacrosOnly({ apiKey, outPath }) {
  const raw = await fs.readFile(outPath, 'utf8');
  const existing = JSON.parse(raw);
  const items = Array.isArray(existing.items) ? existing.items : [];
  const errors = [];

  console.log(`Enriching ${items.length} existing ingredients with Exa carbs/fat/protein...`);

  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];
    console.log(`[${idx + 1}/${items.length}] Macros for "${item.ingredient}"...`);
    try {
      item.macrosPer100g = await fetchMacrosViaExa({ apiKey, ingredient: item.ingredient });
    } catch (err) {
      errors.push({ ingredient: item.ingredient, vendor: 'exa-macros', error: err.message });
      item.macrosPer100g = null;
    }

    // Strip irrelevant fields from existing vendor listings and remove Open Food Facts bloat
    delete item.openFoodFacts;
    for (const v of Object.values(item.vendors || {})) {
      if (Array.isArray(v.listings)) {
        v.listings = v.listings.map((l) => ({
          title: l.title ?? null,
          url: l.url,
          priceSgd: l.priceSgd ?? null,
          originalPriceSgd: l.originalPriceSgd ?? null,
          weight: l.weight ?? null,
        }));
      }
    }
    await sleep(200);
  }

  existing.generatedAt = new Date().toISOString();
  existing.errorCount = errors.length;
  existing.errors = errors;

  await fs.writeFile(outPath, JSON.stringify(existing, null, 2), 'utf8');
  console.log(`\nDone! Enriched ${items.length} ingredients in ${path.relative(ROOT_DIR, outPath)}`);
}

async function runNormalizeOnly({ outPath }) {
  const raw = await fs.readFile(outPath, 'utf8');
  const existing = JSON.parse(raw);
  const items = Array.isArray(existing.items) ? existing.items : [];

  let updated = 0;
  for (const item of items) {
    for (const v of Object.values(item.vendors || {})) {
      if (!Array.isArray(v.listings)) continue;
      v.listings = v.listings.map((l) => {
        const normalized = computePricePer100(l.priceSgd, l.weight);
        if (normalized.pricePer100gSgd != null) updated++;
        return {
          title: l.title ?? null,
          url: l.url,
          priceSgd: l.priceSgd ?? null,
          originalPriceSgd: l.originalPriceSgd ?? null,
          weight: l.weight ?? null,
          ...normalized,
        };
      });
    }
  }

  existing.generatedAt = new Date().toISOString();
  await fs.writeFile(outPath, JSON.stringify(existing, null, 2), 'utf8');
  console.log(`Normalized pricePer100gSgd on ${updated} listings in ${path.relative(ROOT_DIR, outPath)}`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  await loadEnvFile(path.join(ROOT_DIR, '.env'));

  if (args.normalizeOnly) {
    await runNormalizeOnly({ outPath: args.out });
    return;
  }

  const apiKey = process.env.EXA_API_KEY?.trim();
  if (!args.dryRun && !apiKey) {
    console.error('Error: EXA_API_KEY is not set. Add it to .env or export it in your shell.');
    process.exit(1);
  }

  if (args.macrosOnly) {
    await runMacrosOnly({ apiKey, outPath: args.out });
    return;
  }

  if (args.vendors.length === 0) {
    console.error('Error: No valid vendors selected. Valid options:', Object.keys(VENDORS).join(', '));
    process.exit(1);
  }

  const queue = buildIngredientQueue(args.category, args.limit);
  if (queue.length === 0) {
    console.error(`Error: No ingredients matched category "${args.category}".`);
    process.exit(1);
  }

  console.log(
    `Preparing to fetch ${queue.length} ingredients across [${args.vendors.join(', ')}]` +
      (args.includeMacros ? ' + Exa macros (carbs/fat/protein)' : '') +
      (args.dryRun ? ' (DRY RUN)' : '')
  );

  if (args.dryRun) {
    for (const item of queue) {
      console.log(`  - [${item.category}] ${item.ingredient}`);
    }
    const callsPerItem = args.vendors.length + (args.includeMacros ? 1 : 0);
    console.log(`Total Exa API calls if run live: ${queue.length * callsPerItem}`);
    return;
  }

  const results = [];
  const errors = [];

  for (let idx = 0; idx < queue.length; idx++) {
    const { category, ingredient } = queue[idx];
    console.log(`[${idx + 1}/${queue.length}] Fetching "${ingredient}" (${category})...`);

    const vendorListings = {};
    for (const vendorKey of args.vendors) {
      try {
        const listings = await searchExaVendor({
          apiKey,
          ingredient,
          vendorKey,
          numResults: args.numResults,
        });
        vendorListings[vendorKey] = {
          vendor: VENDORS[vendorKey].label,
          directSearchUrl: VENDORS[vendorKey].searchUrl(ingredient),
          listings,
        };
      } catch (err) {
        errors.push({ ingredient, vendor: vendorKey, error: err.message });
        vendorListings[vendorKey] = {
          vendor: VENDORS[vendorKey].label,
          directSearchUrl: VENDORS[vendorKey].searchUrl(ingredient),
          listings: [],
          error: err.message,
        };
      }
      await sleep(200);
    }

    let macrosPer100g = null;
    if (args.includeMacros) {
      try {
        macrosPer100g = await fetchMacrosViaExa({ apiKey, ingredient });
      } catch (err) {
        errors.push({ ingredient, vendor: 'exa-macros', error: err.message });
      }
      await sleep(200);
    }

    results.push({
      ingredient,
      category,
      macrosPer100g,
      vendors: vendorListings,
    });
  }

  const output = {
    generatedAt: new Date().toISOString(),
    vendors: args.vendors,
    ingredientCount: results.length,
    errorCount: errors.length,
    errors,
    items: results,
  };

  await fs.mkdir(path.dirname(args.out), { recursive: true });
  await fs.writeFile(args.out, JSON.stringify(output, null, 2), 'utf8');

  console.log(`\nDone! Saved ${results.length} ingredients to ${path.relative(ROOT_DIR, args.out)}`);
  if (errors.length > 0) {
    console.warn(`Completed with ${errors.length} warning(s) — see "errors" in output JSON.`);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
