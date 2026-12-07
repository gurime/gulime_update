export const TESLA_EXTERIOR_COLORS = [
  { id: "pearl-white", name: "Pearl White", swatch: "#f3f4f6" },
  { id: "solid-black", name: "Solid Black", swatch: "#1f2937" },
  { id: "ultra-red", name: "Ultra Red", swatch: "#dc2626" },
  { id: "marine-blue", name: "Marine Blue", swatch: "#1d4ed8" },
] as const;

export type TeslaExteriorColorId =
  (typeof TESLA_EXTERIOR_COLORS)[number]["id"];

export function getTeslaExteriorColorName(colorId: string): string {
  return (
    TESLA_EXTERIOR_COLORS.find((color) => color.id === colorId)?.name ??
    colorId
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  );
}

export function getDefaultTeslaExteriorColor(product: {
  slug: string;
  name: string;
}): TeslaExteriorColorId | "" {
  return product.slug.includes("tesla-model-3") ||
    product.name.toLocaleLowerCase().includes("tesla model 3")
    ? TESLA_EXTERIOR_COLORS[0].id
    : "";
}
