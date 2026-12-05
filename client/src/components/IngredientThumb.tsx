import type { GroceryCategory } from "@elunch/shared";
import type { ReactNode } from "react";

interface IngredientVisual {
  bg: string;
  border: string;
  render: () => ReactNode;
}

function matchIngredientVisual(
  rawName: string,
  category?: GroceryCategory,
): IngredientVisual {
  const n = rawName.toLowerCase();

  // Baby spinach / leafy greens / bok choy
  if (n.includes("spinach") || n.includes("bok choy") || n.includes("kale") || n.includes("lettuce")) {
    return {
      bg: "#e6f4ea",
      border: "#b7dfc2",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M16 26C10 24 7 18 9 11C11 6 16 5 16 5C16 5 21 6 23 11C25 18 22 24 16 26Z" fill="#2e7d32" />
          <path d="M16 7V26" stroke="#a5d6a7" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M16 13L11.5 10.5M16 17.5L20.5 14.5M16 21L12 18.5" stroke="#a5d6a7" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      ),
    };
  }

  // Scallions / spring onion / chives
  if (n.includes("scallion") || n.includes("spring onion") || n.includes("chive")) {
    return {
      bg: "#eaf5e4",
      border: "#c2dfb4",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M10 25L15 7" stroke="#388e3c" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M15 26L21 8" stroke="#4caf50" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M9 26L11.5 19" stroke="#f5f5dc" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M14.5 26.5L17 20" stroke="#f5f5dc" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="22.5" cy="22" rx="3" ry="2.2" fill="#66bb6a" stroke="#2e7d32" strokeWidth="1" />
          <circle cx="22.5" cy="22" r="1" fill="#e8f5e9" />
        </svg>
      ),
    };
  }

  // Cherry tomatoes / tomato
  if (n.includes("tomato")) {
    return {
      bg: "#fdecea",
      border: "#f5c2bc",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <circle cx="12.5" cy="18.5" r="6" fill="#e53935" />
          <circle cx="20" cy="16" r="5.5" fill="#ef5350" />
          <circle cx="10.8" cy="16.5" r="1.4" fill="#ffcdd2" opacity="0.7" />
          <circle cx="18.5" cy="14" r="1.3" fill="#ffcdd2" opacity="0.7" />
          <path d="M12.5 12.5L14 9M20 10.5L18.5 8M14 9L18.5 8" stroke="#2e7d32" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ),
    };
  }

  // Garlic
  if (n.includes("garlic")) {
    return {
      bg: "#f7f3eb",
      border: "#dfd4c0",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M16 6C15 10 9 13 9 19C9 23.5 12.2 26 16 26C19.8 26 23 23.5 23 19C23 13 17 10 16 6Z" fill="#f5efe6" stroke="#c8b9a6" strokeWidth="1.3" />
          <path d="M16 8C14 13 13.5 19 14.5 25.5M16 8C18 13 18.5 19 17.5 25.5" stroke="#d5c7b5" strokeWidth="1.1" fill="none" />
          <path d="M16 6V4.5" stroke="#a68b6b" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ),
    };
  }

  // Ginger
  if (n.includes("ginger")) {
    return {
      bg: "#fbf2df",
      border: "#e6cfa0",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M8 21C7 17 10 14 14 14C15 10 18 8 21 9C23 10 23 13 21 15C24 16 25 19 23 22C21 24.5 16 24 13 23.5C10 23.5 8.5 23 8 21Z" fill="#d4a359" stroke="#9e7130" strokeWidth="1.2" />
          <circle cx="11.5" cy="19.5" r="2.2" fill="#f3d9a4" />
          <path d="M16 14C17 15.5 16.5 18 15 19.5" stroke="#9e7130" strokeWidth="1" strokeLinecap="round" fill="none" />
        </svg>
      ),
    };
  }

  // Lemon / lime / citrus
  if (n.includes("lemon") || n.includes("lime")) {
    const isLime = n.includes("lime");
    return {
      bg: isLime ? "#ecf7e4" : "#fef9db",
      border: isLime ? "#bfe0a8" : "#f0df8a",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <ellipse cx="16" cy="16.5" rx="9.5" ry="7.5" transform="rotate(-20 16 16.5)" fill={isLime ? "#7cb342" : "#fdd835"} stroke={isLime ? "#558b2f" : "#d4a600"} strokeWidth="1.3" />
          <ellipse cx="15" cy="14" rx="3.2" ry="1.3" transform="rotate(-20 15 14)" fill="#ffffff" opacity="0.55" />
        </svg>
      ),
    };
  }

  // Eggs
  if (n.includes("egg")) {
    return {
      bg: "#fdf4e3",
      border: "#ebd4aa",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <ellipse cx="12.5" cy="17.5" rx="5.8" ry="7.5" transform="rotate(-12 12.5 17.5)" fill="#f3d5b5" stroke="#c49a6c" strokeWidth="1.2" />
          <circle cx="20.5" cy="18.5" r="6" fill="#ffffff" stroke="#e2d9cc" strokeWidth="1.2" />
          <circle cx="20.5" cy="18.5" r="3" fill="#f59e0b" />
        </svg>
      ),
    };
  }

  // Chicken breast / poultry
  if (n.includes("chicken")) {
    return {
      bg: "#fceee8",
      border: "#ecc8b8",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M8 20C7 14 12 9 18 9C23 9 25 12 24 16C23 21 17 24 12 23.5C9.5 23.2 8.5 22 8 20Z" fill="#f2b8a2" stroke="#c97a63" strokeWidth="1.3" />
          <path d="M12 14.5C15 13 18.5 13 21 14.5M11.5 18.5C14.5 17.5 17.5 17.5 19.5 18.5" stroke="#fce4da" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      ),
    };
  }

  // Salmon fillet / fish
  if (n.includes("salmon") || n.includes("fish")) {
    return {
      bg: "#fdebe4",
      border: "#f5c4b3",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect x="6" y="10" width="20" height="12" rx="4.5" transform="rotate(-10 16 16)" fill="#fa8061" stroke="#c95238" strokeWidth="1.3" />
          <path d="M10 11L12.5 21.5M15.5 10.2L18 20.5M21 9.5L23 19.5" stroke="#ffd8cc" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ),
    };
  }

  // Shrimp / prawn
  if (n.includes("shrimp") || n.includes("prawn")) {
    return {
      bg: "#fdece6",
      border: "#f4c2b2",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M21 10C15 7 9 11 9.5 17C10 22 15 24 19.5 22C21.5 21 21 18.5 19 18.5C17 18.5 15.5 17.5 15.5 16C15.5 14 18 13 21 13.5Z" fill="#fb8c68" stroke="#c94f2c" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M21 10L24.5 8.5M21 12L25 12" stroke="#c94f2c" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      ),
    };
  }

  // Firm tofu
  if (n.includes("tofu")) {
    return {
      bg: "#f6f2e6",
      border: "#ddd4bd",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect x="7" y="12" width="11" height="11" rx="2" fill="#faf5e8" stroke="#c9bc9c" strokeWidth="1.3" />
          <rect x="14" y="8" width="11" height="11" rx="2" fill="#fffdf6" stroke="#c9bc9c" strokeWidth="1.3" />
          <circle cx="17.5" cy="12" r="0.8" fill="#d6cbb2" />
          <circle cx="21" cy="15" r="0.8" fill="#d6cbb2" />
        </svg>
      ),
    };
  }

  // Canned chickpeas / beans / lentils
  if (n.includes("chickpea") || n.includes("bean")) {
    return {
      bg: "#f9f0df",
      border: "#e3cca4",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <circle cx="12" cy="13" r="4.2" fill="#e0b575" stroke="#a67a3e" strokeWidth="1.2" />
          <circle cx="20.5" cy="14" r="4.2" fill="#d8a965" stroke="#a67a3e" strokeWidth="1.2" />
          <circle cx="15.5" cy="20.5" r="4.4" fill="#e6be82" stroke="#a67a3e" strokeWidth="1.2" />
        </svg>
      ),
    };
  }

  // Butter
  if (n.includes("butter") && !n.includes("peanut")) {
    return {
      bg: "#fef9df",
      border: "#eedc92",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <polygon points="7,17 18,11 26,15 15,21" fill="#fde047" stroke="#ca8a04" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="7,17 15,21 15,25 7,21" fill="#facc15" stroke="#ca8a04" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="15,21 26,15 26,19 15,25" fill="#eab308" stroke="#ca8a04" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      ),
    };
  }

  // Feta cheese / cheese
  if (n.includes("feta") || n.includes("cheese")) {
    return {
      bg: "#f7f5ee",
      border: "#dad4c3",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <polygon points="7,20 16,9 25,14 25,22 7,22" fill="#fffdf7" stroke="#b8b09c" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="14" cy="17" r="1.2" fill="#d6d0c0" />
          <circle cx="19.5" cy="16" r="1" fill="#d6d0c0" />
          <circle cx="21" cy="19.5" r="0.9" fill="#d6d0c0" />
        </svg>
      ),
    };
  }

  // Peanut butter
  if (n.includes("peanut")) {
    return {
      bg: "#f7ebd9",
      border: "#dfc198",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect x="9.5" y="10" width="13" height="15" rx="3" fill="#b87333" stroke="#7c4a1d" strokeWidth="1.3" />
          <rect x="10.5" y="7" width="11" height="3.5" rx="1.2" fill="#d97706" stroke="#7c4a1d" strokeWidth="1.2" />
          <rect x="11" y="14.5" width="10" height="6" rx="1" fill="#fef3c7" />
        </svg>
      ),
    };
  }

  // Honey
  if (n.includes("honey")) {
    return {
      bg: "#fef4d8",
      border: "#f0d182",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect x="9.5" y="11" width="13" height="14" rx="4" fill="#f59e0b" stroke="#b45309" strokeWidth="1.3" />
          <rect x="11" y="7.5" width="10" height="3.5" rx="1.2" fill="#fde68a" stroke="#b45309" strokeWidth="1.2" />
          <path d="M13 15.5H19M13 18.5H19" stroke="#fef3c7" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      ),
    };
  }

  // Soy sauce
  if (n.includes("soy sauce") || n.includes("tamari")) {
    return {
      bg: "#efe8e2",
      border: "#cfc1b4",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M13 7H19L21 14V24C21 25 20 26 19 26H13C12 26 11 25 11 24V14L13 7Z" fill="#3e2723" stroke="#1b0f0c" strokeWidth="1.2" />
          <rect x="13" y="5" width="6" height="2.8" rx="1" fill="#d32f2f" />
          <rect x="12.5" y="16" width="7" height="5" rx="0.8" fill="#f5e6cc" />
        </svg>
      ),
    };
  }

  // Olive oil / sesame oil / oil
  if (n.includes("oil")) {
    const isSesame = n.includes("sesame");
    return {
      bg: isSesame ? "#f8edda" : "#eef4df",
      border: isSesame ? "#dfc596" : "#c8d9a4",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M13.5 8H18.5L20.5 14V24C20.5 25 19.5 26 18.5 26H13.5C12.5 26 11.5 25 11.5 24V14L13.5 8Z" fill={isSesame ? "#c68427" : "#9db84d"} stroke={isSesame ? "#85520e" : "#5e7521"} strokeWidth="1.2" />
          <rect x="14" y="5" width="4" height="3" rx="0.8" fill="#6b7280" />
          <path d="M14 16V22" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" opacity="0.5" />
        </svg>
      ),
    };
  }

  // Chili flakes / chili
  if (n.includes("chili") || n.includes("chilli") || n.includes("pepper")) {
    return {
      bg: "#fdebe8",
      border: "#f3bfb6",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M21 9C16 11 11 16 9 23C14 23 20 19 23 13C23.5 11 22.5 9.5 21 9Z" fill="#d32f2f" stroke="#8e1b1b" strokeWidth="1.2" />
          <path d="M21 9L23.5 6.5" stroke="#2e7d32" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ),
    };
  }

  // Rice
  if (n.includes("rice") && !n.includes("noodle")) {
    return {
      bg: "#f5f2ea",
      border: "#dbd4c3",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M7 16C7 11.5 11 9.5 16 9.5C21 9.5 25 11.5 25 16Z" fill="#ffffff" stroke="#d4cec0" strokeWidth="1.2" />
          <path d="M6.5 16H25.5C25 21.5 21 25 16 25C11 25 7 21.5 6.5 16Z" fill="#374151" stroke="#1f2937" strokeWidth="1.2" />
          <circle cx="13" cy="13" r="0.8" fill="#cbd5e1" />
          <circle cx="17" cy="12" r="0.8" fill="#cbd5e1" />
          <circle cx="19.5" cy="14" r="0.8" fill="#cbd5e1" />
        </svg>
      ),
    };
  }

  // Spaghetti / noodles / pasta
  if (n.includes("spaghetti") || n.includes("noodle") || n.includes("pasta")) {
    const isRiceNoodle = n.includes("rice noodle");
    return {
      bg: "#fbf4e2",
      border: "#e6d3a5",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <path d="M7 13C11 9 21 9 25 13M6.5 17C11 13 21 13 25.5 17M7.5 21C11.5 17.5 20.5 17.5 24.5 21" stroke={isRiceNoodle ? "#d6cfc2" : "#d99b26"} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M8 15C12 11.5 20 11.5 24 15M8 19C12 15.5 20 15.5 24 19" stroke={isRiceNoodle ? "#ffffff" : "#f5c451"} strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      ),
    };
  }

  // Category fallback for custom added items (oats, milk, onion, etc.)
  if (category === "Produce") {
    return {
      bg: "#eaf4ea",
      border: "#c2dec3",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <circle cx="16" cy="17.5" r="7.5" fill="#43a047" />
          <path d="M16 10V6.5M16 8.5C18.5 7 20.5 7.5 21 9" stroke="#2e7d32" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </svg>
      ),
    };
  }
  if (category === "Protein") {
    return {
      bg: "#fceee8",
      border: "#ebc5b6",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect x="7" y="10" width="18" height="12" rx="6" fill="#e07a5f" />
          <circle cx="13" cy="16" r="2.2" fill="#f7d6c8" />
        </svg>
      ),
    };
  }
  if (category === "Dairy") {
    return {
      bg: "#f6f4ec",
      border: "#dad3be",
      render: () => (
        <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
          <rect x="10" y="9" width="12" height="16" rx="2.5" fill="#ffffff" stroke="#b5ad98" strokeWidth="1.3" />
          <rect x="10" y="14" width="12" height="4" fill="#93c5fd" />
        </svg>
      ),
    };
  }
  return {
    bg: "#f5efe4",
    border: "#ddd1bc",
    render: () => (
      <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
        <rect x="9.5" y="10" width="13" height="15" rx="3" fill="#d4a373" stroke="#9c6644" strokeWidth="1.2" />
        <rect x="11" y="7" width="10" height="3.2" rx="1" fill="#e9edc9" stroke="#9c6644" strokeWidth="1.1" />
      </svg>
    ),
  };
}

export function IngredientThumb({
  name,
  category,
  size = "md",
}: {
  name: string;
  category?: GroceryCategory;
  size?: "sm" | "md";
}) {
  const visual = matchIngredientVisual(name, category);
  const dim = size === "sm" ? "h-7 w-7 rounded-lg p-0.5" : "h-9 w-9 rounded-xl p-1";

  return (
    <span
      role="img"
      aria-label={name}
      style={{
        backgroundColor: visual.bg,
        borderColor: visual.border,
      }}
      className={`inline-flex shrink-0 items-center justify-center border shadow-xs ${dim}`}
    >
      {visual.render()}
    </span>
  );
}
