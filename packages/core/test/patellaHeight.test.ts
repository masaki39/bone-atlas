import { expect, it } from "vitest";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { stageMeasures } from "../src/three/stageMeasures";
import { atlas } from "./helpers";

it("puts the drawn heights on the right side of the normal ranges", () => {
  const m = stageMeasures(atlas, SCENARIO_BY_ID["patella-height"]);
  const [normal, baja, alta] = m["ISI-L"].map((isi, i) => [isi, m["CDI-L"][i]]);
  expect(normal[0]).toBeGreaterThan(0.8); expect(normal[0]).toBeLessThan(1.2);
  expect(normal[1]).toBeGreaterThan(0.6); expect(normal[1]).toBeLessThan(1.3);
  expect(baja[0]).toBeLessThan(0.8); expect(baja[1]).toBeLessThan(0.6);
  expect(alta[0]).toBeGreaterThan(1.2); expect(alta[1]).toBeGreaterThan(1.3);
});

it("distalization lowers the Caton–Deschamps index but not the Insall–Salvati ratio", () => {
  const m = stageMeasures(atlas, SCENARIO_BY_ID["tubercle-distalization"]);
  expect(m["ISI-L"].at(-1)!).toBeCloseTo(m["ISI-L"][0], 1);
  expect(m["CDI-L"][0]).toBeGreaterThan(1.3);
  expect(m["CDI-L"].at(-1)!).toBeGreaterThan(0.6);
  expect(m["CDI-L"].at(-1)!).toBeLessThan(1.2);
});
