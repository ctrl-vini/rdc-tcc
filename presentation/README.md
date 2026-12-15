# Duckoder: thesis defense slides

Beamer slides (16:9, in Portuguese) for the defense of the thesis
*Plataforma web com LLM local para apoio à programação de sistemas embarcados didáticos*
(IFCE, Campus Jaguaribe, 2026).

Built on the IFCE presentation template (kept outside this repository), with a theme that
borrows the Duckoder interface: dark terminal frames for the cover, section dividers and closing,
light frames for content.

## Building

```bash
latexmk -pdf -outdir=build main.tex
```

The PDF is written to `build/main.pdf`; `apresentacao.pdf`, at the repository root, is a copy of it. It also compiles on
Overleaf with pdfLaTeX. Fonts and packages: Fira Sans, Fira Mono, fontawesome5, tcolorbox,
pgfplots, qrcode, appendixnumberbeamer and abntex2cite (all in a full TeX Live or MacTeX).

### With speaker notes

The notes (cues and the full script) live in the slide files, as a `\roteiro{cues}{script}`
after each frame. Two ways to present with them:

- **Google Slides or PowerPoint:** `node build-pptx.js` (needs `pptxgenjs` and `pdftoppm`) turns
  `build/main.pdf` into `build/apresentacao.pptx`, one image per slide with the notes in the
  speaker notes. `apresentacao.pptx`, at the repository root, is a copy of it. The slides are
  images there, so change them in LaTeX and rebuild.
- **PDF:** `latexmk -pdf -outdir=build notas.tex` puts the notes on the right half of each page,
  for a viewer that sends each half to a different screen, such as
  `pdfpc --notes=right build/notas.pdf`.

## Structure

```text
main.tex                   title data and the order of the slide files
beamerthemeduckoder.sty    theme: colors, fonts, frame title, footline, dark frames, boxes
slides/                    00 cover and outline, 01 to 05 one file per section,
                           99 backup frames for questions and references
figures/                   interface screenshots, cropped from the thesis figures
logo/                      IFCE logos, trimmed from the template
data/                      tokens and response time of the 60 generations,
                           taken from avaliacao/geracoes.csv
references.bib             same database as the thesis
```

## Editing

- New section: `\secao[duck line]{slug}{Title}` starts a section and its divider frame.
- Boxes: `cartao`, `destaque` and `terminal` environments; `\cartaopilar`, `\cartaoicone`,
  `\cartaoetiqueta` and `\indicador` for cards inside a `tcbraster`.
- Frames after `\appendix` are not counted in the frame total.
