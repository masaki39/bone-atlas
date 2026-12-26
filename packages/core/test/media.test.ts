import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { caseSheet, caseVideo, mediaSources, stageImages, VIDEO } from "../../../apps/demo/lib/media";
import { scenarioRecord, SCENARIOS } from "../src";

describe("症例の画像と動画の URL", () => {
  it("データに書く URL は、すべての症例で配信の口が受け付ける", () => {
    for (const s of SCENARIOS) {
      const phases = scenarioRecord(s).stages.map((x) => x.phase);
      const urls = [...phases.flatMap((p) => Object.values(stageImages("", s.id, p))), caseVideo("", s.id, phases).mp4, caseSheet("", s.id)].flatMap((x) => [x.en, x.ja]);
      for (const u of urls) {
        const [, , id, file] = u.split("/");
        expect(mediaSources(id, file), u).not.toBeNull();
      }
    }
  });
  it("日本語のものがなければ英語のものを使い、ほかのファイルは配らない", () => {
    expect(mediaSources("pso", "33.3-clear.ja.png")!.map((u) => u.split("/").pop())).toEqual(["33.3-clear.ja.png", "33.3-clear.png"]);
    for (const [id, file] of [["..", "after.png"], ["pso", "commit.txt"], ["pso", "../after.png"], ["pso", "after.png?x"]]) expect(mediaSources(id, file)).toBeNull();
  });
  it("動画の時刻は、描く側の時間割と同じ", () => {
    const [, hold, move] = /\[FPS, HOLD, MOVE\] = \[\d+, ([\d.]+), ([\d.]+)\]/.exec(readFileSync(new URL("../../../tools/media.mjs", import.meta.url), "utf8"))!;
    expect(VIDEO).toEqual({ hold: Number(hold), move: Number(move) });
    expect(caseVideo("", "pso", ["before", "50", "after"])).toMatchObject({ seconds: 7.6, stops: [{ at: 0.6 }, { at: 3.8 }, { at: 7 }] });
  });
});
