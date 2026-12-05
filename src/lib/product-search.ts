import { CatalogProduct } from "@/data/catalogProducts";

export const POPULAR_PRODUCT_SEARCHES = [
  "Cashmere Peacoat",
  "Bridal Lehenga",
  "Silk Gown",
  "Velvet Blazer",
  "Banarasi Saree",
  "Mini Sherwani",
  "Cotton Tee",
  "Linen Shirt",
];

export interface ProductSearchHit {
  product: CatalogProduct;
  score: number;
  matchedFields: string[];
  matchType: "exact" | "strong" | "fuzzy";
}

export interface ProductSearchResult {
  query: string;
  totalCount: number;
  hits: ProductSearchHit[];
  suggestedDepartments: Array<{ gender: "men" | "women" | "kids"; count: number }>;
  suggestedCategories: Array<{ category: string; count: number }>;
  detectedGender: "men" | "women" | "kids" | null;
  priceCeiling: number | null;
  priceFloor: number | null;
  isFuzzyFallback: boolean;
}

const STOP_WORDS = new Set([
  "for",
  "with",
  "in",
  "the",
  "a",
  "an",
  "of",
  "and",
  "or",
  "to",
  "on",
  "by",
  "from",
  "rs",
  "inr",
  "show",
  "me",
  "find",
  "search",
  "looking",
  "piece",
  "pieces",
  "outfit",
  "outfits",
  "wear",
  "clothing",
  "clothes",
]);

const GENDER_TOKEN_MAP: Record<string, "men" | "women" | "kids"> = {
  men: "men",
  mens: "men",
  man: "men",
  menswear: "men",
  male: "men",
  gentleman: "men",
  gentlemen: "men",
  groom: "men",
  women: "women",
  womens: "women",
  woman: "women",
  womenswear: "women",
  female: "women",
  ladies: "women",
  lady: "women",
  bride: "women",
  kid: "kids",
  kids: "kids",
  kidswear: "kids",
  child: "kids",
  children: "kids",
  boy: "kids",
  boys: "kids",
  girl: "kids",
  girls: "kids",
  junior: "kids",
};

// Bidirectional true spelling aliases & visual equivalents (same item / color)
const SYNONYM_GROUPS: string[][] = [
  ["tshirt", "t shirt", "tee", "tees", "tshirts", "t-shirt", "t-shirts"],
  ["polo", "polos", "polo shirt", "polo t-shirt"],
  ["shirt", "shirts", "poplin shirt", "blouse", "blouses", "tunic"],
  ["pant", "pants", "trouser", "trousers", "chinos", "jogger", "joggers", "denim", "jean", "jeans", "palazzo"],
  ["sweater", "sweaters", "knitwear", "cardigan", "pullover"],
  ["gown", "gowns", "dress", "dresses", "ballgown", "midi dress"],
  ["lehenga", "lehengas", "lengha", "ghagra", "bridal lehenga"],
  ["saree", "sarees", "sari", "saris"],
  ["kanjivaram", "kanchipuram"],
  ["kurta", "kurtas", "kurti", "kurtis", "kurta set"],
  ["sherwani", "sherwanis", "shervani", "bandhgala", "bandhgalas", "achkan"],
  ["skirt", "skirts", "pleated skirt"],
  ["crimson", "red", "wine", "burgundy", "maroon", "ruby", "aubergine"],
  ["ivory", "cream", "white", "alabaster", "pearl", "offwhite", "off-white", "champagne", "beige", "camel"],
  ["navy", "midnight", "blue", "cobalt", "sapphire", "sky blue", "indigo"],
  ["emerald", "green", "sage", "olive"],
  ["gold", "golden", "zari", "zardozi", "copper", "bronze"],
  ["black", "charcoal", "ebony", "noir"],
  ["blush", "pink", "rose"],
];

// One-directional broad category expansions: searching a broad word includes narrower garments,
// while searching a specific garment like "peacoat" or "cashmere" stays strictly accurate!
const BROAD_EXPANSIONS: Record<string, string[]> = {
  coat: ["coat", "peacoat", "overcoat", "trench", "outerwear"],
  outerwear: ["coat", "peacoat", "overcoat", "trench", "jacket", "bomber", "blazer"],
  jacket: ["jacket", "bomber", "blazer", "dinner jacket", "bandhgala"],
  suit: ["suit", "blazer", "tuxedo", "tailoring", "double-breasted"],
  bridal: ["lehenga", "saree", "gown", "sherwani", "zardozi", "kanjivaram"],
  festive: ["lehenga", "saree", "kurta", "sherwani", "bandhgala", "anarkali"],
};

