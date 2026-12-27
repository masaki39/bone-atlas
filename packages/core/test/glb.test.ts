import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { atlas } from "./helpers";

// ほかのビューアや PowerPoint に直接入れても、黒くならず、出典が付いているように
it("どのモデルにも、金属でない材質・名前・出典が入っている", () => {
  for (const { id, file } of [...atlas.manifest.bones, ...(atlas.manifest.structures ?? [])]) {
    const data = readFileSync(new URL(`../../../assets/${file}`, import.meta.url));
    const doc = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)).toString());
    expect(data.readUInt32LE(8), id).toBe(data.length);
    expect(doc.asset.copyright, id).toContain("BodyParts3D");
    expect(doc.nodes[0].name).toBe(id);
    expect(doc.materials[doc.meshes[0].primitives[0].material].pbrMetallicRoughness.metallicFactor, id).toBe(0);
  }
});
