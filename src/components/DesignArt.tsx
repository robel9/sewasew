import type { DesignSpec } from "@/lib/types";
import ProductArt from "./ProductArt";

export default function DesignArt({ spec, view = "front", backdrop = "#EFEBE5", scale = 0.9, label }: { spec: DesignSpec; view?: "front" | "back" | "detail"; backdrop?: string; scale?: number; label?: string }) {
  return (
    <ProductArt
      garment={spec.garment}
      fabric={spec.fabricHex}
      band={spec.bandHex}
      pattern={spec.pattern}
      placement={spec.placement}
      embroidery={spec.embroidery}
      sleeve={spec.garment === "dress" ? "long" : spec.sleeve}
      view={view}
      backdrop={backdrop}
      scale={view === "detail" ? 1 : scale}
      label={label ?? "Your design"}
    />
  );
}
