// Builds build/apresentacao.pptx for Google Slides or PowerPoint: each slide is the rendered
// page of build/main.pdf, and the speaker notes come from the \roteiro{cues}{script} calls
// in the slide files, so the notes have a single source.
// Needs node with pptxgenjs (npm install pptxgenjs) and pdftoppm (poppler).
// Run from this folder after building the PDF: node build-pptx.js

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const pptxgen = require("pptxgenjs");

const PDF = "build/main.pdf";
const OUT = "build/apresentacao.pptx";

// Slide files in the order main.tex reads them
const inputs = [...fs.readFileSync("main.tex", "utf8").matchAll(/\\input\{(slides\/[^}]+)\}/g)]
  .map((m) => m[1] + ".tex");

// Returns the content of the brace group that opens at s[i], and the index after it
function readGroup(s, i) {
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "\\") { j++; continue; }
    if (s[j] === "{") depth++;
    else if (s[j] === "}" && --depth === 0) return [s.slice(i + 1, j), j + 1];
  }
  throw new Error("Unbalanced braces after index " + i);
}

// LaTeX used in the notes, back to plain text
const plain = (t) => t
  .replace(/\$\\rightarrow\$/g, "→")
  .replace(/\$\\times\$/g, "×")
  .replace(/\\textbackslash\{\}/g, "\\")
  .replace(/\\([%&#])/g, "$1")
  .replace(/\s+/g, " ")
  .trim();

// One entry per \roteiro, in page order (each one follows the frame it belongs to)
const notes = [];
for (const file of inputs) {
  const src = fs.readFileSync(file, "utf8");
  let k = 0;
  while ((k = src.indexOf("\\roteiro{", k)) !== -1) {
    const [cues, afterCues] = readGroup(src, k + "\\roteiro".length);
    const [script, afterScript] = readGroup(src, afterCues);
    notes.push({
      cues: cues.split("\\item").map(plain).filter(Boolean),
      script: plain(script),
    });
    k = afterScript;
  }
}

// Render every page at 1920 x 1080
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "slides-"));
execFileSync("pdftoppm", ["-png", "-scale-to-x", "1920", "-scale-to-y", "1080", PDF, path.join(tmp, "p")]);
const pages = fs.readdirSync(tmp).filter((f) => f.endsWith(".png")).sort();
if (pages.length < notes.length) {
  throw new Error(`The PDF has ${pages.length} pages but the slides carry ${notes.length} notes`);
}

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.title = "Plataforma web com LLM local para apoio à programação de sistemas embarcados didáticos";
pres.author = "José Vinícius Alves de Oliveira";

pages.forEach((file, i) => {
  const slide = pres.addSlide();
  slide.addImage({
    path: path.join(tmp, file), x: 0, y: 0, w: 10, h: 5.625,
    altText: `Slide ${i + 1} da apresentação`,
  });
  const n = notes[i];
  if (n) {
    slide.addNotes(["PONTOS", ...n.cues.map((c) => "• " + c), "", "ROTEIRO", n.script].join("\n"));
  } else {
    slide.addNotes("Slide de apoio para as perguntas da banca.");
  }
});

pres.writeFile({ fileName: OUT }).then(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
  // pptxgenjs writes folder entries into the zip; Google Slides and other cloud apps can
  // refuse such files, so drop them
  try { execFileSync("zip", ["-dq", OUT, "*/"]); } catch (e) { /* nothing to remove */ }
  console.log(`${OUT}: ${pages.length} slides, ${notes.length} with script`);
});