const SYNONYM_LOOKUP = new Map<string, string[]>();
for (const group of SYNONYM_GROUPS) {
  for (const term of group) {
    SYNONYM_LOOKUP.set(term, group);
  }
}
for (const [broad, targets] of Object.entries(BROAD_EXPANSIONS)) {
  const existing = SYNONYM_LOOKUP.get(broad) || [];
  SYNONYM_LOOKUP.set(broad, Array.from(new Set([...existing, ...targets])));
}

export function normalizeSearchText(str: string): string {
  return (str || "")
    .toLowerCase()
    .replace(/[\u2018\u2019']/g, "")
    .replace(/t[\s-]?shirts?/g, "tshirt")
    .replace(/[&,/.:+()]+/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function singularize(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith("ies") && word.length > 4) return word.slice(0, -3) + "y";
  if (word.endsWith("sses")) return word.slice(0, -2);
  if (word.endsWith("es") && (word.endsWith("ches") || word.endsWith("shes") || word.endsWith("xes"))) {
    return word.slice(0, -2);
  }
  if (word.endsWith("s") && !word.endsWith("ss") && !word.endsWith("is") && !word.endsWith("us")) {
    return word.slice(0, -1);
  }
  return word;
}

function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 2) return 99;
  const dp: number[] = Array.from({ length: lb + 1 }, (_, j) => j);
  for (let i = 1; i <= la; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= lb; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[lb];
}

function wordBoundaryHit(text: string, token: string): boolean {
  if (!text || !token) return false;
  if (text.includes(` ${token} `) || text.startsWith(`${token} `) || text.endsWith(` ${token}`) || text === token) {
    return true;
  }
  return false;
}

function prefixOrSubstringHit(text: string, words: string[], token: string): "word" | "prefix" | "sub" | null {
  if (!token || !text) return null;
  if (wordBoundaryHit(text, token)) return "word";
  if (token.length >= 2 && words.some((w) => w.startsWith(token))) return "prefix";
  if (token.length >= 3 && text.includes(token)) return "sub";
  return null;
}

function parsePriceHints(rawQuery: string): {
  cleanedQuery: string;
  priceCeiling: number | null;
  priceFloor: number | null;
} {
  let cleaned = rawQuery;
  let priceCeiling: number | null = null;
  let priceFloor: number | null = null;

  const parseAmount = (numStr: string, unit?: string): number => {
    const base = parseFloat(numStr.replace(/,/g, ""));
    if (!Number.isFinite(base)) return 0;
    const u = (unit || "").toLowerCase();
    if (u === "k") return Math.round(base * 1000);
    if (u.startsWith("lakh") || u === "l") return Math.round(base * 100000);
    return Math.round(base);
  };

  const underRe = /\b(?:under|below|less than|upto|up to|max)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,.]*)\s*(k|lakhs?|l)?\b/i;
  const underMatch = cleaned.match(underRe);
  if (underMatch) {
    priceCeiling = parseAmount(underMatch[1], underMatch[2]);
    cleaned = cleaned.replace(underMatch[0], " ");
  }

  const overRe = /\b(?:above|over|more than|min|from)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,.]*)\s*(k|lakhs?|l)?\b/i;
  const overMatch = cleaned.match(overRe);
  if (overMatch) {
    priceFloor = parseAmount(overMatch[1], overMatch[2]);
    cleaned = cleaned.replace(overMatch[0], " ");
  }

  return { cleanedQuery: cleaned.trim(), priceCeiling, priceFloor };
}

interface IndexedProduct {
  product: CatalogProduct;
  titleNorm: string;
  titleWords: string[];
  catNorm: string;
  catWords: string[];
  designerNorm: string;
  designerWords: string[];
  fabricNorm: string;
  fabricWords: string[];
  metaNorm: string;
  metaWords: string[];
  descNorm: string;
  descWords: string[];
  allWords: string[];
}

const INDEX_CACHE = new WeakMap<CatalogProduct, IndexedProduct>();

