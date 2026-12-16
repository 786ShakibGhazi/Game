import { describe, expect, it } from "vitest";
import { slug } from "./app-utils";

describe("Nexora route utilities", () => {
  it("creates stable tool slugs", () => {
    expect(slug("Image Compressor")).toBe("/image-compressor");
  });

  it("handles punctuation and whitespace", () => {
    expect(slug("  QR Code Generator  ")).toBe("/qr-code-generator");
  });
});
