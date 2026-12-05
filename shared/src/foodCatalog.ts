import type {
  GroceryCatalogMatch,
  GroceryCategory,
  VendorOffer,
} from "./schemas.js";

export interface FoodCatalogEntry {
  ingredient: string;
  catalogCategory: GroceryCategory;
  vendorOffers: VendorOffer[];
}

export const FOOD_CATALOG: readonly FoodCatalogEntry[] = [
  {
    "ingredient": "boneless chicken breast",
    "catalogCategory": "Protein",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=boneless%20chicken%20breast",
        "bestListing": {
          "title": "FarmFresh Chicken Breast Boneless | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/farmfresh-chicken-breast-boneless-200-g-90199913",
          "priceSgd": 3,
          "weight": "200 G",
          "pricePer100gSgd": 1.5
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=boneless%20chicken%20breast",
        "bestListing": {
          "title": "Seara frozen chicken breast skinless boneless ctnx6x2kg i.1530086195.41954767371",
          "url": "https://shopee.sg/Seara-Frozen-Chicken-Breast-Skinless-Boneless-ctnx6x2kg-i.1530086195.41954767371",
          "priceSgd": 3,
          "weight": "1g",
          "pricePer100gSgd": 300
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=boneless%20chicken%20breast",
        "bestListing": {
          "title": "Fresh Poultry Best Sellers | Lazada Singapore",
          "url": "https://www.lazada.sg/trending/Fresh-Poultry-Top-Deals-This-Month/852712250",
          "priceSgd": 2.63,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=boneless%20chicken%20breast",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "boneless chicken thigh",
    "catalogCategory": "Protein",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=boneless%20chicken%20thigh",
        "bestListing": {
          "title": "Seara Frozen Chicken Thigh | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/seara-frozen-chicken-thigh-2kg-12259968",
          "priceSgd": 6.45,
          "weight": "2kg",
          "pricePer100gSgd": 0.32
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=boneless%20chicken%20thigh",
        "bestListing": {
          "title": "Buy Meat & Seafood Products Online - Food & Beverages Deals | Shopee Singapore",
          "url": "https://shopee.sg/Meat-Seafood-cat.11011871.11027376",
          "priceSgd": 3.96,
          "weight": "500g",
          "pricePer100gSgd": 0.79
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=boneless%20chicken%20thigh",
        "bestListing": {
          "title": "Reviews RedMart Fresh Chicken Boneless Leg – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=326106755",
          "priceSgd": 5.29,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=boneless%20chicken%20thigh",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "salmon fillet",
    "catalogCategory": "Protein",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=salmon%20fillet",
        "bestListing": {
          "title": "Snow Treasures Premium Salmon Fillet | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/snow-treasures-premium-salmon-fillet-180-g-90095270",
          "priceSgd": 8.62,
          "weight": "180 G",
          "pricePer100gSgd": 4.79
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=salmon%20fillet",
        "bestListing": {
          "title": "Buy Seafood Products At Sale Prices Online - June 2026 | Shopee Singapore",
          "url": "https://shopee.sg/list/Seafood",
          "priceSgd": 5,
          "weight": "10pcs",
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=salmon%20fillet",
        "bestListing": null
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=salmon%20fillet",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "fresh eggs",
    "catalogCategory": "Protein",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=fresh%20eggs",
        "bestListing": {
          "title": "Shop Fresh Eggs For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/fresh-eggs",
          "priceSgd": 0.72,
          "weight": "530 G",
          "pricePer100gSgd": 0.14
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=fresh%20eggs",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=fresh%20eggs",
        "bestListing": {
          "title": "Reviews Seng Choon 60 G Farm Fresh Eggs (Keep Chilled) - 10 x 60g – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=303288014",
          "priceSgd": 3.88,
          "weight": "60 G",
          "pricePer100gSgd": 6.47
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=fresh%20eggs",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "firm tofu",
    "catalogCategory": "Protein",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=firm%20tofu",
        "bestListing": {
          "title": "Fortune Chinese Tofu - Omega 3 DHA | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/fortune-chinese-tofu-omega-3-dha-300g-12610666",
          "priceSgd": 0.95,
          "weight": "300g",
          "pricePer100gSgd": 0.32
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=firm%20tofu",
        "bestListing": {
          "title": "Buy Dairy, Eggs & Chilled Food Products Online - Food & Beverages Deals | Shopee Singapore",
          "url": "https://shopee.sg/Dairy-Eggs-Chilled-Food-cat.11011871.11011925",
          "priceSgd": 1.56,
          "weight": "800g",
          "pricePer100gSgd": 0.2
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=firm%20tofu",
        "bestListing": {
          "title": "Reviews Fortune Traditional Chinese Tofu 300G – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=301158885",
          "priceSgd": 0.95,
          "weight": "300G",
          "pricePer100gSgd": 0.32
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=firm%20tofu",
        "bestListing": {
          "title": "Buy Everbest Full Product Range | Brand Selection - Lazada Singapore",
          "url": "https://redmart.lazada.sg/everbest/?m=redmart",
          "priceSgd": 5.05,
          "weight": "168 g",
          "pricePer100gSgd": 3.01
        }
      }
    ]
  },
  {
    "ingredient": "lean minced pork",
    "catalogCategory": "Protein",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=lean%20minced%20pork",
        "bestListing": {
          "title": "Aw's Market Fresh Australia Pork Mince (Tender) | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/aw-s-market-fresh-australia-pork-mince-tender-300-g-90018584",
          "priceSgd": 4,
          "weight": "300 G",
          "pricePer100gSgd": 1.33
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=lean%20minced%20pork",
        "bestListing": {
          "title": "Buy Pork Products At Sale Prices Online - June 2026 | Shopee Singapore",
          "url": "https://shopee.sg/list/Pork",
          "priceSgd": 3.9,
          "weight": "10g",
          "pricePer100gSgd": 39
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=lean%20minced%20pork",
        "bestListing": {
          "title": "Reviews Ksp Australia Fresh Minced Pork – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=3639080543",
          "priceSgd": 5.22,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=lean%20minced%20pork",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "lean minced beef",
    "catalogCategory": "Protein",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=lean%20minced%20beef",
        "bestListing": {
          "title": "Amir's Premium Frozen Meat - Minced Beef | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/amirs-minced-beef-300g-11857923",
          "priceSgd": 4.95,
          "weight": "300g",
          "pricePer100gSgd": 1.65
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=lean%20minced%20beef",
        "bestListing": {
          "title": "Pork Online Sale - Meat & Seafood | Food & Beverages, Jun 2026 | Shopee Singapore",
          "url": "https://shopee.sg/Pork-cat.11011871.11027376.11027379",
          "priceSgd": 4.95,
          "weight": "500 G",
          "pricePer100gSgd": 0.99
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=lean%20minced%20beef",
        "bestListing": {
          "title": "Reviews Master Grocer Australia Premium Grassfed Minced Beef - Frozen – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=305132530",
          "priceSgd": 7.16,
          "weight": "500g",
          "pricePer100gSgd": 1.43
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=lean%20minced%20beef",
        "bestListing": {
          "title": "Buy Everbest Full Product Range | Brand Selection - Lazada Singapore",
          "url": "https://redmart.lazada.sg/everbest/?m=redmart",
          "priceSgd": 5.05,
          "weight": "168 g",
          "pricePer100gSgd": 3.01
        }
      }
    ]
  },
  {
    "ingredient": "frozen prawns",
    "catalogCategory": "Protein",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=frozen%20prawns",
        "bestListing": {
          "title": "Catch Seafood Tiger Prawn Meat with tail on | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/catch-seafood-tiger-prawn-meat-with-tail-on",
          "priceSgd": 10.99,
          "weight": "500 G",
          "pricePer100gSgd": 2.2
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=frozen%20prawns",
        "bestListing": {
          "title": "SAKANA | Sweet Shrimp Sashimi Prawn (With Tail) - 170G Ready To Eat | Shopee Singapore",
          "url": "https://shopee.sg/SAKANA-Sweet-Shrimp-Sashimi-Prawn-(With-Tail)-170G-Ready-To-Eat-i.456307011.12631641073",
          "priceSgd": 2,
          "weight": "170G",
          "pricePer100gSgd": 1.18
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=frozen%20prawns",
        "bestListing": {
          "title": "Emerald Whole Raw Black Tiger Prawn 16-20PCS - Frozen | Lazada Singapore",
          "url": "https://www.lazada.sg/products/emerald-whole-raw-black-tiger-prawn-16-20pcs-frozen-i301126950.html",
          "priceSgd": 22.92,
          "weight": "20PCS",
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=frozen%20prawns",
        "bestListing": {
          "title": "Buy Everbest Full Product Range | Brand Selection - Lazada Singapore",
          "url": "https://redmart.lazada.sg/everbest/?m=redmart",
          "priceSgd": 5.05,
          "weight": "168 g",
          "pricePer100gSgd": 3.01
        }
      }
    ]
  },
  {
    "ingredient": "canned tuna in water",
    "catalogCategory": "Protein",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=canned%20tuna%20in%20water",
        "bestListing": {
          "title": "Fortune Tuna Chunks in Spring Water - Singapore",
          "url": "https://www.fairprice.com.sg/product/dolphin-safe-fortune-tuna-chunks-in-spring-water-185g-13175029",
          "priceSgd": 2.34,
          "weight": "185g",
          "pricePer100gSgd": 1.26
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=canned%20tuna%20in%20water",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=canned%20tuna%20in%20water",
        "bestListing": {
          "title": "Reviews RedMart Canned Tuna Chunks In Spring Water – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=3639244198",
          "priceSgd": 2.42,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=canned%20tuna%20in%20water",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "greek yogurt plain",
    "catalogCategory": "Dairy",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=greek%20yogurt%20plain",
        "bestListing": {
          "title": "Movenpick Greek Style Yogurt - Plain | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/movenpick-greek-style-yogurt-plain-100g-13227081",
          "priceSgd": 2.34,
          "weight": "100g",
          "pricePer100gSgd": 2.34
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=greek%20yogurt%20plain",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=greek%20yogurt%20plain",
        "bestListing": {
          "title": "Reviews Chobani Greek Yogurt Plain Light 160G – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=301136815",
          "priceSgd": 3.99,
          "weight": "160G",
          "pricePer100gSgd": 2.49
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=greek%20yogurt%20plain",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "tempeh",
    "catalogCategory": "Protein",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=tempeh",
        "bestListing": {
          "title": "Botak Farmer Tempeh | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/botak-farmer-tempeh-170g-13231130",
          "priceSgd": 1.6,
          "weight": "170g",
          "pricePer100gSgd": 0.94
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=tempeh",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=tempeh",
        "bestListing": {
          "title": "Guiltless Munchies! Baked Crispy Tempeh Chips 80-100g",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000098538696",
          "priceSgd": 6.5,
          "weight": "100g",
          "pricePer100gSgd": 6.5
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=tempeh",
        "bestListing": {
          "title": "Buy Everbest Full Product Range | Brand Selection - Lazada Singapore",
          "url": "https://redmart.lazada.sg/everbest/?m=redmart",
          "priceSgd": 5.05,
          "weight": "168 g",
          "pricePer100gSgd": 3.01
        }
      }
    ]
  },
  {
    "ingredient": "edamame",
    "catalogCategory": "Protein",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=edamame",
        "bestListing": {
          "title": "Churo Edamame SoyBeans Shell on (Frozen) | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/churo-edamame-soybeans-shell-on-frozen-500-g-90195296",
          "priceSgd": 2.99,
          "weight": "500 G",
          "pricePer100gSgd": 0.6
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=edamame",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=edamame",
        "bestListing": {
          "title": "Perfect Five Edamame  五佳  毛豆  500g(Halal)  Min 3 Pkt  Frozen / Finger Food",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000082764543",
          "priceSgd": 4.3,
          "weight": "500g",
          "pricePer100gSgd": 0.86
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=edamame",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "jasmine rice",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=jasmine%20rice",
        "bestListing": {
          "title": "FairPrice Jasmine Fragrant Rice | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/fairprice-jasmine-fragrant-rice-1kg-13270753",
          "priceSgd": 2.95,
          "weight": "1kg",
          "pricePer100gSgd": 0.3
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=jasmine%20rice",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=jasmine%20rice",
        "bestListing": null
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=jasmine%20rice",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "brown rice",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=brown%20rice",
        "bestListing": {
          "title": "Shop Black, Brown & Red Rice For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/black--brown---red-rice",
          "priceSgd": 1.3,
          "weight": "2kg",
          "pricePer100gSgd": 0.07
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=brown%20rice",
        "bestListing": {
          "title": "Rice Online Sale - Food Staples | Food & Beverages, Jun 2026 | Shopee Singapore",
          "url": "https://shopee.sg/Rice-cat.11011871.11011936.11011938",
          "priceSgd": 1.7,
          "weight": "1kg",
          "pricePer100gSgd": 0.17
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=brown%20rice",
        "bestListing": null
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=brown%20rice",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "rolled oats",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=rolled%20oats",
        "bestListing": {
          "title": "Cowhead Organic Rolled Oats - Instant | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/cowhead-organic-rolled-oats-instant-500g-11603691",
          "priceSgd": 4.02,
          "weight": "500g",
          "pricePer100gSgd": 0.8
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=rolled%20oats",
        "bestListing": {
          "title": "Organic Rolled Oats 200g | Shopee Singapore",
          "url": "https://shopee.sg/Organic-Rolled-Oats-200g-i.509518039.11327127597",
          "priceSgd": 2,
          "weight": "200g",
          "pricePer100gSgd": 1
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=rolled%20oats",
        "bestListing": {
          "title": "Black & Gold Rolled Oats 750G | Lazada Singapore",
          "url": "https://www.lazada.sg/products/black-gold-rolled-oats-750g-i2890551903.html",
          "priceSgd": 4.7,
          "weight": "750G",
          "pricePer100gSgd": 0.63
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=rolled%20oats",
        "bestListing": {
          "title": "Buy Everbest Full Product Range | Brand Selection - Lazada Singapore",
          "url": "https://redmart.lazada.sg/everbest/?m=redmart",
          "priceSgd": 5.05,
          "weight": "168 g",
          "pricePer100gSgd": 3.01
        }
      }
    ]
  },
  {
    "ingredient": "quinoa",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=quinoa",
        "bestListing": {
          "title": "Shop Multi Grains & Quinoa For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/multi-grains---quinoa",
          "priceSgd": 8.9,
          "weight": "1 KG",
          "pricePer100gSgd": 0.89
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=quinoa",
        "bestListing": {
          "title": "Buy Dairy, Eggs & Chilled Food Products Online - Food & Beverages Deals | Shopee Singapore",
          "url": "https://shopee.sg/Dairy-Eggs-Chilled-Food-cat.11011871.11011925",
          "priceSgd": 1.56,
          "weight": "800g",
          "pricePer100gSgd": 0.2
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=quinoa",
        "bestListing": {
          "title": "White Quinoa - 250g/500g/1Kg Healthy Choice",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000048468354",
          "priceSgd": 6.9,
          "weight": "250g",
          "pricePer100gSgd": 2.76
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=quinoa",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "spaghetti pasta",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=spaghetti%20pasta",
        "bestListing": {
          "title": "FairPrice Pasta - Spaghetti | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/fairprice-pasta-spaghetti-500g-13184515",
          "priceSgd": 2.15,
          "weight": "500g",
          "pricePer100gSgd": 0.43
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=spaghetti%20pasta",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=spaghetti%20pasta",
        "bestListing": null
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=spaghetti%20pasta",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "soba noodles",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=soba%20noodles",
        "bestListing": {
          "title": "Miyatake Hogure Yakisoba | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/miyatake-hogure-yakisoba-150-g-90099301",
          "priceSgd": 2.62,
          "weight": "150 G",
          "pricePer100gSgd": 1.75
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=soba%20noodles",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=soba%20noodles",
        "bestListing": {
          "title": "Fresh Noodles Best Sellers | Lazada Singapore",
          "url": "https://www.lazada.sg/trending/Fresh-Noodles-Top-Deals-This-Month/1114039582",
          "priceSgd": 1.33,
          "weight": "400G",
          "pricePer100gSgd": 0.33
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=soba%20noodles",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "udon noodles",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=udon%20noodles",
        "bestListing": {
          "title": "LG Foods Fresh Japanese Udon | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/lg-fresh-japanese-udon-3-x-200g-90034041",
          "priceSgd": 1.2,
          "weight": "200 G",
          "pricePer100gSgd": 0.6
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=udon%20noodles",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=udon%20noodles",
        "bestListing": {
          "title": "Fresh Noodles Best Sellers | Lazada Singapore",
          "url": "https://www.lazada.sg/trending/Fresh-Noodles-Top-Deals-This-Month/1114039582",
          "priceSgd": 1.33,
          "weight": "400G",
          "pricePer100gSgd": 0.33
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=udon%20noodles",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "sweet potato",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=sweet%20potato",
        "bestListing": {
          "title": "Shop Potatoes & Roots For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/potatoes--roots",
          "priceSgd": 1.45,
          "weight": "1kg",
          "pricePer100gSgd": 0.14
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=sweet%20potato",
        "bestListing": {
          "title": "Buy Potato Chips Spicy At Sale Prices Online - June 2026 | Shopee Singapore",
          "url": "https://shopee.sg/list/Potato%20Chips/Spicy",
          "priceSgd": 5.34,
          "weight": "5kg",
          "pricePer100gSgd": 0.11
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=sweet%20potato",
        "bestListing": {
          "title": "Reviews Japanese Sweet Potato – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=301094909",
          "priceSgd": 2.33,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=sweet%20potato",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "wholemeal bread",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=wholemeal%20bread",
        "bestListing": {
          "title": "FairPrice Bread - Wholemeal | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/fairprice-bread-wholemeal-500g-13200668",
          "priceSgd": 2.45,
          "weight": "500g",
          "pricePer100gSgd": 0.49
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=wholemeal%20bread",
        "bestListing": {
          "title": "Bread Online Sale - Bakery | Food & Beverages, Jun 2026 | Shopee Singapore",
          "url": "https://shopee.sg/Bread-cat.11011871.11011882.11011884",
          "priceSgd": 6.29,
          "weight": "300g",
          "pricePer100gSgd": 2.1
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=wholemeal%20bread",
        "bestListing": {
          "title": "Sliced Bread Best Sellers | Lazada Singapore",
          "url": "https://www.lazada.sg/trending/Sliced-Bread-Top-Deals-This-Month/349560252",
          "priceSgd": 3.2,
          "weight": "600G",
          "pricePer100gSgd": 0.53
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=wholemeal%20bread",
        "bestListing": {
          "title": "Latest Sunshine Fresh Bread Products | Enjoy Huge Discounts | Lazada SG",
          "url": "https://redmart.lazada.sg/shop-groceries-bakery-freshbread/sunshine/?m=redmart",
          "priceSgd": 3.6,
          "weight": "400 g",
          "pricePer100gSgd": 0.9
        }
      }
    ]
  },
  {
    "ingredient": "russet potatoes",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=russet%20potatoes",
        "bestListing": {
          "title": "Shop Potatoes & Roots For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/potatoes--roots",
          "priceSgd": 1.45,
          "weight": "1kg",
          "pricePer100gSgd": 0.14
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=russet%20potatoes",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=russet%20potatoes",
        "bestListing": {
          "title": "FRESH HOLLAND POTATOES IMPORTED FROM CHINA - 1 KG - ISTANA ROYAL FRUITS",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000027224410",
          "priceSgd": 2.5,
          "weight": "1 KG",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=russet%20potatoes",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "broccoli",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=broccoli",
        "bestListing": {
          "title": "Shop Broccoli & Cauliflowers For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/broccoli-cauliflowers",
          "priceSgd": 1.1,
          "weight": "280 G",
          "pricePer100gSgd": 0.39
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=broccoli",
        "bestListing": {
          "title": "Buy Vegetables Products At Sale Prices Online - June 2026 | Shopee Singapore",
          "url": "https://shopee.sg/list/Vegetables",
          "priceSgd": 4.5,
          "weight": "700G",
          "pricePer100gSgd": 0.64
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=broccoli",
        "bestListing": {
          "title": "FROZEN BROCCOLI 1 KG / FROZEN VEGETABLE",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000128600334",
          "priceSgd": 6,
          "weight": "1 KG",
          "pricePer100gSgd": 0.6
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=broccoli",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "baby spinach",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=baby%20spinach",
        "bestListing": {
          "title": "Kok Fah Fresh Vegetable - Baby Spinach",
          "url": "https://www.fairprice.com.sg/product/kok-fah-baby-spinach-200g-13032623",
          "priceSgd": 1.6,
          "weight": "200g",
          "pricePer100gSgd": 0.8
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=baby%20spinach",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=baby%20spinach",
        "bestListing": {
          "title": "Reviews Italian Baby Spinach – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=3639068657",
          "priceSgd": 5.29,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=baby%20spinach",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "xiao bai cai bok choy",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=xiao%20bai%20cai%20bok%20choy",
        "bestListing": {
          "title": "Yuan Zhen Yuan Xiao Bai Cai | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/yuan-zhen-yuan-xiao-bai-cai-220-g-90194304",
          "priceSgd": 1.55,
          "weight": "220 G",
          "pricePer100gSgd": 0.7
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=xiao%20bai%20cai%20bok%20choy",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=xiao%20bai%20cai%20bok%20choy",
        "bestListing": {
          "title": "Leafy Vegetables Best Sellers | Lazada Singapore",
          "url": "https://www.lazada.sg/trending/Leafy-Vegetables-Top-Deals-This-Month/909094849",
          "priceSgd": 1.75,
          "weight": "220G",
          "pricePer100gSgd": 0.8
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=xiao%20bai%20cai%20bok%20choy",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "carrots",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=carrots",
        "bestListing": {
          "title": "Sumich Fresh Carrots | NTUC FairPrice",
          "url": "https://omni.fairprice.com.sg/product/sumich-fresh-carrots-500g-10733611",
          "priceSgd": 0.95,
          "weight": "500g",
          "pricePer100gSgd": 0.19
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=carrots",
        "bestListing": {
          "title": "Buy Vegetables Products At Sale Prices Online - June 2026 | Shopee Singapore",
          "url": "https://shopee.sg/list/Vegetables",
          "priceSgd": 4.5,
          "weight": "700G",
          "pricePer100gSgd": 0.64
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=carrots",
        "bestListing": {
          "title": "Reviews China Carrots 1KG – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=3639017920",
          "priceSgd": 1.9,
          "weight": "1KG",
          "pricePer100gSgd": 0.19
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=carrots",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "bell pepper capsicum",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=bell%20pepper%20capsicum",
        "bestListing": {
          "title": "Shop Chillies & Capsicums For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/chillies-capsicums",
          "priceSgd": 1.35,
          "weight": "100g",
          "pricePer100gSgd": 1.35
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=bell%20pepper%20capsicum",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=bell%20pepper%20capsicum",
        "bestListing": {
          "title": "Reviews RedMart Red Capsicum Bell Peppers – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=327236655",
          "priceSgd": 1.95,
          "weight": "130g",
          "pricePer100gSgd": 1.5
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=bell%20pepper%20capsicum",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "cherry tomatoes",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=cherry%20tomatoes",
        "bestListing": {
          "title": "Pasar Cherry Tomatoes  | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/pasar-cherry-tomatoes-250g-10022588",
          "priceSgd": 1.95,
          "weight": "250g",
          "pricePer100gSgd": 0.78
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=cherry%20tomatoes",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=cherry%20tomatoes",
        "bestListing": {
          "title": "Reviews RedMart Cherry Tomato – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=327264049",
          "priceSgd": 1.85,
          "weight": "250g",
          "pricePer100gSgd": 0.74
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=cherry%20tomatoes",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "shiitake mushrooms",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=shiitake%20mushrooms",
        "bestListing": {
          "title": "Golden Boy Shiitake Mushroom - Singapore",
          "url": "https://www.fairprice.com.sg/product/golden-boy-shiitake-mushroom-284g-13129087",
          "priceSgd": 0.97,
          "weight": "284g",
          "pricePer100gSgd": 0.34
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=shiitake%20mushrooms",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=shiitake%20mushrooms",
        "bestListing": {
          "title": "Reviews Mushroom Gourmet Shiitake Mushrooms – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=301104846",
          "priceSgd": 1.48,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=shiitake%20mushrooms",
        "bestListing": {
          "title": "Buy Best Meatballs Singapore | RedMart Grocery",
          "url": "https://redmart.lazada.sg/shop-meatballs/?m=redmart",
          "priceSgd": 13,
          "weight": "1 kg",
          "pricePer100gSgd": 1.3
        }
      }
    ]
  },
  {
    "ingredient": "yellow onion",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=yellow%20onion",
        "bestListing": {
          "title": "Chef Yellow Onion - Large",
          "url": "https://www.fairprice.com.sg/product/chef-yellow-onion-large-700g-10736476",
          "priceSgd": 1.9,
          "weight": "700g",
          "pricePer100gSgd": 0.27
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=yellow%20onion",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=yellow%20onion",
        "bestListing": {
          "title": "Reviews Yellow Onions 700G – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=301078830",
          "priceSgd": 1.45,
          "weight": "700G",
          "pricePer100gSgd": 0.21
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=yellow%20onion",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "garlic",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=garlic",
        "bestListing": {
          "title": "Chef China Old Garlic | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/13000982",
          "priceSgd": 1.6,
          "weight": "200g",
          "pricePer100gSgd": 0.8
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=garlic",
        "bestListing": {
          "title": "Lurpak Garlic Butter  125g",
          "url": "https://shopee.sg/Lurpak-Garlic-Butter-125g-%28EXP-20-8-2025%29-i.784559980.14188349320",
          "priceSgd": 2,
          "weight": "125g",
          "pricePer100gSgd": 1.6
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=garlic",
        "bestListing": {
          "title": "Reviews Peeled Garlic 200G – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=301102837",
          "priceSgd": 1.58,
          "weight": "200G",
          "pricePer100gSgd": 0.79
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=garlic",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "scallions spring onion",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=scallions%20spring%20onion",
        "bestListing": {
          "title": "Chef China Scallion - Singapore",
          "url": "https://www.fairprice.com.sg/product/13140158",
          "priceSgd": 1.3,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=scallions%20spring%20onion",
        "bestListing": {
          "title": "Buy onion ring Products At Sale Prices Online - June 2026 | Shopee Singapore",
          "url": "https://shopee.sg/list/onion%20ring",
          "priceSgd": 3.82,
          "weight": "50g",
          "pricePer100gSgd": 7.64
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=scallions%20spring%20onion",
        "bestListing": {
          "title": "Reviews RedMart Spring Onion (Scallions) – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=1626076584",
          "priceSgd": 1.53,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=scallions%20spring%20onion",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "fresh ginger",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=fresh%20ginger",
        "bestListing": {
          "title": "Pasar Malaysia Young Ginger | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/pasar-young-ginger-200g-10422047",
          "priceSgd": 1.5,
          "weight": "200g",
          "pricePer100gSgd": 0.75
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=fresh%20ginger",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=fresh%20ginger",
        "bestListing": {
          "title": "Reviews Young Ginger – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=3639041801",
          "priceSgd": 1.95,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=fresh%20ginger",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "frozen mixed vegetables",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=frozen%20mixed%20vegetables",
        "bestListing": {
          "title": "Churo Frozen Mixed Vegetables | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/churo-frozen-mixed-vegetables-1-x-500g-90043495",
          "priceSgd": 2.04,
          "weight": "500 G",
          "pricePer100gSgd": 0.41
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=frozen%20mixed%20vegetables",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=frozen%20mixed%20vegetables",
        "bestListing": {
          "title": "Perfect Five Mixed Vegetable  五佳  什豆  (1kg)(Halal)  Min 2 Pkt  Frozen",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000082792427",
          "priceSgd": 3.1,
          "weight": "1kg",
          "pricePer100gSgd": 0.31
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=frozen%20mixed%20vegetables",
        "bestListing": {
          "title": "Buy Everbest Full Product Range | Brand Selection - Lazada Singapore",
          "url": "https://redmart.lazada.sg/everbest/?m=redmart",
          "priceSgd": 5.05,
          "weight": "168 g",
          "pricePer100gSgd": 3.01
        }
      }
    ]
  },
  {
    "ingredient": "cucumber",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=cucumber",
        "bestListing": {
          "title": "Pasar Japanese Cucumber - Singapore",
          "url": "https://www.fairprice.com.sg/product/pasar-japanese-cucumber-250g-10421837",
          "priceSgd": 1.5,
          "weight": "250g",
          "pricePer100gSgd": 0.6
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=cucumber",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=cucumber",
        "bestListing": {
          "title": "Reviews Crunchy Fresh Japanese Cucumber (Kyuri) – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=301122833",
          "priceSgd": 2.5,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=cucumber",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "light soy sauce",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=light%20soy%20sauce",
        "bestListing": {
          "title": "Shop Light Soy Sauce For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/light-soy-sauce",
          "priceSgd": 0.65,
          "weight": "500ml",
          "pricePer100gSgd": 0.13
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=light%20soy%20sauce",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=light%20soy%20sauce",
        "bestListing": {
          "title": "Soy Sauce Best Sellers | Lazada Singapore",
          "url": "https://www.lazada.sg/trending/Soy-Sauce-Top-Deals-This-Month/927366564",
          "priceSgd": 4.65,
          "weight": "500ml",
          "pricePer100gSgd": 0.93
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=light%20soy%20sauce",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "dark soy sauce",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=dark%20soy%20sauce",
        "bestListing": {
          "title": "Shop Dark Soy Sauce For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/dark-soy-sauce",
          "priceSgd": 0.16,
          "weight": "305ml",
          "pricePer100gSgd": 0.05
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=dark%20soy%20sauce",
        "bestListing": {
          "title": "Buy Soy Sauce dark At Sale Prices Online - June 2026 | Shopee Singapore",
          "url": "https://shopee.sg/list/Soy%20Sauce/dark",
          "priceSgd": 7.52,
          "weight": "700ml",
          "pricePer100gSgd": 1.07
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=dark%20soy%20sauce",
        "bestListing": {
          "title": "LKK PREMIUM DARK SOY SAUCE 500ML",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000130480896",
          "priceSgd": 7.2,
          "weight": "500ML",
          "pricePer100gSgd": 1.44
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=dark%20soy%20sauce",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "sesame oil",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=sesame%20oil",
        "bestListing": {
          "title": "Shop Sesame Oil For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/sesame-oil",
          "priceSgd": 3.16,
          "weight": "110ml",
          "pricePer100gSgd": 2.87
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=sesame%20oil",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=sesame%20oil",
        "bestListing": {
          "title": "Double Pagoda 100% Pure Sesame Oil - 150ML (Halal) | Lazada Singapore",
          "url": "https://www.lazada.sg/products/double-pagoda-100-pure-sesame-oil-150ml-halal-i304024035.html",
          "priceSgd": 3.5,
          "weight": "150ML",
          "pricePer100gSgd": 2.33
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=sesame%20oil",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "extra virgin olive oil",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=extra%20virgin%20olive%20oil",
        "bestListing": {
          "title": "FairPrice Olive Oil - Extra Virgin | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/fairprice-olive-oil-extra-virgin-500ml-10927125",
          "priceSgd": 9.5,
          "weight": "500ml",
          "pricePer100gSgd": 1.9
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=extra%20virgin%20olive%20oil",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=extra%20virgin%20olive%20oil",
        "bestListing": null
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=extra%20virgin%20olive%20oil",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "oyster sauce",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=oyster%20sauce",
        "bestListing": {
          "title": "FairPrice Oyster Sauce | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/fairprice-oyster-sauce-480g-13241988",
          "priceSgd": 2.98,
          "weight": "480g",
          "pricePer100gSgd": 0.62
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=oyster%20sauce",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=oyster%20sauce",
        "bestListing": {
          "title": "Oyster Sauce Best Sellers | Lazada Singapore",
          "url": "https://www.lazada.sg/trending/Oyster-Sauce-Top-Deals-This-Month/223783191",
          "priceSgd": 4.86,
          "weight": "510g",
          "pricePer100gSgd": 0.95
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=oyster%20sauce",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "miso paste",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=miso%20paste",
        "bestListing": {
          "title": "Kirei Maruman MSG Free Honzukuri Shiro Miso Paste Tub",
          "url": "https://www.fairprice.com.sg/product/kirei-maruman-msg-free-honzukuri-shiro-miso-paste-tub-500-g-90168715",
          "priceSgd": 6.5,
          "weight": "500 G",
          "pricePer100gSgd": 1.3
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=miso%20paste",
        "bestListing": {
          "title": "Buy Dairy, Eggs & Chilled Food Products Online - Food & Beverages Deals | Shopee Singapore",
          "url": "https://shopee.sg/Dairy-Eggs-Chilled-Food-cat.11011871.11011925",
          "priceSgd": 1.56,
          "weight": "800g",
          "pricePer100gSgd": 0.2
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=miso%20paste",
        "bestListing": {
          "title": "FROZEN MIKO CHAN SHIRO MISO PASTE 1KG/PKT",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000138982924",
          "priceSgd": 9.5,
          "weight": "1KG",
          "pricePer100gSgd": 0.95
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=miso%20paste",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "canned chopped tomatoes",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=canned%20chopped%20tomatoes",
        "bestListing": {
          "title": "Coppola Polpa - Chopped Tomatoes | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/coppola-polpa-chopped-tomatoes-400g-13178991",
          "priceSgd": 2.4,
          "weight": "400g",
          "pricePer100gSgd": 0.6
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=canned%20chopped%20tomatoes",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=canned%20chopped%20tomatoes",
        "bestListing": {
          "title": "Reviews RedMart Italian Chopped Tomatoes – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=3639092664",
          "priceSgd": 2.14,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=canned%20chopped%20tomatoes",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "coconut milk",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=coconut%20milk",
        "bestListing": {
          "title": "Kara UHT Coconut Milk - Light | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/13137108",
          "priceSgd": 1.1,
          "weight": "200ml",
          "pricePer100gSgd": 0.55
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=coconut%20milk",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=coconut%20milk",
        "bestListing": {
          "title": "Reviews Ayam Brand Trim Coconut Milk 200ML – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=301142254",
          "priceSgd": 1.5,
          "weight": "200ML",
          "pricePer100gSgd": 0.75
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=coconut%20milk",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "chicken stock",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=chicken%20stock",
        "bestListing": {
          "title": "Knorr Stock Cubes - Chicken (No Added MSG) | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/knorr-stock-cubes-chicken-no-added-msg-120g-12261304",
          "priceSgd": 3.83,
          "weight": "120g",
          "pricePer100gSgd": 3.19
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=chicken%20stock",
        "bestListing": {
          "title": "Wei Pa (Weipa) Premium Soup Base Can Chinese soup Direct from Japan | Shopee Singapore",
          "url": "https://shopee.sg/Wei-Pa-(Weipa)-Premium-Soup-Base-Can-Chinese-soup-Direct-from-Japan-i.1357168522.28862817942",
          "priceSgd": 0.3,
          "weight": "250g",
          "pricePer100gSgd": 0.12
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=chicken%20stock",
        "bestListing": {
          "title": "MAGGI CONCENTRATE CHICKEN STOCK 1.2KG/BTL",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000139674715",
          "priceSgd": 13.5,
          "weight": "1.2KG",
          "pricePer100gSgd": 1.13
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=chicken%20stock",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "honey",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=honey",
        "bestListing": {
          "title": "FairPrice 100% Pure Honey | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/fairprice-100-pure-honey-500g-13185254",
          "priceSgd": 6.35,
          "weight": "500g",
          "pricePer100gSgd": 1.27
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=honey",
        "bestListing": {
          "title": "Buy raw honey Products At Sale Prices Online - June 2026 | Shopee Singapore",
          "url": "https://shopee.sg/list/raw%20honey",
          "priceSgd": 18.42,
          "weight": "500g",
          "pricePer100gSgd": 3.68
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=honey",
        "bestListing": {
          "title": "Honey Best Sellers | Lazada Singapore",
          "url": "https://www.lazada.sg/trending/Honey-Top-Deals-This-Month/2055554205",
          "priceSgd": 10.35,
          "weight": "500G",
          "pricePer100gSgd": 2.07
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=honey",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "garlic powder",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=garlic%20powder",
        "bestListing": {
          "title": "McCormick Seasoning - Garlic Powder | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/mccormick-garlic-powder-55g-13246392",
          "priceSgd": 4.75,
          "weight": "55g",
          "pricePer100gSgd": 8.64
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=garlic%20powder",
        "bestListing": {
          "title": "Pure Ginger Powder 200g/ bottle 纯生姜粉 | Shopee Singapore",
          "url": "https://shopee.sg/Pure-Ginger-Powder-200g-bottle-%E7%BA%AF%E7%94%9F%E5%A7%9C%E7%B2%89-i.101475186.7180761439",
          "priceSgd": 2,
          "weight": "200g",
          "pricePer100gSgd": 1
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=garlic%20powder",
        "bestListing": {
          "title": "Reviews MasterFoods Garlic Powder Jar – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=301164081",
          "priceSgd": 5.5,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=garlic%20powder",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "black pepper",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=black%20pepper",
        "bestListing": {
          "title": "Churo Black Pepper (Crushed) | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/churo-black-pepper-crushed-1-x-20g-90020291",
          "priceSgd": 1.7,
          "weight": "20 G",
          "pricePer100gSgd": 8.5
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=black%20pepper",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=black%20pepper",
        "bestListing": {
          "title": "Barbecue and Steak Seasoning Black Pepper 500g",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000146728823",
          "priceSgd": 6.87,
          "weight": "500g",
          "pricePer100gSgd": 1.37
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=black%20pepper",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "chili flakes",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=chili%20flakes",
        "bestListing": {
          "title": "Shop Spices For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/spices",
          "priceSgd": 0.65,
          "weight": "29g",
          "pricePer100gSgd": 2.24
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=chili%20flakes",
        "bestListing": {
          "title": "Buy uleg sambal ijo At Sale Prices Online - June 2026 | Shopee Singapore",
          "url": "https://shopee.sg/list/uleg/sambal%20ijo",
          "priceSgd": 6,
          "weight": "190g",
          "pricePer100gSgd": 3.16
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=chili%20flakes",
        "bestListing": {
          "title": "Reviews Ayam Brand Saba Chilli – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=3023876334",
          "priceSgd": 3.45,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=chili%20flakes",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "apple cider vinegar",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=apple%20cider%20vinegar",
        "bestListing": {
          "title": "De Nigris Apple Cider Vinegar | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/de-nigris-apple-cider-vinegar-500-ml-90092499",
          "priceSgd": 6.1,
          "weight": "500 ML",
          "pricePer100gSgd": 1.22
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=apple%20cider%20vinegar",
        "bestListing": {
          "title": "🔥Buy 1 free 1🔥Taishin Taiso Apple Vinegar taishin apple cider 有机瘦身醋 排毒通肠胃 燃烧脂肪 苹果醋 排毒 养颜 免疫力 瘦腿 EXP 06 2027",
          "url": "https://shopee.sg/%F0%9F%94%A5Buy-1-free-1%F0%9F%94%A5Taishin-Taiso-Apple-Vinegar-taishin-apple-cider-%E6%9C%89%E6%9C%BA%E7%98%A6%E8%BA%AB%E9%86%8B-%E6%8E%92%E6%AF%92%E9%80%9A%E8%82%A0%E8%83%83-%E7%87%83%E7%83%A7%E8%84%82%E8%82%AA-%E8%8B%B9%E6%9E%9C%E9%86%8B-%E6%8E%92%E6%AF%92-%E5%85%BB%E9%A2%9C-%E5%85%8D%E7%96%AB%E5%8A%9B-%E7%98%A6%E8%85%BF-EXP-06-2027-i.890319970.51754722884?extraParams=%7B%22display_model_id%22%3A262337206472%2C%22model_selection_logic%22%3A3%7D",
          "priceSgd": 2,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=apple%20cider%20vinegar",
        "bestListing": {
          "title": "Australian Apple Cider Vinegar with mother 250ml The Vinegar Factory NO ADDITIVES",
          "url": "https://www.lazada.sg/videodetail/?video_id=30170874907",
          "priceSgd": 13,
          "weight": "250ml",
          "pricePer100gSgd": 5.2
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=apple%20cider%20vinegar",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "bananas",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=bananas",
        "bestListing": {
          "title": "Sumifru Kamsookwang Banana | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/sumifru-kamsookwang-banana-300g-13129810",
          "priceSgd": 1.95,
          "weight": "300g",
          "pricePer100gSgd": 0.65
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=bananas",
        "bestListing": {
          "title": "9 Items You Can Get From $0.05 With Shopee Wet Market Delivery",
          "url": "https://shopee.sg/blog/items-you-can-get-on-shopee-wet-market-delivery/",
          "priceSgd": 0.05,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=bananas",
        "bestListing": {
          "title": "RIPE CAVENDISH BANANAS IMPORTED FROM PHILIPPINES - PACK OF 6 - ISTANA ROYAL FRUITS",
          "url": "https://www.lazada.sg/videodetail/?video_id=30260526516",
          "priceSgd": 3.45,
          "weight": null,
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=bananas",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "blueberries",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=blueberries",
        "bestListing": {
          "title": "Fresh Blueberries | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/agroberries-premium-blueberry-bleuets-125g-10632060",
          "priceSgd": 3.95,
          "weight": "125g",
          "pricePer100gSgd": 3.16
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=blueberries",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=blueberries",
        "bestListing": {
          "title": "PREMIUM JUMBO BLUEBERRIES IMPORTED INTERNATIONALLY - 125G PACK - ISTANA ROYAL FRUITS",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000042834727",
          "priceSgd": 4.8,
          "weight": "125G",
          "pricePer100gSgd": 3.84
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=blueberries",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "apples",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=apples",
        "bestListing": {
          "title": "Apples<!-- --> | FairPrice Singapore",
          "url": "https://www.fairprice.com.sg/product-listing?collectionSlug=donut-apples---apples&collectionType=tag&metaData=%5Bobject+Object%5D&pageType=tag&tag=donut-apples---apples&title=Apples&url=donut-apples---apples",
          "priceSgd": 1.95,
          "weight": "500g",
          "pricePer100gSgd": 0.39
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=apples",
        "bestListing": {
          "title": "Buy Vegetables Products At Sale Prices Online - June 2026 | Shopee Singapore",
          "url": "https://shopee.sg/list/Vegetables",
          "priceSgd": 4.5,
          "weight": "700G",
          "pricePer100gSgd": 0.64
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=apples",
        "bestListing": {
          "title": "Reviews Large Fuji Apples 4s – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=301086879",
          "priceSgd": 3.5,
          "weight": "4s",
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=apples",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "avocado",
    "catalogCategory": "Produce",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=avocado",
        "bestListing": {
          "title": "Shop Avocados For Everyday Great Value | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/category/avocados-1",
          "priceSgd": 0.4,
          "weight": "3 S",
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=avocado",
        "bestListing": {
          "title": "Buy Vegetables Products At Sale Prices Online - June 2026 | Shopee Singapore",
          "url": "https://shopee.sg/list/Vegetables",
          "priceSgd": 4.5,
          "weight": "700G",
          "pricePer100gSgd": 0.64
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=avocado",
        "bestListing": {
          "title": "Reviews RedMart JUMBO Hass Avocado 2PCS Australia (500G) – Real User Experiences",
          "url": "https://www.lazada.sg/product-reviews/?item_id=3639165142",
          "priceSgd": 9.45,
          "weight": "2PCS",
          "pricePer100gSgd": null
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=avocado",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "raw almonds",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=raw%20almonds",
        "bestListing": {
          "title": "Garden Picks Almond (Natural, Raw) | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/garden-picks-almond-natural-raw-130-g-90047406",
          "priceSgd": 3.91,
          "weight": "130 G",
          "pricePer100gSgd": 3.01
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=raw%20almonds",
        "bestListing": {
          "title": "Whole Almond / Kacang Badam (RAW) 1KG Almond 1kg Raw Almonds 1kg | Shopee Singapore",
          "url": "https://shopee.sg/Whole-Almond-Kacang-Badam-(RAW)-1KG-i.285810110.4944669458",
          "priceSgd": 1,
          "weight": "1KG",
          "pricePer100gSgd": 0.1
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=raw%20almonds",
        "bestListing": {
          "title": "HAHATAO | Raw Steamed Almond 500g",
          "url": "https://www.lazada.sg/videodetail/?video_id=8000134670357",
          "priceSgd": 14.73,
          "weight": "500g",
          "pricePer100gSgd": 2.95
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=raw%20almonds",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "chia seeds",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=chia%20seeds",
        "bestListing": {
          "title": "Gabrielle T Organic Chia Seeds | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/gabrielle-t-organic-chia-seeds-200g-90009690",
          "priceSgd": 4.95,
          "weight": "200 G",
          "pricePer100gSgd": 2.48
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=chia%20seeds",
        "bestListing": {
          "title": "Buy Food & Beverages Products Online | Shopee Singapore",
          "url": "https://shopee.sg/Food-Beverages-cat.11011871",
          "priceSgd": 1.23,
          "weight": "500G",
          "pricePer100gSgd": 0.25
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=chia%20seeds",
        "bestListing": {
          "title": "Grains Best Sellers | Lazada Singapore",
          "url": "https://www.lazada.sg/trending/Grains-Top-AddToCart/1767331170",
          "priceSgd": 7,
          "weight": "500g",
          "pricePer100gSgd": 1.4
        }
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=chia%20seeds",
        "bestListing": null
      }
    ]
  },
  {
    "ingredient": "peanut butter",
    "catalogCategory": "Pantry",
    "vendorOffers": [
      {
        "vendorKey": "fairprice",
        "vendorLabel": "NTUC FairPrice",
        "searchUrl": "https://www.fairprice.com.sg/search?query=peanut%20butter",
        "bestListing": {
          "title": "Fairprice Peanut Butter - Creamy | NTUC FairPrice",
          "url": "https://www.fairprice.com.sg/product/fairprice-peanut-butter-creamy-340g-13231240",
          "priceSgd": 3.5,
          "weight": "340g",
          "pricePer100gSgd": 1.03
        }
      },
      {
        "vendorKey": "shopee",
        "vendorLabel": "Shopee SG",
        "searchUrl": "https://shopee.sg/search?keyword=peanut%20butter",
        "bestListing": {
          "title": "Buy Snacks & Sweets Products Online - Food & Beverages Deals | Shopee Singapore",
          "url": "https://shopee.sg/Snacks-Sweets-cat.11011871.11011998",
          "priceSgd": 7.2,
          "weight": "500G",
          "pricePer100gSgd": 1.44
        }
      },
      {
        "vendorKey": "lazada",
        "vendorLabel": "Lazada SG",
        "searchUrl": "https://www.lazada.sg/catalog/?q=peanut%20butter",
        "bestListing": null
      },
      {
        "vendorKey": "redmart",
        "vendorLabel": "RedMart",
        "searchUrl": "https://redmart.lazada.sg/catalog/?q=peanut%20butter",
        "bestListing": null
      }
    ]
  }
];

const CATALOG_BY_NAME = new Map<string, FoodCatalogEntry>(
  FOOD_CATALOG.map((entry) => [entry.ingredient, entry]),
);

const INGREDIENT_ALIASES: Record<string, string> = {
  scallions: "scallions spring onion",
  "green onions": "scallions spring onion",
  "green onion": "scallions spring onion",
  "spring onion": "scallions spring onion",
  "spring onions": "scallions spring onion",
  shrimp: "frozen prawns",
  prawns: "frozen prawns",
  prawn: "frozen prawns",
  "chicken breast": "boneless chicken breast",
  "chicken thigh": "boneless chicken thigh",
  "cooked jasmine rice": "jasmine rice",
  rice: "jasmine rice",
  "cooked brown rice": "brown rice",
  "cooked quinoa": "quinoa",
  "soy sauce": "light soy sauce",
  "olive oil": "extra virgin olive oil",
  eggs: "fresh eggs",
  egg: "fresh eggs",
  tofu: "firm tofu",
  ginger: "fresh ginger",
  salmon: "salmon fillet",
  "salmon fillet": "salmon fillet",
  spaghetti: "spaghetti pasta",
  pasta: "spaghetti pasta",
  spinach: "baby spinach",
  "rice noodles": "soba noodles",
  "wheat noodles": "udon noodles",
  garlic: "garlic",
  "cherry tomatoes": "cherry tomatoes",
  honey: "honey",
  "chili flakes": "chili flakes",
  "sesame oil": "sesame oil",
  "peanut butter": "peanut butter",
  "oyster sauce": "oyster sauce",
  "bok choy": "xiao bai cai bok choy",
  "bell pepper": "bell pepper capsicum",
  capsicum: "bell pepper capsicum",
  mushrooms: "shiitake mushrooms",
  onion: "yellow onion",
  onions: "yellow onion",
  "greek yogurt": "greek yogurt plain",
  yogurt: "greek yogurt plain",
  oats: "rolled oats",
  almonds: "raw almonds",
  bread: "wholemeal bread",
  potatoes: "russet potatoes",
  potato: "russet potatoes",
  carrot: "carrots",
  banana: "bananas",
  apple: "apples",
  tuna: "canned tuna in water",
  "canned tuna": "canned tuna in water",
  "minced pork": "lean minced pork",
  "minced beef": "lean minced beef",
  "ground pork": "lean minced pork",
  "ground beef": "lean minced beef",
  "canned tomatoes": "canned chopped tomatoes",
  "diced tomatoes": "canned chopped tomatoes",
};

const STOP_TOKENS = new Set([
  "fresh",
  "frozen",
  "canned",
  "cooked",
  "raw",
  "dried",
  "dry",
  "ground",
  "minced",
  "chopped",
  "diced",
  "sliced",
  "shredded",
  "boneless",
  "skinless",
  "lean",
  "plain",
  "light",
  "dark",
  "extra",
  "virgin",
  "whole",
  "organic",
  "baby",
  "large",
  "small",
  "red",
  "green",
  "yellow",
  "white",
  "black",
  "brown",
  "sweet",
  "hot",
  "mild",
  "spicy",
  "in",
  "water",
]);

const GENERIC_HEAD_TOKENS = new Set([
  "butter",
  "oil",
  "sauce",
  "milk",
  "powder",
  "paste",
  "flakes",
  "seeds",
  "stock",
  "vinegar",
  "fillet",
  "bread",
]);

function normalizeName(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ");
}

function tokenizeMeaningful(normalized: string): string[] {
  return normalized
    .split(" ")
    .filter((token) => token.length > 1 && !STOP_TOKENS.has(token));
}

function findCatalogEntry(ingredientName: string): FoodCatalogEntry | undefined {
  const normalized = normalizeName(ingredientName);
  if (!normalized) return undefined;

  const exact = CATALOG_BY_NAME.get(normalized);
  if (exact) return exact;

  const aliasTarget = INGREDIENT_ALIASES[normalized];
  if (aliasTarget) {
    const aliased = CATALOG_BY_NAME.get(aliasTarget);
    if (aliased) return aliased;
  }

  const queryTokens = tokenizeMeaningful(normalized);
  if (queryTokens.length === 0) return undefined;
  const querySet = new Set(queryTokens);

  let bestEntry: FoodCatalogEntry | undefined;
  let bestScore = 0;

  for (const entry of FOOD_CATALOG) {
    const entryTokens = tokenizeMeaningful(entry.ingredient);
    if (entryTokens.length === 0) continue;

    const overlapping = entryTokens.filter((token) => querySet.has(token));
    if (overlapping.length === 0) continue;

    if (
      overlapping.length === 1 &&
      GENERIC_HEAD_TOKENS.has(overlapping[0]!)
    ) {
      continue;
    }

    const queryCoverage = overlapping.length / queryTokens.length;
    const entryCoverage = overlapping.length / entryTokens.length;
    const score = (queryCoverage + entryCoverage) / 2;

    if (overlapping.length >= 2 || (queryCoverage >= 0.5 && entryCoverage >= 0.5)) {
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }
  }

  return bestEntry;
}

export function getCatalogCategory(ingredientName: string): GroceryCategory | undefined {
  return findCatalogEntry(ingredientName)?.catalogCategory;
}

export function matchGroceryCatalog(ingredientName: string): GroceryCatalogMatch | undefined {
  const entry = findCatalogEntry(ingredientName);
  if (!entry) return undefined;

  let bestOffer: VendorOffer | null = null;
  for (const offer of entry.vendorOffers) {
    const price = offer.bestListing?.priceSgd;
    if (typeof price === "number" && price > 0) {
      if (
        bestOffer === null ||
        bestOffer.bestListing?.priceSgd == null ||
        price < bestOffer.bestListing.priceSgd
      ) {
        bestOffer = offer;
      }
    }
  }

  return {
    matchedIngredient: entry.ingredient,
    bestPriceSgd: bestOffer?.bestListing?.priceSgd ?? null,
    bestVendorLabel: bestOffer?.vendorLabel ?? null,
    bestProductTitle: bestOffer?.bestListing?.title ?? null,
    bestProductUrl: bestOffer?.bestListing?.url ?? null,
    bestWeight: bestOffer?.bestListing?.weight ?? null,
    pricePer100gSgd: bestOffer?.bestListing?.pricePer100gSgd ?? null,
    vendorOffers: entry.vendorOffers,
  };
}
