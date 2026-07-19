const colorMap: Record<string, { bg: string; text: string; dot: string }> = {
  emerald: { bg: "bg-category-emerald/10", text: "text-category-emerald", dot: "bg-category-emerald" },
  amber: { bg: "bg-category-amber/10", text: "text-category-amber", dot: "bg-category-amber" },
  rose: { bg: "bg-category-rose/10", text: "text-category-rose", dot: "bg-category-rose" },
  sky: { bg: "bg-category-sky/10", text: "text-category-sky", dot: "bg-category-sky" },
  slate: { bg: "bg-category-slate/10", text: "text-category-slate", dot: "bg-category-slate" },
};

export function getCategoryStyle(colorToken: string) {
  return colorMap[colorToken] ?? colorMap.slate;
}
