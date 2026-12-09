# routines

Output of Jasna's scheduled Claude tasks.

## briefings/

One file per run, named `YYYY-MM-DD[-topic].md`.

**Every brief must also be rendered to PDF and delivered to Google Drive.**

```bash
node scripts/md2pdf.js briefings/<name>.md briefings/<name>.pdf
```

`scripts/md2pdf.js` renders markdown → styled A4 PDF via pandoc + headless Chromium
(`/opt/pw-browsers/chromium`, reached through the pre-installed `playwright`). Styling lives in
`scripts/brief.css`. The markdown's leading `# title` + `**date line**` become the masthead; a
leading `> blockquote` becomes the caveat box; the paragraph after the final `---` becomes the
highlighted "so what" box.

Note: pandoc is invoked with `gfm-tex_math_dollars` — without that, a pair of `$` figures in one
paragraph (e.g. `$45bn ... $15bn`) is parsed as TeX math and the text is mangled.

Destination folder in Drive:
https://drive.google.com/drive/folders/1TmPNecE9yoyQOiWixrHLqrJQ9WdsHq9R
(folder id `1TmPNecE9yoyQOiWixrHLqrJQ9WdsHq9R`)

Uploading needs the **Google Drive connector enabled on the scheduled task**. If its tools are not
loaded in the session, say so plainly in the notification and attach the PDF with `SendUserFile`
instead — never skip the delivery silently.
