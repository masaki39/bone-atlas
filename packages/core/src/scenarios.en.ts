import { STEP_ASSUMPTION_EN } from "./scenarioKit";
import { ROOT_ASSUMPTION_EN } from "./scenarios/roots";

/** English text of the built-in scenarios (the Japanese text lives in scenarios.ts). */
export interface ScenarioText {
  name: string;
  /** one or two sentences */
  summary: string;
  /** teaching points */
  points: string[];
  beforeLabel: string;
  afterLabel: string;
  /** numbers in this scenario that were estimated or chosen for illustration, not taken from a source (shown to the reader as such) */
  assumptions?: string[];
  /** what is done on the way from each state to the next, for a scenario with intermediate `steps` (one more than `steps`) */
  steps?: string[];
}

const t = (name: string, summary: string, points: string[], beforeLabel: string, afterLabel: string, assumptions?: string[], steps?: string[]): ScenarioText => ({
  name,
  summary,
  points,
  beforeLabel,
  afterLabel,
  ...(assumptions && { assumptions }),
  ...(steps && { steps }),
});

const OPLL_POINTS = ["Found in about 2–6% of people in Japan, mostly without symptoms", "An anterior approach is considered when it fills 60% or more of the canal, or when the K-line is negative (the ossification crosses the line joining the middle of the canal at C2 and C7)"];

const OPLL_ASSUMPTIONS = ["Thickness (up to 5–6 mm), width (about 12 mm) and the distribution of thickness by level were chosen for illustration"];