function indexProduct(product: CatalogProduct): IndexedProduct {
  const cached = INDEX_CACHE.get(product);
  if (cached) return cached;

  const titleNorm = normalizeSearchText(product.title);
  const catNorm = normalizeSearchText(`${product.category || ""} ${product.subcategory || ""}`);
  const designerNorm = normalizeSearchText(`${product.designer || ""} ${product.designerName || ""} ${product.brandName || ""}`);
  const fabricNorm = normalizeSearchText(`${product.fabric || ""} ${product.materials || ""} ${product.lining || ""}`);
  const tagsStr = Array.isArray(product.tags) ? product.tags.join(" ") : "";
  const sizesStr = Array.isArray(product.sizes) ? product.sizes.join(" ") : "";
  const metaNorm = normalizeSearchText(
    `${product.collection || ""} ${product.badge || ""} ${product.gender || ""} ${tagsStr} ${sizesStr}`
  );
  const descNorm = normalizeSearchText(
    `${product.description || ""} ${Array.isArray(product.dossier) ? product.dossier.join(" ") : ""}`
  );

  const split = (s: string) => (s ? s.split(" ").filter(Boolean) : []);
  const titleWords = split(titleNorm);
  const catWords = split(catNorm);
  const designerWords = split(designerNorm);
  const fabricWords = split(fabricNorm);
  const metaWords = split(metaNorm);
  const descWords = split(descNorm);

  const indexed: IndexedProduct = {
    product,
    titleNorm,
    titleWords,
    catNorm,
    catWords,
    designerNorm,
    designerWords,
    fabricNorm,
    fabricWords,
    metaNorm,
    metaWords,
    descNorm,
    descWords,
    allWords: Array.from(new Set([...titleWords, ...catWords, ...designerWords, ...fabricWords, ...metaWords])),
  };
  INDEX_CACHE.set(product, indexed);
  return indexed;
}

