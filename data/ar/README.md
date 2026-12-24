# data/ar — the Arabic of the site

Every page has an Arabic twin at `/ar/…`. Both draw the same components; the
content of `data/*.ts` is looked up here, sentence by sentence:

```json
{ "The English sentence, exactly as it is in data/*.ts": "الترجمة" }
```

| File | What is in it |
|---|---|
| `terms.json` | words used everywhere: case categories, platforms, difficulty, tactics |
| `home.json` | home page, projects, tools, experience, journey, CV |
| `about.json` | the path, platforms, recommendations' labels, athletics |
| `cases.json` | case titles and summaries (`{0}`, `{1}` stand for the code chips of a summary) |
| `case-files.json` | the case files: verdicts, facts, steps, timelines, fixes, indicators' notes |
| `certificates.json` · `labs.json` · `videos.json` | those pages |
| `same.json` | names, tools and commands that stay as they are in Arabic |
| `stays-english.json` | step-by-step text of the hands-on attack labs, kept in English on purpose (the page says so in Arabic); `npm run ar:missing` skips it |

Which file a sentence is in does not matter to the code — they are read as one
list (`lib/arabic.ts`).

- **No translation?** The sentence is shown in English. New content never breaks a page.
- **English sentence changed?** Its old translation stops matching, so a wrong one is never shown.
- **Numbers:** write `#` for each number and one line covers every value: `"# YouTube subscribers": "# مشترك على YouTube"`.
- **Dates** ("Feb 2026 – Present") are translated by the code.
- **Never translated:** links, ids, code, tags, tool names, indicators, quotes (testimonials are word for word) — the `KEEP` list in `lib/arabic.ts`.
- **What is missing?** `npm run ar:missing` prints it, ready to paste here.

Words written inside a component are next to their English: `tr("Show more", "عرض المزيد")`.