export const SCENARIO_TEXT_EN: Record<string, ScenarioText> = {
  // ---------------------------------------------------------------- normal
  "pelvic-tilt": t(
    "Pelvic retroversion and PI = PT + SS",
    "When the pelvis rotates backwards about the hip axis, PT increases and SS decreases. As the sacrum becomes vertical, the lumbar spine loses the same amount of lordosis and moves towards kyphosis. PI is fixed by the shape of the pelvis and does not change.",
    ["PI = PT + SS always holds", "Lumbar lordosis (LL) falls with SS: the pelvis cannot retrovert alone while the trunk stays upright", "Retroversion compensates for missing lordosis (PT > 20° is the usual threshold)", "PI is a morphological parameter, independent of posture. It increases during growth and is nearly constant in adults"],
    "Neutral",
    "Retroverted 20°",
    ["Pelvic retroversion and loss of lordosis are taken as 1:1, so that the spine above L1 keeps its inclination"],
  ),
  "lumbopelvic-rhythm": t(
    "Forward bending and lumbopelvic rhythm",
    "In forward bending the lumbar spine loses lordosis and the pelvis tilts forward at the hips. How the motion is shared between them is the lumbopelvic rhythm.",
    ["Early in forward bending the lumbar spine flexes; deeper down, the pelvis tilts forward at the hips", "After lumbar fusion the hips make up the difference. If they are stiff, bending and putting on socks become hard", "Tight hamstrings hold the pelvis back and load the lumbar spine"],
    "Standing",
    "Forward bending",
  ),
  "global-alignment": t(
    "Global sagittal alignment",
    "Cervical lordosis, thoracic kyphosis and lumbar lordosis balance each other, and the C7 plumb line falls over the sacrum. As lordosis is lost with age, SVA moves forward.",
    ["PI−LL < 10°, SVA < 40 mm, PT < 20° (SRS-Schwab)", "Pelvic retroversion and knee flexion can make SVA look smaller. TPA combines trunk inclination and pelvic retroversion, so it also picks up deformity hidden by compensation"],
    "Young adult",
    "Ageing",
  ),

  // ---------------------------------------------------------------- lumbar disease
  "degenerative-spondylolisthesis": t(
    "Degenerative spondylolisthesis (L4)",
    "Degeneration of the disc and facet joints lets L4 slip forward. The lamina moves with the body, so the canal narrows.",
    ["Most common at L4/5. It increases after the age of 50 and is more common in women", "The vertebra slips with its arch still attached, so the canal narrows; with a thickened ligamentum flavum it compresses the cauda equina", "Most slips are mild (Meyerding I–II), and only about 30% progress", "Walking brings on leg pain, which eases on resting bent forwards (neurogenic claudication)"],
    "Normal",
    "20% slip",
    [ROOT_ASSUMPTION_EN],
  ),
  "isthmic-spondylolisthesis": t(
    "Isthmic spondylolisthesis (L5)",
    "The pars interarticularis is broken, and only the L5 body slips forward. The loose lamina (Gill fragment) stays behind.",
    ["The defect is a narrow cleft (red), not missing bone; the lamina is detached but keeps its shape", "The canal widens because the lamina stays; the root is compressed in the foramen", "The defect is most common at L5 (71–95%)", "PI tends to be high, and the slip tends to be larger when PI is higher"],
    "Pars defect",
    "Slip",
    [ROOT_ASSUMPTION_EN],
  ),
  "lumbar-disc-herniation": t(
    "Lumbar disc herniation (L4/5, left paracentral)",
    "A paracentral herniation compresses the traversing root (L5); a foraminal herniation compresses the exiting root at the same level (L4).",
    ["L4/5 and L5/S1 account for about 90%", "Just beside the midline it presses on the root below (L5 at L4/5); out at the foramen it presses on the root of the same level (L4)", "About 60% shrink with conservative treatment (extruded and sequestrated types more often)"],
    "Normal",
    "Herniation",
    [ROOT_ASSUMPTION_EN],
  ),
  "lumbar-canal-stenosis-axial": t(
    "Lumbar spinal canal stenosis (axial, L4/5)",
    "Axial section at L4/5. The thickened ligamentum flavum bulges in from behind and both sides, flattens the dural sac and compresses the L5 roots in the lateral recesses.",
    ["The ligamentum flavum also covers the front of the facet joints, so thickening narrows the lateral recess", "Central stenosis compresses the cauda equina and tends to cause claudication; lateral recess stenosis tends to cause one-sided root symptoms", "On axial images look at the shape of the dural sac and whether CSF remains around the roots"],
    "Normal",
    "Stenosis",
    [ROOT_ASSUMPTION_EN],
  ),
  "lumbar-canal-stenosis": t(
    "Lumbar spinal canal stenosis (L3/4 and L4/5)",
    "Disc bulging, ligamentum flavum hypertrophy and facet hypertrophy narrow the dural sac from three sides.",
    ["Walking brings on leg pain and numbness; resting bent forward relieves it and walking can resume (neurogenic claudication)", "The ligamentum flavum spans from the underside of the upper lamina to the top edge of the lower one; thickest near the facets, it buckles into the canal as the disc loses height", "Squeezed by the disc in front and the ligamentum flavum behind, the dural sac narrows like an hourglass"],
    "Normal",
    "Stenosis",
    [ROOT_ASSUMPTION_EN],
  ),

  // ---------------------------------------------------------------- cervical disease
  "cervical-disc-herniation": t(
    "Cervical disc herniation (C5/6)",
    "The C5/6 disc protrudes backwards and compresses the cord or the C6 root.",
    ["Most common at C5/6 and C6/7", "Cervical roots exit above the vertebra of the same number, so C5/6 affects the C6 root", "A lateral herniation causes arm pain and numbness (radiculopathy); a central one makes the hands and legs clumsy (myelopathy)", "Most radiculopathy eases without surgery. Surgery is considered when weakness progresses or for myelopathy"],
    "Normal",
    "Herniation",
    [ROOT_ASSUMPTION_EN, "The 8 mm herniation and its 1.5 mm downward migration are chosen so that it touches the C6 root"],
  ),
  "cervical-myelopathy": t(
    "Cervical spondylotic myelopathy (multilevel)",
    "Disc bulging, osteophytes and buckling of the ligamentum flavum compress the cord from front and back at several levels.",
    ["Often noticed as clumsy hands (buttons, chopsticks, handwriting) and unsteady walking; neck pain may be absent", "More likely in people born with a narrow canal (less than 13 mm front to back)", "Of people with symptoms, 20–62% are reported to get worse within 3–6 years without surgery", "If lordosis is preserved, opening the canal from behind lets the cord drift back, away from the compression"],
    "Normal",
    "Myelopathy",
  ),
  "opll-continuous": t("Cervical OPLL (continuous)", "Ossification runs continuously over bodies and discs, and the segments lose motion.", ["Ossification joins several bodies, so the segments stop moving. There is less compression from motion, but a thick mass presses hard on the cord", "One of the types that tends to keep growing after surgery (with the mixed type), more so in younger people", ...OPLL_POINTS], "Normal", "OPLL", OPLL_ASSUMPTIONS),
  "opll-segmental": t("Cervical OPLL (segmental)", "Ossification sits behind each body and spares the discs. Dynamic compression remains.", ["The segments still move, so even a thin ossification can injure the cord when the neck moves", "It grows more slowly after surgery than the continuous and mixed types", ...OPLL_POINTS], "Normal", "OPLL", OPLL_ASSUMPTIONS),
  "opll-mixed": t("Cervical OPLL (mixed)", "A mixture of the continuous and segmental types.", ["Load gathers at the mobile segment next to the joined part, and the cord is easily injured there", "One of the types that tends to keep growing after surgery (with the continuous type), more so in younger people", ...OPLL_POINTS], "Normal", "OPLL", OPLL_ASSUMPTIONS),
  "opll-circumscribed": t("Cervical OPLL (circumscribed)", "Ossification is confined to the level of a disc.", ["Limited to one or two disc levels, so removing it from the front is easier to choose", "It can look like a disc herniation or an osteophyte; CT confirms the ossification", ...OPLL_POINTS], "Normal", "OPLL", OPLL_ASSUMPTIONS),
  "cervical-kyphosis": t(
    "Cervical kyphosis",
    "Degeneration or laminectomy removes cervical lordosis and the neck becomes kyphotic. The head moves forward and cSVA increases.",
    ["Kyphosis can progress when laminectomy removes the posterior support and muscle attachments; it follows about one in ten laminoplasties too", "In kyphosis the cord is pressed against the bone in front. Opening the back does not let it drift away, so decompression helps little", "Surgery means decompression and correction from the front, or fusion if done from behind"],
    "Normal",
    "Kyphosis",
  ),

  // ---------------------------------------------------------------- thoracic and thoracolumbar disease
  "thoracic-oyl": t(
    "Thoracic OYL (T10/11)",
    "The ligamentum flavum of the lower thoracic spine ossifies and compresses the cord from behind.",
    ["Most common in the lower thoracic spine (T9–T12)", "Among people with cervical OPLL, 30–65% were reported to have thoracic OYL too, so the whole spine should be checked", "Treated from behind by laminectomy. When the ossification involves the dura, the dura is easily torn", "The bony canal AP diameter does not change: the ossified ligament fills the canal from behind, narrowing the space for the cord (the yellow tube)"],
    "Normal",
    "OYL",
  ),
  dish: t(
    "Diffuse idiopathic skeletal hyperostosis (DISH)",
    "The anterior longitudinal ligament ossifies continuously over four or more bodies, mostly on the right front, away from the aorta.",
    ["Four or more bodies are bridged by bone, but the discs keep their height (unlike ankylosing spondylitis)", "The joined spine acts as one long bar: even a fall from standing height can break it and displace it widely", "These fractures are easily missed and paralysis can appear late. Pain after a fall calls for CT or MRI"],
    "Normal",
    "DISH",
    ["The thickness of the ossification (5 mm at the discs, 3 mm at mid-body) and its width were chosen for illustration"],
  ),
  "ankylosing-spondylitis": t(
    "Ankylosing spondylitis",
    "The discs fuse with bone (bamboo spine) and kyphosis progresses. The pelvis retroverts to compensate until horizontal gaze is lost.",
    ["Starts with inflammation of the sacroiliac joints and moves upwards", "Even the discs turn to bone and the spine becomes one piece (the discs are drawn in the colour of bone)", "Even a minor fall can break it. Most fractures are cervical, especially C5–C7, and paralysis can progress if the diagnosis is late", "Kyphosis severe enough to prevent looking ahead is corrected with osteotomies such as PSO"],
    "Normal",
    "Ankylosed kyphosis",
  ),
  scheuermann: t(
    "Scheuermann disease",
    "Three or more adjacent bodies are wedged by 5° or more, and thoracic kyphosis increases (Sorensen criteria).",
    ["Begins at about 12–16 years. Reports differ on whether boys or girls are affected more", "Unlike a postural round back, it does not straighten on extension", "Normal TK is about 20–45°. A brace can hold progression while growth remains", "Surgery is considered above 70–75°, or for lasting pain or neurological symptoms"],
    "Normal",
    "Scheuermann",
  ),
  "ovf-wedge": t(
    "Osteoporotic vertebral fracture (L1, wedge)",
    "The anterior wall collapses into a wedge. With the posterior wall intact, the canal is not narrowed.",
    ["Most common at the thoracolumbar junction (T11–L2). About two thirds cause no symptoms and heal unnoticed", "Collapse is judged by the front height divided by the back height, and by the local kyphosis", "Several fractured vertebrae round the whole back and shift the balance forwards", "About 15–35% do not unite and stay painful (pseudarthrosis)", "One fracture makes the next more likely, so treatment of osteoporosis is started"],
    "Normal",
    "Wedge fracture",
  ),
  "ovf-types": t(
    "Vertebral fracture shapes (wedge, biconcave, crush)",
    "T12 wedge, L1 biconcave (both endplates depressed), L2 crush.",
    ["Wedge: only the front collapses. Biconcave: the middle. Crush: the whole body", "Severity is graded by the height lost (Genant): 20–25% mild, 25–40% moderate, 40% or more severe", "A biconcave vertebra keeps its front and back walls, so the middle height is measured", "In a crush fracture the back wall is lower too; check that no fragment enters the canal"],
    "Normal",
    "Fractures",
  ),
  "burst-fracture-axial": t(
    "Burst fracture L1 (axial)",
    "Axial section through L1. A fragment of the posterior wall is driven into the canal and presses on the dural sac from the front; the body also spreads sideways.",
    ["Axial CT tells it from a compression fracture, whose posterior wall is intact", "At this level the dural sac holds the conus medullaris and cauda equina", "In the lumbar spine the degree of canal narrowing does not always match the neurological deficit"],
    "Normal",
    "Burst fracture",
    ["The width and height of the fragment and the sideways spread of the body are chosen for illustration"],
  ),
  "burst-fracture": t(
    "Burst fracture (L1)",
    "Axial load crushes the whole body and a fragment of the posterior wall is pushed into the canal.",
    ["The back wall of the body breaks and a fragment is pushed into the canal (AO types A3 and A4), unlike a compression fracture, which collapses only in front", "Surgery is decided from the shape of the fracture, the neurology and injury to the posterior ligaments together (TLICS), not from canal narrowing alone", "In patients without neurological deficit, recovery of function was similar with or without surgery, and complications were more frequent with it"],
    "Normal",
    "Burst fracture",
  ),
  "chance-fracture": t(
    "Chance fracture (L2)",
    "Flexion-distraction about an anterior fulcrum splits the vertebra horizontally from the back (seat-belt injury).",
    ["The body folds forwards over a pivot such as a seat belt, and the vertebra is torn open from back to front", "Abdominal injury often comes with it (about 2 in 10 adults and 6 in 10 children); bowel injury may only show later", "The posterior tension band is broken, so it is AO type B", "A tear through bone alone may heal in a brace; one through ligament and disc is fixed"],
    "Before injury",
    "Flexion-distraction",
  ),

  // ---------------------------------------------------------------- deformity
  "ais-lenke1": t(
    "Adolescent idiopathic scoliosis (Lenke 1)",
    "A right-convex main thoracic curve. The apex rotates toward the convexity and thoracic kyphosis decreases.",
    ["The most common type among operated idiopathic scoliosis: the thoracic curve is convex to the right", "Only the thoracic curve is stiff; the lumbar curve straightens on side bending, so fusing the thoracic curve is often enough", "A brace for a Cobb angle of 25–45° while growth remains; surgery is considered at 45–50° or more", "The vertebrae twist as they bend sideways. The ribs turn with them, and one side of the back rises on bending forwards"],
    "Normal",
    "Lenke 1",
  ),
  "ais-lenke5": t(
    "Adolescent idiopathic scoliosis (Lenke 5)",
    "The main curve is a left-convex thoracolumbar / lumbar curve.",
    ["Only the thoracolumbar/lumbar curve is structural. The thoracic curves are nonstructural: they correct to below 25° on side bending", "Apex at T12/L1 or below", "Candidate for selective thoracolumbar fusion (anterior or posterior). The unfused thoracic curve also corrects spontaneously", "Fusion covers 4.8 levels on average from the front and 6.1 from the back, with little other difference in radiographic or patient-reported results", "The trunk (C7) tends to shift toward the convex left side (positive C7–CSVL)"],
    "Normal",
    "Lenke 5",
  ),
  "ais-double-major": t(
    "Adolescent idiopathic scoliosis (double major)",
    "Two structural curves balance each other: right thoracic and left lumbar.",
    ["Both curves are structural (stiff), so fusing one does not let the other straighten by itself; both are fused", "Lenke 3 when the thoracic curve is larger, Lenke 6 when the thoracolumbar / lumbar curve is larger", "Because the curves balance, the trunk may look straight and the diagnosis can be late", "The fusion reaches the lower lumbar spine and leaves less motion"],
    "Normal",
    "Double major",
  ),
  "degenerative-scoliosis": t(
    "Adult degenerative scoliosis (de novo)",
    "Asymmetric disc degeneration produces a lumbar curve with lateral listhesis and loss of lordosis.",
    ["From middle age, the discs and facets wear unevenly from side to side and the spine bends", "Near the apex the vertebra slips sideways (lateral listhesis), most often at L3/4", "On the concave side the foramen is squeezed and the nerve root is compressed, causing leg pain", "Back pain and disability follow the balance seen from the side more closely than the Cobb angle"],
    "Normal",
    "Degenerative scoliosis",
  ),
  flatback: t(
    "Adult spinal deformity (flatback)",
    "Lumbar lordosis is lost and the trunk leans forward. Pelvic retroversion compensates, but the PI−LL mismatch remains.",
    ["SRS-Schwab modifiers: PI−LL, SVA and PT", "Retroversion is compensation; the goal is lordosis matched to PI", "Knee flexion also compensates"],
    "Normal",
    "Flatback",
  ),

  // ---------------------------------------------------------------- lumbar surgery
  laminotomy: t(
    "Spinous process-splitting laminotomy (L4/5, bilateral)",
    "The L4 spinous process is split in the midline, detached from the lamina at its base and opened to both sides. Through the gap the edges of the laminae are drilled and the ligamentum flavum is removed to decompress the dural sac. The halves are sutured back together at the end.",
    ["The paraspinal muscles stay attached to the split halves, so they are not stripped", "Leave about 5 mm of the upper lamina laterally, and widen the window towards the canal like a trumpet", "Keep at least half of each facet to avoid instability", "Resected bone is shown in red"],
    "Stenosis",
    "After laminotomy",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN, "The opening of the spinous process (11 mm and 12° per side), the depth at which it is detached, the height of the window and the flare (0.45 mm per mm of depth) were chosen for illustration"],
    ["Split the spinous process and open it to both sides", "Remove the laminar edges and the ligamentum flavum", "Suture the spinous process back"],
  ),
  ulbd: t(
    "Unilateral laminotomy for bilateral decompression (ULBD, left L4/5)",
    "Working from the left only, the lamina is drilled, then the base of the spinous process is undercut to remove the inner part of the opposite lamina and the ligamentum flavum on both sides. Done with a microscope, a tubular retractor or endoscopes (such as UBE).",
    ["Paraspinal muscle is detached on one side only; the spinous process and the back of the opposite lamina stay", "On the far side only the inner bone is drilled, out to the lateral recess", "Take care not to remove too much of the facet on the side of approach"],
    "Stenosis",
    "Decompressed on both sides",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN, "Depth (5 mm at the midline) and width (13 mm from the midline) of the undercut on the far side, and the shape of the near window"],
    ["Drill the edge of the left lamina", "Undercut the spinous process and drill the inner side of the opposite lamina", "Remove the ligamentum flavum on both sides"],
  ),
  "lumbar-laminectomy": t(
    "Lumbar laminectomy (L3–L4)",
    "The central laminae and the spinous processes are removed to decompress the dural sac.",
    ["Resect only as far as the medial facets; leave at least 5 mm of the pars laterally to avoid fracture and instability", "Even with a slip, if it is low grade and stable, decompression alone is reported to do no worse than decompression with fusion", "Consider adding a fusion when the slip is unstable or much of the facet joints has to be removed"],
    "Stenosis",
    "After laminectomy",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN, "Width of the resection (9.5 mm on each side of the midline at the back, widening by 0.45 mm per mm of depth)"],
    ["Remove the central laminae and spinous processes", "Remove the thickened ligamentum flavum to decompress"],
  ),
  med: t(
    "Microendoscopic discectomy (MED)",
    "A 16–18 mm tubular retractor is placed on the interlaminar window, and the herniation is removed after a partial laminotomy.",
    ["Only the bone in line with the tube is drilled: the lower edge of the L4 lamina (and the upper edge of L5)", "The herniation sits at the shoulder or in the axilla of the L5 root (lateral or medial to it) and is removed with the root held aside", "Less muscle is detached. Reoperation for recurrent herniation was 8.5% with minimally invasive discectomy and 5.4% with open discectomy (not a significant difference)"],
    "Herniation",
    "After removal",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN, "Direction of the tube (aimed 8 mm lateral to the midline, tilted about 11° laterally and 8° cranially)"],
    ["Place the tube on the interlaminar window", "Drill the edge of the lamina inside the tube", "Remove the herniation"],
  ),
  fess: t(
    "Full-endoscopic transforaminal discectomy (FESS)",
    "An 8 mm endoscope enters the foramen through Kambin's triangle from posterolateral and removes the herniation without removing bone.",
    ["Needs a cut of only about 1 cm and can be done under local anaesthesia", "Suits foraminal and extraforaminal herniations, which it reaches without removing bone", "At L5/S1 the iliac crest may block the way, and an interlaminar route is chosen instead", "Results are similar to microscopic surgery, but recurrence is reported to be somewhat more frequent by this route"],
    "Foraminal herniation",
    "After removal",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN, "The 10 mm herniation and its 4 mm upward migration are chosen for illustration"],
    ["Pass the endoscope into the foramen from posterolateral", "Remove the herniation"],
  ),
  plif: t(
    "Posterior lumbar interbody fusion (PLIF)",
    "The lower part of the lamina is removed, the dural sac is retracted to each side, and two cages are inserted. Pedicle screws fix the segment and reduce the slip.",
    ["The medial part of both facet joints is removed and one cage goes in on each side of the dural sac. The cranial lamina is left in continuity", "The dural sac and nerve root are held medially while the cages go in; pulling too hard can tear the dura (about 5%) or injure the nerve", "TLIF, from one side, needs less retraction. Fusion rates are not clearly different", "Restoring disc height and lordosis also opens the foramina"],
    "Degenerative slip",
    "After PLIF",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN, "Height of the cranial lamina that is kept (above 28% of the body height from the lower endplate)"],
    ["Remove the lower lamina and both facet joints", "Remove the disc", "Distract and reduce the slip", "Insert two cages", "Fix with screws and rods"],
  ),
  "cbt-plif": t(
    "PLIF with cortical bone trajectory screws L4/5",
    "Screws enter from the medial side of the lamina and run outward and upward. The entry point is more medial than for ordinary pedicle screws, so the muscles need not be stripped as far laterally.",
    ["Entry at the lower medial edge of the pedicle (5 o'clock on the left and 7 o'clock on the right, seen from behind); 8–9° lateral and 25–26° cranial", "It engages the hard cortical bone of the lamina and pedicle, and is reported to resist pull-out even in osteoporosis", "It relies on the cortical bone of the pars, so the decompression keeps the bone around the entry points; it does not suit a vertebra with spondylolysis"],
    "Degenerative slip",
    "After fixation",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN, "Screw diameter (4.5 mm) and length (32 mm) are chosen to fit the bone of this model", "The extent of bone removal is chosen to keep the bone at the entry points"],
    ["Remove the lower lamina and the medial facets", "Remove the disc", "Distract and reduce the slip", "Insert two cages", "Fix with CBT screws and rods"],
  ),
  tlif: t(
    "Transforaminal lumbar interbody fusion (TLIF)",
    "One facet joint is removed and a single cage is inserted obliquely through the foramen. The dural sac needs less retraction.",
    ["The L4 inferior articular process and the tip of the L5 superior articular process are removed on one side; the transverse process and the screw entry point are kept", "The cage lies obliquely and is pushed forward to create lordosis", "The ligamentum flavum is removed only on the approach side; the other side stays and is decompressed indirectly as disc height returns"],
    "Degenerative slip",
    "After TLIF",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN],
    ["Remove one facet joint", "Remove the disc", "Distract and reduce the slip", "Insert the cage obliquely", "Fix with screws and rods"],
  ),
  llif: t(
    "Lateral lumbar interbody fusion (XLIF / LLIF)",
    "With the patient on the side, a wide cage is inserted laterally through the psoas. Restoring disc height decompresses indirectly.",
    ["A wide cage rests on the hard rim of the body (ring apophysis) on both sides, so it resists sinking", "The lumbar plexus runs inside the psoas, so nerves are monitored on the way through. Thigh numbness follows in about 14% and temporary weakness in about 13%; most recover", "L5/S1 cannot be reached past the iliac crest", "The ligamentum flavum is not removed; restoring disc height stretches it so it buckles less into the canal"],
    "Degenerative slip",
    "After LLIF (indirect decompression)",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN],
    ["Remove the disc from the side", "Distract the disc space", "Insert the cage from the side"],
  ),
  olif: t(
    "Oblique lateral interbody fusion (OLIF)",
    "From the left retroperitoneum the disc is reached obliquely between the aorta and the psoas. The cage is turned to lie across the disc.",
    ["Enters between the aorta and the psoas. As it does not pass through the muscle, psoas weakness is less common than with LLIF", "In exchange, vascular injury (1.7%), endplate damage (5.2%) and cage subsidence (5.1%) are more common", "The overall complication rate is about the same as LLIF (about 27%, mostly temporary)", "The ureter and sympathetic trunk are also at risk. Percutaneous screws are often added from behind"],
    "Degenerative slip",
    "After OLIF",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN],
    ["Remove the disc obliquely", "Distract the disc space", "Insert the cage", "Fix with screws and rods from behind"],
  ),
  alif: t(
    "Anterior lumbar interbody fusion (ALIF, L5/S1)",
    "L5/S1 is reached from the front below the bifurcation of the great vessels, and a large lordotic cage restores much lordosis.",
    ["L5/S1 lies below the point where the great vessels divide, so the disc can be reached without moving them far", "Vessels are injured in about 3%. Check the level of the bifurcation on imaging beforehand", "Injury to the autonomic nerves in front of the disc (superior hypogastric plexus) causes retrograde ejaculation in men: about 2% with a retroperitoneal approach and 12% with a transperitoneal one", "A lordotic cage (8–12°, up to 20–30°) restores lordosis"],
    "Disc degeneration",
    "After ALIF",
    [STEP_ASSUMPTION_EN],
    ["Remove the disc from the front", "Distract and restore lordosis", "Insert the lordotic cage"],
  ),

  // ---------------------------------------------------------------- deformity and trauma surgery
  pso: t(
    "Pedicle subtraction osteotomy (PSO, L3)",
    "The posterior elements, pedicles and a wedge of the body are removed and closed about the anterior cortex, creating about 30° of lordosis at one level.",
    ["Closing wedge about the anterior cortex (the front is not lengthened)", "Long fusion from T10 to the pelvis (the iliac screws enter from the medial side of the ilium, at the level where it is most prominent posteriorly)", "Watch for bleeding and neurological deficit"],
    "Flatback",
    "After PSO",
    [STEP_ASSUMPTION_EN],
    ["Pedicle screws", "Wedge of posterior elements, pedicles and body removed", "Closed about the anterior cortex", "Rods"],
  ),
  "asd-long-fusion": t(
    "ASD correction with LLIF and posterior fusion",
    "Lateral cages at several levels first restore disc height and lordosis; posterior fixation from the thoracic spine to the pelvis then holds the correction.",
    ["Lordosis from the front, fixation from the back (staged surgery)", "Beware proximal junctional kyphosis (PJK) above the upper instrumented vertebra", "Pelvic fixation with iliac or S2AI screws. Iliac screws enter from the medial side, with the head sunk to the level of the sacrum so that it is not prominent"],
    "Flatback",
    "After correction",
    [STEP_ASSUMPTION_EN],
    ["Remove the discs from the side (L2–L5)", "Distract the disc spaces", "Insert the LLIF cages", "Insert the screws from behind", "Restore lordosis", "Place the rods"],
  ),
  "ponte-scheuermann": t(
    "Ponte osteotomies for Scheuermann kyphosis",
    "Facets and part of the laminae are removed at several levels around the apex, shortening the back to correct kyphosis: up to about 10° per level.",
    ["The cuts form a V, lowest in the midline, and run out through both foramina", "Closing posteriorly (the front opens)", "Correction targets vary (e.g. a TK of about 40°); overcorrection may contribute to proximal junctional kyphosis (PJK)", "Fuse beyond the ends of the kyphosis"],
    "Kyphosis",
    "After correction",
    [STEP_ASSUMPTION_EN, "Height and slope of the V-shaped cuts (rising 0.5 mm per mm from the midline)"],
    ["Pedicle screws", "Facets and part of the laminae removed at each level", "Shortened from behind to correct", "Rods"],
  ),
  "ais-psf": t(
    "Posterior spinal fusion for scoliosis (Lenke 1)",
    "Pedicle screws and rods correct the curve in the coronal and sagittal planes together (rod rotation, direct vertebral rotation).",
    ["Fusion runs between levels chosen from the end vertebrae and the stable vertebra (centred over the pelvis), leaving as much of the mobile lumbar spine as possible", "Scoliosis also flattens thoracic kyphosis; the bend of the rod restores it", "The curve is corrected by about 60–70%", "Spinal cord function is monitored during correction"],
    "Cobb 50°",
    "After correction",
    [STEP_ASSUMPTION_EN],
    ["Insert the screws", "Place the rod on the concave (left) side", "Rotate the rod to correct the curve", "Place the rod on the convex (right) side"],
  ),
  vcr: t(
    "Vertebral column resection (VCR, T12)",
    "A whole vertebra is removed from behind and replaced with a cage to correct a sharp angular kyphosis.",
    ["The most powerful osteotomy (Schwab grade 5), correcting roughly 50–70% of the deformity", "Removing the vertebra leaves the spine completely unstable, so a temporary rod holds one side first", "Too much shortening buckles the cord and dura. The cage keeps the front height, and cord function is monitored during correction", "Reported neurological injury is 0–13.8% when temporary and 0–6.3% when permanent", "For sharp, rigid deformity such as old fractures and congenital kyphosis"],
    "Angular kyphosis",
    "After VCR",
    [STEP_ASSUMPTION_EN],
    ["Screws and a temporary rod on one side", "The whole vertebra removed", "Kyphosis corrected", "Vertebral body cage", "Rod on the other side"],
  ),
  bkp: t(
    "Balloon kyphoplasty (BKP)",
    "A balloon inserted through the pedicles is inflated to lift the collapsed body, and the cavity is filled with bone cement.",
    ["The balloon first makes a cavity, so thicker cement can go in at low pressure. Cement leaks from about 6–9% of treated vertebrae, mostly without symptoms", "If the wall next to the canal (posterior wall) is broken, cement can leak into the canal more easily", "Part of the lost height returns, and pain often eases from the day after surgery", "A neighbouring vertebra may fracture afterwards (about one in ten), so treatment of osteoporosis continues"],
    "Wedge fracture",
    "After BKP",
    ["Balloon inflation and cement filling are separate steps; they are drawn here as one movement"],
  ),
  "burst-fixation": t(
    "Posterior fixation of a burst fracture",
    "Pedicle screws above and below the fracture distract and lordose to reduce the body; tension in the posterior longitudinal ligament pulls the fragment back (ligamentotaxis).",
    ["Adding screws in the fractured vertebra holds the correction better than fixing only above and below, with fewer implant failures (1.5% against 11.7%)", "The fragment moves back only if the posterior longitudinal ligament is intact; if it is torn, distraction does not pull it back", "Without nerve compression, fixation is often done through small skin incisions", "When the body is badly shattered (high load-sharing score), support from the front is considered"],
    "Burst fracture",
    "After reduction and fixation",
    [STEP_ASSUMPTION_EN],
    ["Insert the screws", "Place the rods", "Reduce with distraction and lordosis"],
  ),
  "thoracic-laminectomy": t(
    "Thoracic laminectomy for OYL",
    "The ossified ligamentum flavum is removed with the laminae to decompress the cord from behind.",
    ["The ossification may be stuck to the dura, or the dura itself may be ossified. Dural tears are reported in about 18% of laminectomies", "The thoracic cord has little room and is easily injured. The ossification is thinned at its sides and lifted off, never pushed forwards", "Laminectomy over several levels can lead to kyphosis, so fusion is sometimes added"],
    "OYL",
    "After decompression",
  ),

  // ---------------------------------------------------------------- cervical surgery
  acdf: t(
    "Anterior cervical discectomy and fusion (ACDF, C5/6)",
    "Through the front of the neck the disc and herniation are removed, a cage is inserted and a plate fixes the segment.",
    ["Reach the front of the bodies between sternocleidomastoid and the trachea / oesophagus (Smith-Robinson approach)", "Difficulty swallowing follows about 5% of one-level operations, and recurrent laryngeal nerve palsy (hoarseness) about 2%", "About one in ten one-level fusions fails to unite (pseudarthrosis); without symptoms it may only be watched", "The levels above and below the fusion can wear out later (adjacent segment disease)"],
    "Herniation",
    "After ACDF",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN, "The 8 mm herniation and its 1.5 mm downward migration are chosen so that it touches the C6 root"],
    ["Remove the disc and herniation", "Distract the disc space", "Insert the cage", "Fix the plate"],
  ),
  "acdf-2level": t(
    "Two-level ACDF (C4–C6)",
    "Cages go into C4/5 and C5/6, and a plate fixes C4 to C6.",
    ["The more levels, the harder it is to unite: pseudarthrosis is about 10% for one level, 13% for two and 40% for four", "Difficulty swallowing also rises (about 5% for one level, 11% for two)", "The angle of the two cages restores lordosis and keeps the neck out of kyphosis"],
    "Myelopathy",
    "After two-level ACDF",
    [STEP_ASSUMPTION_EN],
    ["Remove the C4/5 and C5/6 discs", "Distract the disc spaces", "Insert the C4/5 cage", "Insert the C5/6 cage", "Fix the plate"],
  ),
  "cervical-tdr": t(
    "Cervical total disc replacement (C5/6)",
    "Instead of fusion, a mobile artificial disc keeps the segment moving.",
    ["The aim is to keep motion and so reduce the load on the levels above and below", "Most trials find fewer operations at the adjacent levels than after fusion, but a large data set found no difference in disease there at 10 years", "Bone can form around the disc (heterotopic ossification) and reduce its motion; it is seen in about 70% at 10 years", "Not used when the disc is too worn to move, or with kyphosis, instability or marked facet arthritis"],
    "Herniation",
    "Disc replacement",
    [STEP_ASSUMPTION_EN, ROOT_ASSUMPTION_EN, "The 8 mm herniation and its 1.5 mm downward migration are chosen so that it touches the C6 root"],
    ["Remove the disc and herniation", "Distract the disc space", "Insert the artificial disc"],
  ),
  accf: t(
    "Anterior cervical corpectomy and fusion (ACCF, C5)",
    "The middle of the body is removed to take away compression behind it (OPLL, osteophytes) and the column is rebuilt with a cage and plate.",
    ["OPLL or osteophytes behind the body are removed directly from the front, or thinned and floated", "The trough is about as wide as the dura (16 mm) and the side walls of the body stay; the vertebral artery lies only 2–3 mm lateral to the uncinate process", "The longer the resection, the more likely the cage or graft is to shift or sink", "C5 palsy, which makes it hard to raise the arm, follows in about 3%"],
    "OPLL",
    "After ACCF",
    [STEP_ASSUMPTION_EN, "The vertebral artery comes from BodyParts3D and ends just above C6; its course varies between people"],
    ["Remove the C4/5 and C5/6 discs", "Resect the C5 body and distract", "Replace the body with a cage", "Fix the plate"],
  ),
  "laminoplasty-open-door": t(
    "Open-door laminoplasty (Hirabayashi)",
    "The laminae are cut through on one side and grooved on the other to form a hinge, then opened like a door to widen the canal.",
    ["By custom the more symptomatic side is opened, but a pooled analysis found no difference in outcome when the other side was opened", "Spacers, plates or sutures hold the laminae open and keep them from closing", "C5 palsy, which makes it hard to raise the arm, or neck and shoulder pain (axial pain) can follow", "The anterior disc bulges and osteophytes remain; the cord is decompressed indirectly as it shifts backward"],
    "Myelopathy",
    "After laminoplasty",
    [STEP_ASSUMPTION_EN, "Width and depth of the grooves"],
    ["Cut through the laminae on the opening side and groove the other side", "Open the laminae to one side", "Hold them open with spacers"],
  ),
  "laminoplasty-french-door": t(
    "French-door laminoplasty (Kurokawa)",
    "The spinous processes are split in the midline and a groove is cut on each side where the lamina meets the lateral mass. The thin bone left at the bottom of each groove bends as a hinge, and the halves are opened with spacers between them.",
    ["Splitting in the midline and opening to both sides widens the canal symmetrically", "Studies comparing it with the open-door method found no difference in blood loss or C5 palsy. Neck pain afterwards was less in one trial and no different in other studies", "The spacer is the patient's own bone or artificial bone (hydroxyapatite)", "The anterior disc bulges and osteophytes remain; the cord is decompressed indirectly as it shifts backward"],
    "Myelopathy",
    "After laminoplasty",
    [STEP_ASSUMPTION_EN, "Width and depth of the grooves"],
    ["Split the spinous processes and groove both sides", "Open the laminae to both sides", "Insert the spacers"],
  ),
  "cervical-posterior-fusion": t(
    "Posterior cervical laminectomy and fusion",
    "The C3–C6 laminae are removed and the spine is fixed with pedicle screws at C2 and C7 and lateral mass screws (Magerl) at C3–C6.",
    ["Lateral mass screws (Magerl) aim about 25° laterally, and cranially in parallel with the facet joint", "Preferred to laminoplasty for multilevel myelopathy with kyphosis or instability. For a fixed, marked kyphosis consider anterior surgery", "C5 palsy (weak deltoid and biceps) follows in 4–30%; most recover", "Check the course of the vertebral artery on CT"],
    "Myelopathy",
    "After decompression and fusion",
    [STEP_ASSUMPTION_EN, "The direction (25° lateral, 40° cranial) and length (14 mm) of the lateral mass screws drawn here were chosen for this model"],
    ["Insert the screws", "Remove the laminae", "Place the rods"],
  ),
};