export function searchCatalogProducts(query: string, products: CatalogProduct[]): ProductSearchResult {
  const rawTrimmed = (query || "").trim();
  if (!rawTrimmed) {
    return {
      query: "",
      totalCount: products.length,
      hits: products.map((product) => ({ product, score: 0, matchedFields: [], matchType: "strong" })),
      suggestedDepartments: [],
      suggestedCategories: [],
      detectedGender: null,
      priceCeiling: null,
      priceFloor: null,
      isFuzzyFallback: false,
    };
  }

  const { cleanedQuery, priceCeiling, priceFloor } = parsePriceHints(rawTrimmed);
  const normQuery = normalizeSearchText(cleanedQuery);
  const rawTokens = normQuery ? normQuery.split(" ").filter(Boolean) : [];

  let detectedGender: "men" | "women" | "kids" | null = null;
  const searchTokens: string[] = [];

  for (const tok of rawTokens) {
    if (GENDER_TOKEN_MAP[tok] && detectedGender === null) {
      detectedGender = GENDER_TOKEN_MAP[tok];
      continue;
    }
    if (STOP_WORDS.has(tok)) continue;
    searchTokens.push(tok);
  }

  const strictHits: ProductSearchHit[] = [];
  const fuzzyHits: ProductSearchHit[] = [];

  for (const rawProduct of products) {
    if (priceCeiling !== null && rawProduct.price > priceCeiling) continue;
    if (priceFloor !== null && rawProduct.price < priceFloor) continue;

    // If the user explicitly typed "men ...", "women ...", or "kids ...", strictly honor that department
    if (detectedGender && rawProduct.gender !== detectedGender) continue;

    // If query was ONLY a department or price filter (e.g. "women under 60k" or "men"), match directly
    if (searchTokens.length === 0) {
      strictHits.push({
        product: rawProduct,
        score: detectedGender ? 100 : 80,
        matchedFields: [detectedGender ? "Department" : "Price"],
        matchType: "exact",
      });
      continue;
    }

    const idx = indexProduct(rawProduct);
    let score = 0;
    const matchedFields = new Set<string>();
    let exactPhraseBonus = false;
    let exactTokenCount = 0;
    let fuzzyTokenCount = 0;

    if (normQuery.length >= 3 && searchTokens.length >= 2) {
      if (idx.titleNorm === normQuery) {
        score += 180;
        exactPhraseBonus = true;
        matchedFields.add("Title");
      } else if (idx.titleNorm.includes(normQuery)) {
        score += 110;
        exactPhraseBonus = true;
        matchedFields.add("Title");
      } else if (idx.catNorm.includes(normQuery)) {
        score += 75;
        matchedFields.add("Category");
      }
    }

    for (const token of searchTokens) {
      const variants = Array.from(new Set([token, singularize(token)]));
      let tokenMatchedDirectly = false;
      let bestTokenScore = 0;

      for (const v of variants) {
        const titleHit = prefixOrSubstringHit(idx.titleNorm, idx.titleWords, v);
        if (titleHit) {
          tokenMatchedDirectly = true;
          matchedFields.add("Title");
          bestTokenScore = Math.max(bestTokenScore, titleHit === "word" ? 62 : titleHit === "prefix" ? 48 : 34);
        }

        const catHit = prefixOrSubstringHit(idx.catNorm, idx.catWords, v);
        if (catHit) {
          tokenMatchedDirectly = true;
          matchedFields.add("Category");
          bestTokenScore = Math.max(bestTokenScore, catHit === "word" ? 40 : 28);
        }

        const desHit = prefixOrSubstringHit(idx.designerNorm, idx.designerWords, v);
        if (desHit) {
          tokenMatchedDirectly = true;
          matchedFields.add("Designer");
          bestTokenScore = Math.max(bestTokenScore, desHit === "word" ? 36 : 26);
        }

        const fabHit = prefixOrSubstringHit(idx.fabricNorm, idx.fabricWords, v);
        if (fabHit) {
          tokenMatchedDirectly = true;
          matchedFields.add("Fabric");
          bestTokenScore = Math.max(bestTokenScore, fabHit === "word" ? 32 : 22);
        }

        const metaHit = prefixOrSubstringHit(idx.metaNorm, idx.metaWords, v);
        if (metaHit) {
          tokenMatchedDirectly = true;
          matchedFields.add("Collection/Tags");
          bestTokenScore = Math.max(bestTokenScore, metaHit === "word" ? 26 : 18);
        }

        const descHit = prefixOrSubstringHit(idx.descNorm, idx.descWords, v);
        if (descHit) {
          tokenMatchedDirectly = true;
          matchedFields.add("Details");
          bestTokenScore = Math.max(bestTokenScore, descHit === "word" ? 14 : 9);
        }
      }

      if (tokenMatchedDirectly) {
        exactTokenCount += 1;
        score += bestTokenScore;
        continue;
      }

      // Secondary: Synonym group expansion (never beats direct token hit)
      const synGroup = SYNONYM_LOOKUP.get(token) || SYNONYM_LOOKUP.get(singularize(token));
      let synMatched = false;
      if (synGroup) {
        for (const syn of synGroup) {
          if (variants.includes(syn)) continue;
          const sNorm = normalizeSearchText(syn);
          if (wordBoundaryHit(idx.titleNorm, sNorm)) {
            score += 24;
            matchedFields.add("Title");
            synMatched = true;
            break;
          }
          if (wordBoundaryHit(idx.catNorm, sNorm)) {
            score += 18;
            matchedFields.add("Category");
            synMatched = true;
            break;
          }
          if (wordBoundaryHit(idx.fabricNorm, sNorm)) {
            score += 16;
            matchedFields.add("Fabric");
            synMatched = true;
            break;
          }
          if (wordBoundaryHit(idx.metaNorm, sNorm) || wordBoundaryHit(idx.descNorm, sNorm)) {
            score += 10;
            matchedFields.add("Tags");
            synMatched = true;
            break;
          }
        }
      }

      if (synMatched) {
        exactTokenCount += 1;
        continue;
      }

      // Tertiary: Bounded typo tolerance (edit distance <= 1 for len>=4, <=2 for len>=7)
      if (token.length >= 4) {
        const maxDist = token.length >= 7 ? 2 : 1;
        const closeWord = idx.allWords.find((w) => w.length >= 4 && editDistance(w, token) <= maxDist);
        if (closeWord) {
          fuzzyTokenCount += 1;
          matchedFields.add("Spelling Match");
          score += 12;
        }
      }
    }

    if (exactTokenCount === searchTokens.length) {
      strictHits.push({
        product: rawProduct,
        score,
        matchedFields: Array.from(matchedFields),
        matchType: exactPhraseBonus || matchedFields.has("Title") ? "exact" : "strong",
      });
    } else if (exactTokenCount + fuzzyTokenCount === searchTokens.length && fuzzyTokenCount > 0) {
      fuzzyHits.push({
        product: rawProduct,
        score,
        matchedFields: Array.from(matchedFields),
        matchType: "fuzzy",
      });
    }
  }

  strictHits.sort((a, b) => b.score - a.score || (b.product.orderCount || 0) - (a.product.orderCount || 0));
  fuzzyHits.sort((a, b) => b.score - a.score || (b.product.orderCount || 0) - (a.product.orderCount || 0));

  const usingFuzzy = strictHits.length === 0 && fuzzyHits.length > 0;
  const finalHits = strictHits.length > 0 ? strictHits : fuzzyHits;

  const deptCounts = new Map<"men" | "women" | "kids", number>();
  const catCounts = new Map<string, number>();

  for (const h of finalHits) {
    deptCounts.set(h.product.gender, (deptCounts.get(h.product.gender) || 0) + 1);
    const cat = String(h.product.category || "").trim();
    if (cat) catCounts.set(cat, (catCounts.get(cat) || 0) + 1);
  }

  const suggestedDepartments = Array.from(deptCounts.entries())
    .map(([gender, count]) => ({ gender, count }))
    .sort((a, b) => b.count - a.count);

  const suggestedCategories = Array.from(catCounts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  return {
    query: rawTrimmed,
    totalCount: finalHits.length,
    hits: finalHits,
    suggestedDepartments,
    suggestedCategories,
    detectedGender,
    priceCeiling,
    priceFloor,
    isFuzzyFallback: usingFuzzy,
  };
}
