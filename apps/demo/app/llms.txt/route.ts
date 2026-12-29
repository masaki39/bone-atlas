import { SCENARIOS } from "bone-atlas";
import { caseLines, REGION_LISTS, regionListPath, regionTitle } from "@/lib/caseLists";
import { casePath, DATA_INDEX, DATA_PAGE, DATA_SEARCH, dataPath } from "@/lib/caseUrl";
import { embedCode, embedPath } from "@/lib/cases";
import { REPO_URL, SITE, SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

/** AI エージェント向けの説明 (https://llmstxt.org)。このサイトの URL を渡されたエージェントが、これだけで症例を載せられるように書く。 */
export function GET() {
  const body = `# ${SITE_NAME}

> 3D bone models and ${SCENARIOS.length} animated before/after scenarios of orthopaedic disease, trauma and surgery, for teaching and slides. English and Japanese. Text, pictures and videos: CC BY 4.0. Code: MIT.

Put a case on any web page. No install and no build:

\`\`\`html
${embedCode("pso")}
\`\`\`

- \`case\`: a case ID (see Find a case). The ID is also the last part of a case page's URL (${SITE}${casePath("pso")}).
- \`phase\`: \`before\`, \`after\` or \`0\`-\`100\` (percent). Without it the case plays from before to after. Every \`stages[].phase\` in the case's JSON works here.
- \`view\`: \`left\`, \`right\`, \`anterior\`, \`posterior\`, \`superior\`, \`inferior\`. \`lang\`: \`en\` or \`ja\`. \`loop\`: repeats. \`plain\`: no labels, names or measurement lines, for adding your own text. A script can change any attribute later (buttons for the stages: \`el.setAttribute("phase", "50")\`).
- Any number of them can go on one page: each loads when it comes near the screen and starts to play when it is seen (on a hidden slide, when the slide opens). The script tag is needed once. Saved as a PDF from Chrome, each becomes a still picture.
- Where only a link or an iframe works (Notion, Google Sites, Moodle): ${SITE}${embedPath("pso")}. The attributes above work as URL parameters (\`?phase=after&lang=ja\`).
- The size is set with CSS (\`bone-atlas { height: 600px }\`). The name of the stage and both credits are shown inside. The measured values are not: take them from the JSON below.
- Pages that cannot load from a CDN (Claude artifacts, offline slides): \`git clone --depth 1 ${REPO_URL}\`, then \`node bone-atlas/tools/cdn.mjs --pack my-page pso plif\` (the IDs of all cases on the page; only the bones they need are packed) writes data.js and bone-atlas.js to put next to the page. Load both with plain script tags in this order, without \`type="module"\`; the page then also works when opened as a file. The JavaScript API is \`window.BoneAtlas\`.
- Data for programs (JSON, no key, any origin; ${SITE}${DATA_PAGE} explains every field and links the JSON of every case): ${SITE}${DATA_SEARCH}?q=PLIF finds cases with their region, category and summary; ${SITE}${DATA_INDEX} lists every case in the same form (large, about 750 KB); ${SITE}${dataPath("pso")} has one case with teaching points, estimated values, the meaning of each color in the pictures (\`legend\`; \`line: true\` marks the lines drawn for an angle or distance; metal implants and plain bone are not listed; shading makes a color on screen lighter or darker), stages (each with a URL; \`step\` is the full caption), measurements of the drawn bones (\`measures[].values\`, one per stage in the order of \`stages\`: angles, slip, leg length and so on; they describe this model, not patients; the skeleton itself is not perfectly neutral, for example 9% slip at a normal L4/5, so show the change from the first stage), references (\`sources[].citation\` is ready to paste under a figure) with how each was checked (\`status\`; English texts in \`en\`), related cases, the classifications used for it (\`classifications\`) and, for a classification, the cases it is used for (\`classifies\`), in English and Japanese.
- Pictures and video for PowerPoint, Keynote, documents and web pages (no key, any origin, credit already in the file). They are also listed in each case's JSON (\`stages[].image\`, \`stages[].transparentImage\`, \`allStagesImage\`, \`video\`). A person can download them with the save button of each row in the list at ${SITE}/cases:
  - ${SITE}/media/pso/slides.pptx: a PowerPoint file (\`slidesFile\` in the JSON): title and summary, one slide per stage with its picture on a white background, every stage in one picture, and the teaching points, with references in the notes. The text can be edited. Use it as it is, or copy slides from it.
  - ${SITE}/media/pso/after.png: one stage, 1920x1080 PNG on a dark background. The name is the stage's \`phase\` in the JSON (\`before\`, \`after\`, or a number for a step in between).
  - ${SITE}/media/pso/after-clear.png: the same with a transparent background.
  - ${SITE}/media/pso/all.png: every stage (each type of a classification, each step of an operation) side by side in one 1920x1080 picture, with the case name and the name of each stage. One slide shows the whole case.
  - ${SITE}/media/pso/animation.mp4: before to after, 1280x720 H.264 without sound, stopping at every stage (\`video.stops\` has the times). It has labels but no captions: write the names of the stages beside it.
  - \`.ja\` before the extension (\`after.ja.png\`, \`animation.ja.mp4\`, \`slides.ja.pptx\`) gives Japanese labels. For PowerPoint, download the files and insert them; do not link to them. To arrange the stages yourself, crop each picture to its center square (python-pptx: \`crop_left = crop_right = 0.21875\`): the bones the case is about fit in it; labels and measured values at the sides can be cut off, so keep the full width when you need them. The credit line is at the bottom left, so after cropping write both credits on the slide. A 404 means the files of a new case are still being made: use the embed or another case.
- A case as a 3D model that turns inside a PowerPoint slide (GLB): a person can save it from the case page (Save > 3D model); a script in a browser can call \`viewer.exportGlb(name)\` of the JavaScript API.
- Bones and anatomical landmarks for your own 3D page or calculation (no key, any origin): ${SITE}/atlas/manifest.json lists every bone (\`bones[].file\`, a glTF model at ${SITE}/atlas/models/femur_L.glb and so on, already in place in one skeleton) and \`landmarks\` (\`id\`, \`bone\`, English and Japanese name, \`position\`). Millimeters; +X is the patient's left, +Y up, +Z forward. Points corrected by hand are in ${SITE}/atlas/landmarks.manual.json (by \`id\`): use those positions first. Credit BodyParts3D as below.
- Full guide: ${REPO_URL}#readme. JavaScript API: ${REPO_URL}/blob/main/packages/core/README.md

License: case text, pictures and videos are CC BY 4.0 (commercial use allowed); code is MIT. Keep both credits visible:
- ${SITE_NAME} (${SITE}), CC BY 4.0
- 3D models: BodyParts3D, (c) The Database Center for Life Science, CC BY 4.0

Developed by AI and may contain errors. Schematic for teaching: not for diagnosis or surgical planning. Values without a source are listed as estimates on each case page.

## Find a case

- Search, in English or Japanese, abbreviations included: ${SITE}${DATA_SEARCH}?q=PLIF (JSON, \`&limit=\` up to 50). When no case name matches every word, \`near\` has the closest cases (it also understands "knee surgery" or "broken heel"); \`cases\` then holds only cases that mention the words
${REGION_LISTS.map((g) => `- [${regionTitle(g)}](${SITE}${regionListPath(g.region)}): ${g.count} cases, English and Japanese names`).join("\n")}

All ${SCENARIOS.length} IDs follow, by region. This page is long: if your copy is cut off, use the search or the lists above.

${REGION_LISTS.map((g) => caseLines(g, "##")).join("\n")}`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
