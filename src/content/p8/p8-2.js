// Phase 8, section 2: Document Processing
import { Q, S, bars, card, db, doc, ln, pk, pulse, srv, toks, tbl, usr, note, xy, stk, que } from '../../engine/kit.js';

export default [
  {
    id: 'p8-2-document-ingestion', minutes: 9, level: 'Beginner',
    summary: 'Ingestion is the process that pulls documents from their sources into your RAG pipeline and keeps the index in sync as documents are added, edited and deleted.',
    keywords: ['ingestion', 'connectors', 'incremental sync', 'content hash', 'deletion', 'idempotent'],
    goals: ['Describe what an ingestion job does', 'Detect new, changed, unchanged and deleted documents', 'Make re-runs safe and cheap', 'Know what to log per run'],
    what: '**Ingestion** fetches documents from sources (file shares, wikis, ticket systems, buckets), passes them through extraction, cleaning and chunking, and writes the results to the index. A good job is **incremental**: it computes a **content hash** (a short fingerprint of the text) for each document and compares it with the hash stored last time, so it only re-processes documents that are **new** or **changed**, **skips** unchanged ones and **deletes** chunks of documents that disappeared. It is **idempotent**: running it twice in a row gives the same index as running it once.',
    why: 'Re-embedding everything on every run is slow and costly, and forgetting deletions leaves the assistant quoting documents that no longer exist (or that someone deliberately removed).',
    analogy: 'A librarian checking the delivery list against the shelf register: new books get catalogued, revised editions replace the old copy, withdrawn books come off the shelf, and the rest are left alone.',
    steps: [
      S('Sources feed a queue', 'FETCH', 'A scheduler or change notification triggers the job. Each source connector lists its documents with ids and content.', {
        ents: {
          s1: doc(...xy(-320, -90), { label: 'wiki' }),
          s2: doc(...xy(-320, 90), { label: 'file share' }),
          q: que(...xy(-60, 0), { label: 'ingest queue', color: 'yellow' }),
        },
        links: { a: ln('s1', 'q'), b: ln('s2', 'q') },
      }, { hud: [['Trigger', 'nightly or on change']], events: [pk('a', 'a.md', { c: 'message' }), pk('b', 'b.md', { c: 'message' })] }),
      S('Compare fingerprints', 'DIFF', 'Hash each document and compare with the hash stored from the last run to decide add, update, skip or delete.', {
        ents: {
          h: srv(...xy(200, 0), { label: 'hash + compare', color: 'orange' }),
          st: db(...xy(200, -170), { label: 'last hashes', color: 'store' }),
        },
        links: { qh: ln('q', 'h'), hs: ln('h', 'st', { label: 'lookup' }) },
      }, { hud: [['Hash', 'sha256, 12 chars']], events: [pk('qh', 'doc', { c: 'request' }), pk('hs', 'hash?', { c: 'request' })] }),
      S('Three runs', 'RUNS', 'Run 2 edits a.md and adds c.md, so only those two are processed. Run 3 notices b.md was removed from the source.', {
        ents: {
          s1: null, s2: null, q: null, h: null, st: null,
          t: tbl(0, 0, ['run', 'add', 'update', 'skip', 'delete'], [['1', 'a.md, b.md', '', '', ''], ['2', 'c.md', 'a.md', 'b.md', ''], ['3', '', '', 'a.md, c.md', 'b.md']], { title: 'sync plan per run', hl: { r: 2 } }),
        },
      }, { hud: [['Run 3', '1 deletion']] }),
      S('Apply and log', 'APPLY', 'Process only the changed documents, remove chunks of deleted ones, then save the new hashes and a run report.', {
        ents: {
          t: null,
          w: srv(...xy(-160, 0), { label: 'extract, chunk, embed', color: 'orange' }),
          ix: db(...xy(160, 0), { label: 'index', color: 'store' }),
        },
        links: { wi: ln('w', 'ix', { label: 'upsert / delete' }) },
      }, { hud: [['Log', 'counts + errors']], events: [pk('wi', 'delete b.md', { c: 'request' }), pulse('ix')] }),
    ],
    examples: [
      'A nightly job that re-embeds only the 40 wiki pages edited today instead of all 12,000.',
      'A webhook from a document system that queues a single document for re-ingestion when it is saved.',
      'A run report showing 3 failed PDFs so someone can look at them before users notice missing answers.',
    ],
    code: { lang: 'python', title: 'incremental sync with content hashes', src: `
# Incremental ingestion: only re-process documents whose content changed, and notice deletions.
import hashlib

def fingerprint(text):
    return hashlib.sha256(text.encode()).hexdigest()[:12]

def sync(source_docs, state):
    """source_docs: {doc_id: text}. state: {doc_id: hash} from the last run."""
    plan = {"add": [], "update": [], "skip": [], "delete": []}
    for doc_id, text in source_docs.items():
        h = fingerprint(text)
        if doc_id not in state: plan["add"].append(doc_id)
        elif state[doc_id] != h: plan["update"].append(doc_id)
        else: plan["skip"].append(doc_id)
        state[doc_id] = h
    for doc_id in list(state):
        if doc_id not in source_docs:
            plan["delete"].append(doc_id); del state[doc_id]
    return plan

state = {}
print("run 1:", sync({"a.md": "Leave: 25 days.", "b.md": "VPN: use SSO."}, state))
print("run 2:", sync({"a.md": "Leave: 27 days.", "b.md": "VPN: use SSO.", "c.md": "New laptop policy."}, state))
print("run 3:", sync({"a.md": "Leave: 27 days.", "c.md": "New laptop policy."}, state))`, caption: 'Output: run 1 adds both files; run 2 adds c.md, updates the edited a.md and skips b.md; run 3 deletes b.md because it vanished from the source.' },
    details: [
      'Hash the extracted text (or the raw bytes) rather than trusting file modification times, which can change without content changing.',
      'Use the source system\'s stable id as the document id so renames and moves do not create duplicates.',
      'Record failures per document and retry them; one broken file should not stop the whole run.',
    ],
    myths: [
      ['"Ingestion runs once at setup."', 'Sources change daily. Without ongoing sync the index drifts out of date.'],
      ['"Deleting from the source deletes from the index."', 'Only if the ingestion job notices and removes it. Deletions need explicit handling.'],
    ],
    recap: ['Fetch, extract, chunk, embed, store, and keep in sync.', 'Content hashes decide add, update, skip or delete.', 'Re-runs should be safe and cheap.'],
    quiz: [
      Q('Why compute a content hash for each document?', ['To encrypt it', 'To detect whether its content changed since the last run', 'To compress it', 'To pick an embedding model'], 1, 'Comparing a new hash with the stored hash shows whether the text changed, so unchanged documents can be skipped.'),
      Q('A document is removed from the wiki. What should ingestion do?', ['Nothing', 'Delete its chunks from the index', 'Re-embed it', 'Double its weight'], 1, 'Its chunks must be removed so answers stop citing a document that no longer exists.'),
    ],
    refs: ['py-hashlib', 'rag-survey', 'anthropic-contextual-retrieval'],
  },
  {
    id: 'p8-2-pdf-processing', minutes: 10, level: 'Beginner',
    summary: 'PDFs store positioned glyphs, not paragraphs. Extracting text page by page, keeping page numbers, and handling headers, tables and scanned pages is the first make-or-break step for many RAG systems.',
    keywords: ['pdf', 'pypdf', 'text layer', 'page numbers', 'layout', 'tables'],
    goals: ['Explain why PDFs are hard to extract', 'Extract text page by page with pypdf', 'Keep page numbers for citations', 'Know when a PDF needs OCR or a layout-aware parser'],
    what: 'A **PDF** describes where to draw each piece of text on a page; it has no built-in notion of paragraphs, reading order or table cells. A **text layer** exists when the PDF was produced digitally; scanned PDFs often contain only images. Libraries such as **pypdf** read the text layer page by page. Keep the **page number** with each page\'s text so answers can cite "page 2". Repeated **headers and footers**, **multi-column** layouts and **tables** need extra handling, and image-only pages need **OCR**.',
    why: 'Most business knowledge lives in PDFs. If extraction scrambles columns, merges table cells or misses scanned pages, retrieval cannot recover the lost meaning.',
    analogy: 'A PDF is like a printed poster: every word is placed exactly, but nothing says which sentence follows which. Extraction is a person retyping it who must guess the reading order.',
    steps: [
      S('Glyphs at positions', 'INSIDE A PDF', 'Each page holds instructions like "draw this text at x, y". Reading order has to be inferred from positions.', {
        ents: {
          p: card(-160, 0, 'page 2 content', ['(72, 800) "Expenses"', '(72, 780) "Submit receipts within 30 days."', '(72, 40) "Company Handbook - page 2"'], { tone: 'paper' }),
          o: card(230, 0, 'what you want', ['heading: Expenses', 'body: Submit receipts ...', 'footer: drop'], { tone: 'green' }),
        },
      }, { hud: [['Structure', 'positions only']] }),
      S('Extract per page', 'EXTRACT', 'pypdf reads the text layer of each page. Page 1 gives 77 characters, page 2 gives 103.', {
        ents: {
          p: null, o: null,
          f: doc(...xy(-260, 0), { label: 'handbook.pdf' }),
          x: srv(...xy(0, 0), { label: 'pypdf', color: 'blue' }),
          r: card(270, 0, 'page texts', ['p1: Travel Policy ...', 'p2: Expenses ...'], { tone: 'paper' }),
        },
        links: { fx: ln('f', 'x'), xr: ln('x', 'r') },
      }, { hud: [['Pages', '2']], events: [pk('fx', '2 pages', { c: 'message' }), pk('xr', 'text + page no.', { c: 'message' })] }),
      S('Keep page numbers', 'CITE', 'Store the page number with every chunk so the answer can say "see page 2" and a reviewer can check it.', {
        ents: {
          f: null, x: null, r: null,
          t: tbl(0, 0, ['page', 'text'], [['1', 'Book flights at least 14 days ahead.'], ['2', 'Submit receipts within 30 days.'], ['2', 'Meals are capped at 40 EUR per day.']], { title: 'chunks with pages' }),
        },
      }, { hud: [['Citation', 'page 2']] }),
      S('Hard cases', 'WATCH OUT', 'Footers repeat on every page, columns interleave, tables flatten and scans have no text. Each needs its own fix.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'footer on each page', c: 'o' }, { t: 'two columns mixed', c: 'r' }, { t: 'table cells merged', c: 'r' }, { t: 'scan: no text layer', c: 'p' }], { title: 'common PDF problems', maxW: 1 }),
        },
      }, { hud: [['Fixes', 'clean, layout parser, OCR']] }),
    ],
    examples: [
      'A contracts assistant that cites "page 7, clause 4.2" for every answer.',
      'A pipeline that routes pages with tables to a layout-aware parser and plain pages to a fast extractor.',
      'Sending a whole PDF to a model that accepts PDFs directly, for one-off questions about a single document.',
    ],
    code: { lang: 'python', title: 'build a PDF, then extract it page by page', src: `
# Make a small two-page PDF, then extract text page by page with pypdf, keeping page numbers.
import io
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from pypdf import PdfReader

buf = io.BytesIO()
c = canvas.Canvas(buf, pagesize=A4)
c.setTitle("Company Handbook")
for page, lines in enumerate([["Travel Policy", "Book flights at least 14 days ahead."],
                              ["Expenses", "Submit receipts within 30 days.", "Meals are capped at 40 EUR per day."]], 1):
    y = 800
    for line in lines:
        c.drawString(72, y, line); y -= 20
    c.drawString(72, 40, f"Company Handbook - page {page}")      # footer
    c.showPage()
c.save()

reader = PdfReader(io.BytesIO(buf.getvalue()))
print("pages:", len(reader.pages), "| title metadata:", reader.metadata.title)
for i, page in enumerate(reader.pages, 1):
    text = page.extract_text()
    print(f"--- page {i} ({len(text)} chars)\\n{text}")`, caption: 'Output: 2 pages, title "Company Handbook", and each page\'s text including the footer "Company Handbook - page N", which the cleaning step should remove. reportlab creates the test PDF so the sample needs no files.' },
    details: [
      'Extraction quality varies between libraries and PDFs. Test on a sample of your real documents before choosing.',
      'For complex layouts, layout-aware tools detect columns, headings and tables before extracting text.',
      'Some model APIs accept PDFs directly and read both text and page images; useful for small sets, but an index still scales better for large collections.',
    ],
    myths: [
      ['"A PDF is just text."', 'It is drawing instructions. Text order, tables and columns must be reconstructed.'],
      ['"If it looks like text on screen, extraction will find it."', 'Scanned pages look like text but are images; they return nothing until OCR runs.'],
    ],
    recap: ['PDFs store positioned glyphs, not paragraphs.', 'Extract per page and keep page numbers.', 'Watch for footers, columns, tables and scans.'],
    quiz: [
      Q('Why keep the page number with each chunk extracted from a PDF?', ['It improves embeddings', 'So answers can cite a page that a reader can check', 'pypdf requires it', 'To sort chunks alphabetically'], 1, 'Page numbers turn a citation into something a person can open and verify.'),
      Q('A page returns 0 characters from pypdf. What is the likely cause?', ['The page is blank or a scanned image without a text layer', 'pypdf is broken', 'The text is too long', 'The font is bold'], 0, 'Image-only pages have no text layer, so extraction finds nothing; OCR or a blank-page check is needed.'),
    ],
    refs: ['pypdf-docs', 'claude-pdf', 'pdf-spec'],
  },
  {
    id: 'p8-2-text-extraction', minutes: 8, level: 'Beginner',
    summary: 'Text extraction turns HTML, Word, slides, emails and other formats into clean text while keeping useful structure such as headings and lists, and dropping navigation, scripts and styling.',
    keywords: ['text extraction', 'html parsing', 'boilerplate removal', 'structure', 'headings', 'markdown'],
    goals: ['Extract readable text from HTML', 'Drop boilerplate such as navigation and scripts', 'Keep headings as structure', 'Pick an extraction approach per format'],
    what: 'Every format hides its text differently: **HTML** in tags mixed with menus and scripts, **Word** and **slides** in zipped XML, **emails** in MIME parts with quoted replies. Extraction walks the format, **keeps** content elements (headings, paragraphs, list items, table cells), **drops** boilerplate (navigation, footers, scripts, styles) and often writes the result as **Markdown-like text**, where "#" marks a heading. Keeping headings helps chunking and gives each chunk a section name.',
    why: 'Menus and cookie banners repeated on every page pollute the index and make unrelated pages look similar. Losing headings removes the context that tells a chunk what it is about.',
    analogy: 'Photocopying only the article from a magazine page, without the ads around it, but keeping the article\'s headline.',
    steps: [
      S('Raw page', 'INPUT', 'A help page holds 379 characters of HTML, most of it tags, styling, a menu and a tracking script.', {
        ents: {
          h: card(0, 0, 'reset-mfa.html', ['<nav>Home | Products | Login</nav>', '<h1>Reset multi-factor ...</h1>', '<script>trackPageView();</script>', '<footer>(c) 2026 ...</footer>'], { tone: 'paper' }),
        },
      }, { hud: [['Characters', '379']] }),
      S('Keep and drop', 'FILTER', 'Headings and paragraphs are kept. nav, script, style, footer and head are skipped entirely.', {
        ents: {
          h: null,
          a: toks(-200, 0, [{ t: 'h1', c: 'g' }, { t: 'h2', c: 'g' }, { t: 'p', c: 'g' }, { t: 'li', c: 'g' }], { title: 'keep', maxW: 1 }),
          b: toks(200, 0, [{ t: 'nav', c: 'r' }, { t: 'script', c: 'r' }, { t: 'style', c: 'r' }, { t: 'footer', c: 'r' }], { title: 'drop', maxW: 1 }),
        },
      }, { hud: [['Rule', 'content vs chrome']] }),
      S('Structured text out', 'OUTPUT', 'The result is short, readable and keeps heading levels with "#" marks, ready for heading-aware chunking.', {
        ents: {
          a: null, b: null,
          o: card(0, 0, 'extracted', ['# Reset multi-factor authentication', 'Open the Security page and choose Reset MFA.', '## If you lost your phone', 'Contact IT with your employee ID.'], { tone: 'green' }),
        },
      }, { hud: [['Kept', '137 of 379 chars']] }),
      S('Different formats, same goal', 'FORMATS', 'Each format needs its own reader, but all should output the same kind of structured text.', {
        ents: {
          o: null,
          t: tbl(0, 0, ['format', 'where text hides', 'watch for'], [['HTML', 'tags', 'menus, scripts'], ['DOCX / PPTX', 'zipped XML', 'speaker notes, tables'], ['email', 'MIME parts', 'quoted replies, signatures'], ['PDF', 'positioned glyphs', 'columns, scans']], { title: 'extraction by format' }),
        },
      }, { hud: [['Output', 'Markdown-like text']] }),
    ],
    examples: [
      'Indexing a help centre by extracting only the article body of each page.',
      'Converting slide decks to text with one heading per slide title.',
      'Stripping quoted reply chains from support emails so each message is indexed once.',
    ],
    code: { lang: 'python', title: 'HTML to structured text with the standard library', src: `
# Extract readable text from HTML: keep headings and paragraphs, drop scripts, styles and navigation.
from html.parser import HTMLParser

html = """<html><head><title>Reset MFA</title><style>p{color:red}</style></head><body>
<nav>Home | Products | Login</nav>
<h1>Reset multi-factor authentication</h1>
<p>Open the <b>Security</b> page and choose <i>Reset MFA</i>.</p>
<script>trackPageView();</script>
<h2>If you lost your phone</h2><p>Contact IT with your employee ID.</p>
<footer>(c) 2026 Example Corp</footer></body></html>"""

class TextExtractor(HTMLParser):
    SKIP = {"script", "style", "nav", "footer", "head"}
    BLOCK = {"h1", "h2", "h3", "p", "li"}
    def __init__(self):
        super().__init__(); self.skip = 0; self.parts = []; self.cur = ""
    def handle_starttag(self, tag, attrs):
        if tag in self.SKIP: self.skip += 1
    def handle_endtag(self, tag):
        if tag in self.SKIP: self.skip -= 1
        elif tag in self.BLOCK and self.cur.strip():
            prefix = "#" * int(tag[1]) + " " if tag[0] == "h" else ""
            self.parts.append(prefix + " ".join(self.cur.split())); self.cur = ""
    def handle_data(self, data):
        if not self.skip: self.cur += data

p = TextExtractor(); p.feed(html)
print("\\n".join(p.parts))
print(f"\\nkept {sum(map(len, p.parts))} of {len(html)} characters")`, caption: 'Output: two headings and two paragraphs, 137 of 379 characters kept; the menu, script, style and footer are gone. Real sites vary, so check a sample of extracted pages by eye.' },
    details: [
      'Inline formatting (bold, italic, links) is usually flattened to plain text; keep link URLs only if they help answers.',
      'Tables are often better kept as Markdown tables or one "column: value" line per row than as flattened text.',
      'Record the original URL or file path with the extracted text for citations.',
    ],
    myths: [
      ['"Just strip all tags."', 'That keeps menus, footers and script text, and loses the headings that give chunks context.'],
      ['"One extractor fits every format."', 'Each format stores text differently; use a reader suited to it and normalise the output.'],
    ],
    recap: ['Keep content, drop boilerplate.', 'Preserve headings and lists as structure.', 'Normalise every format to the same structured text.'],
    quiz: [
      Q('Why drop navigation menus during extraction?', ['They are too short to embed', 'They repeat on every page and make unrelated pages look similar', 'HTML forbids it', 'They contain images'], 1, 'Repeated boilerplate adds identical text to every page, which pollutes search results and wastes tokens.'),
      Q('Why keep headings in the extracted text?', ['They make files bigger', 'They give chunks context and enable heading-based chunking', 'Embeddings require them', 'To count pages'], 1, 'Headings tell you what a section is about and give natural chunk boundaries and section labels.'),
    ],
    refs: ['py-htmlparser', 'rag-survey', 'anthropic-contextual-retrieval'],
  },
  {
    id: 'p8-2-ocr', minutes: 8, level: 'Intermediate',
    summary: 'In a RAG pipeline, OCR is a routing decision: detect pages without a usable text layer, send only those to OCR or a vision model, and keep confidence scores so poor scans can be flagged.',
    keywords: ['ocr in rag', 'scanned pdf', 'text layer detection', 'routing', 'confidence', 'vision model'],
    goals: ['Detect pages that need OCR', 'Route only those pages to OCR', 'Use confidence scores to flag bad pages', 'Choose between OCR engines and vision models'],
    what: 'Scanned documents and photos have no **text layer**, so normal extraction returns nothing. A pipeline first **detects** such pages, for example pages with fewer than a few dozen extractable characters, then **routes** them to **OCR** (optical character recognition) or a **vision-language model**. OCR engines return text with per-word **confidence** scores; low-confidence pages can be flagged for review or re-scanned. The OCR basics (binarisation, segmentation, recognition) were covered in the multimodal lesson; here the focus is fitting OCR into ingestion.',
    why: 'Running OCR on every page is slow and can add errors to pages that already had perfect text. Skipping OCR silently loses whole scanned contracts from your index.',
    analogy: 'A mailroom sorts letters: typed ones go straight to filing, handwritten ones go to someone who can read them.',
    steps: [
      S('Measure each page', 'DETECT', 'Extract the text layer and count characters. Page 1 has a real text layer; pages 2 and 3 do not have enough text to trust.', {
        ents: {
          b: bars(0, 0, [{ l: 'page 1', v: 57, vl: '57', c: 'g' }, { l: 'page 2', v: 0.5, vl: '0', c: 'r' }, { l: 'page 3', v: 10, vl: '10', c: 'r' }], { title: 'extractable characters (threshold 40)', max: 60 }),
        },
      }, { hud: [['Threshold', '40 chars']] }),
      S('Route', 'ROUTE', 'Pages above the threshold go straight to cleaning. Pages below go to OCR first.', {
        ents: {
          b: null,
          p: srv(...xy(-260, 0), { label: 'page check', color: 'blue' }),
          c: srv(...xy(100, -110), { label: 'cleaning', color: 'green' }),
          o: srv(...xy(100, 110), { label: 'OCR', color: 'purple' }),
        },
        links: { pc: ln('p', 'c', { label: 'text ok' }), po: ln('p', 'o', { label: 'scan' }), oc: ln('o', 'c', { curve: 0.3 }) },
      }, { hud: [['To OCR', '2 of 3 pages']], events: [pk('pc', 'page 1', { c: 'message' }), pk('po', 'pages 2, 3', { c: 'message' }), pk('oc', 'OCR text', { c: 'message' })] }),
      S('Keep confidence', 'CONFIDENCE', 'OCR returns a confidence per word. Store a page-level score and flag pages below a threshold for a human to check.', {
        ents: {
          p: null, c: null, o: null,
          t: tbl(0, 0, ['page', 'method', 'mean confidence', 'action'], [['1', 'text layer', 'n/a', 'index'], ['2', 'OCR', '0.94', 'index'], ['3', 'OCR', '0.58', 'flag for review']], { title: 'per-page record (example values)', hl: { r: 2 } }),
        },
      }, { hud: [['Flagged', '1 page']] }),
      S('OCR engine or vision model', 'CHOOSE', 'OCR engines are cheap and give confidences. Vision models handle messy layouts and handwriting better but cost more and may paraphrase.', {
        ents: {
          t: null,
          a: card(-200, 0, 'OCR engine', ['cheap at scale', 'word confidences', 'struggles with layout'], { tone: 'blue' }),
          v: card(200, 0, 'vision model', ['reads messy layouts', 'higher cost', 'may paraphrase'], { tone: 'violet' }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'An archive of signed contracts where only the signature pages are scans and need OCR.',
      'A claims system that flags low-confidence OCR pages for manual review before indexing.',
      'Using a vision model for handwritten forms and an OCR engine for printed letters.',
    ],
    code: { lang: 'python', title: 'decide which pages need OCR', src: `
# Decide which PDF pages need OCR: pages with little extractable text are probably scans.
import io
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from pypdf import PdfReader

buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=A4)
c.drawString(72, 800, "Contract terms: payment is due within 45 days of invoice."); c.showPage()
c.rect(72, 600, 400, 200, fill=1); c.showPage()   # an image-like page with no text layer (a "scan")
c.drawString(72, 800, "Signatures"); c.showPage()
c.save()

def needs_ocr(text, min_chars=40):
    return len(text.strip()) < min_chars

for i, page in enumerate(PdfReader(io.BytesIO(buf.getvalue())).pages, 1):
    text = page.extract_text() or ""
    verdict = "send to OCR" if needs_ocr(text) else "text layer ok"
    print(f"page {i}: {len(text.strip()):3} chars -> {verdict}")`, caption: 'Output: page 1 has 57 characters and keeps its text layer; page 2 (a drawn rectangle, standing in for a scan) has 0 and page 3 has only 10, so both go to OCR. Tune the threshold on your own documents.' },
    details: [
      'Some PDFs have a poor hidden OCR layer from the scanner. If that text is garbled, re-running OCR can help.',
      'Very short real pages (a title page) may fall under the threshold; checking for embedded images avoids needless OCR.',
      'Store which method produced each page\'s text so you can re-process only OCR pages when a better engine is available.',
    ],
    myths: [
      ['"OCR every page to be safe."', 'It is slower and can introduce errors into pages that already had perfect digital text.'],
      ['"OCR output is exact."', 'It contains recognition errors, especially in poor scans; track confidence and spot-check.'],
    ],
    recap: ['Detect pages with no usable text layer.', 'Route only those to OCR or a vision model.', 'Keep confidence and flag weak pages.'],
    quiz: [
      Q('Why not run OCR on every page?', ['OCR cannot read text', 'It is slower and can add errors to pages that already have correct text', 'It deletes text layers', 'It is illegal'], 1, 'Digital text layers are exact; replacing them with OCR output only adds cost and possible recognition errors.'),
      Q('An OCR page has mean confidence 0.58. What is a sensible action?', ['Index it silently', 'Flag it for review or re-scan', 'Delete the document', 'Raise the chunk size'], 1, 'Low confidence suggests many recognition errors, so a person should check it before it feeds answers.'),
    ],
    refs: ['tesseract-docs', 'pypdf-docs', 'claude-vision'],
  },
  {
    id: 'p8-2-document-cleaning', minutes: 8, level: 'Beginner',
    summary: 'Cleaning removes noise that extraction leaves behind: repeated headers and footers, broken hyphenation, odd whitespace, duplicates and encoding junk, so that chunks contain only meaningful text.',
    keywords: ['document cleaning', 'boilerplate', 'headers and footers', 'hyphenation', 'whitespace', 'deduplication'],
    goals: ['Find repeated headers and footers automatically', 'Repair hyphenated line breaks', 'Normalise whitespace', 'Remove duplicate documents and chunks'],
    what: 'Typical cleaning steps: remove **boilerplate** lines that repeat on most pages (company name, "Page 2 of 3"); **join hyphenated words** split across lines ("com-" + "plete" becomes "complete"); **normalise whitespace** and Unicode (non-breaking spaces, ligatures); drop **empty or tiny** fragments; and **deduplicate** identical or near-identical documents and chunks. Each rule should be conservative: cleaning that deletes real content is worse than leaving a little noise.',
    why: 'Repeated footers make every chunk look alike to the retriever. Broken words fail keyword search ("complete" never matches "com- plete"). Duplicates fill the top results with the same text.',
    analogy: 'Editing a transcript: removing "um", page stamps and repeated letterheads so the reader sees only what was said.',
    steps: [
      S('Raw extracted pages', 'INPUT', 'Three pages share a header and a page counter, and two words are split across lines with hyphens.', {
        ents: {
          a: card(-250, 0, 'page 1', ['ACME Handbook', 'All employees must com-', 'plete safety training ...', 'Page 1 of 3'], { tone: 'paper' }),
          b: card(0, 0, 'page 2', ['ACME Handbook', 'Training is booked ...', 'Page 2 of 3'], { tone: 'paper' }),
          c: card(250, 0, 'page 3', ['ACME Handbook', '... must be re-', 'scheduled within 30 days.', 'Page 3 of 3'], { tone: 'paper' }),
        },
      }, { hud: [['Pages', '3']] }),
      S('Find repeated lines', 'BOILERPLATE', 'Replace digits with # and count lines across pages. Anything on at least 60 percent of pages is boilerplate.', {
        ents: {
          a: null, b: null, c: null,
          t: tbl(0, 0, ['normalised line', 'pages', 'boilerplate?'], [['ACME Handbook', '3', 'yes'], ['Page # of #', '3', 'yes'], ['Training is booked through', '1', 'no']], { title: 'line frequency', hl: { r: 1 } }),
        },
      }, { hud: [['Removed', '2 line types']] }),
      S('Repair and normalise', 'REPAIR', 'Join "com-" + "plete" and "re-" + "scheduled", then collapse every run of spaces and line breaks into one space.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'com-\\nplete -> complete', c: 'g' }, { t: 're-\\nscheduled -> rescheduled', c: 'g' }, { t: 'training   every -> training every', c: 'b' }], { title: 'repairs', maxW: 1 }),
        },
      }, { hud: [['Hyphen fixes', '2']] }),
      S('Clean text', 'OUTPUT', 'One readable paragraph remains, with no page furniture. This is what gets chunked and embedded.', {
        ents: {
          k: null,
          o: card(0, 0, 'cleaned', ['All employees must complete safety training every year.', 'Training is booked through the HR portal.', 'Missed training must be rescheduled within 30 days.'], { tone: 'green' }),
        },
      }, { hud: [['Noise', 'removed']] }),
    ],
    examples: [
      'Removing a legal disclaimer that appears at the bottom of every page of 3,000 PDFs.',
      'Dropping duplicate copies of the same policy saved in three different folders.',
      'Normalising curly quotes and non-breaking spaces so keyword search matches typed queries.',
    ],
    code: { lang: 'python', title: 'remove boilerplate and repair hyphenation', src: `
# Clean extracted text: drop repeated headers and footers, fix hyphenated line breaks, normalise spaces.
import re
from collections import Counter

pages = [
    "ACME Handbook\\nAll employees must com-\\nplete safety training   every year.\\nPage 1 of 3",
    "ACME Handbook\\nTraining is booked through\\nthe HR portal.\\nPage 2 of 3",
    "ACME Handbook\\nMissed training must be re-\\nscheduled within 30 days.\\nPage 3 of 3",
]
# Lines that repeat on most pages (after hiding digits) are boilerplate.
norm = lambda line: re.sub(r"\\d+", "#", line.strip())
counts = Counter(norm(l) for p in pages for l in set(p.splitlines()))
boiler = {k for k, n in counts.items() if n >= 0.6 * len(pages)}
print("boilerplate:", sorted(boiler))

body = "\\n".join(l for p in pages for l in p.splitlines() if norm(l) not in boiler)
body = re.sub(r"(\\w)-\\n(\\w)", r"\\1\\2", body)      # com-\\nplete -> complete
body = re.sub(r"\\s+", " ", body).strip()           # line breaks and runs of spaces -> one space
print(body)`, caption: 'Output: "ACME Handbook" and "Page # of #" are detected as boilerplate, and the three pages become one clean paragraph with "complete" and "rescheduled" repaired.' },
    details: [
      'The hyphen rule can wrongly join real compound words split at a line end ("re-\\nenter"); check samples, or keep the hyphen when the joined word is not in a dictionary.',
      'Near-duplicate detection (for example comparing hashed shingles or embeddings) catches copies with tiny edits.',
      'Keep the raw extracted text too, so you can change cleaning rules later without re-extracting.',
    ],
    myths: [
      ['"Embeddings are robust, so cleaning does not matter."', 'Repeated boilerplate makes chunks look similar and adds noise to every result. Cleaning measurably helps retrieval.'],
      ['"Aggressive cleaning is safer."', 'Rules that delete real content silently remove answers. Be conservative and inspect results.'],
    ],
    recap: ['Remove repeated headers and footers.', 'Repair hyphenation and normalise whitespace.', 'Deduplicate, but never delete real content.'],
    quiz: [
      Q('How can you detect page headers automatically?', ['They are always bold', 'They repeat on most pages, often with only a page number changing', 'They contain the word header', 'They are the longest lines'], 1, 'Counting normalised lines across pages reveals text that appears on nearly every page, which is boilerplate.'),
      Q('Why repair "com-" + "plete" before indexing?', ['To save one byte', 'So keyword search and embeddings see the real word "complete"', 'Hyphens are illegal', 'For page numbers'], 1, 'A split word is not matched by queries for the whole word, so repairing it restores search matches.'),
    ],
    refs: ['py-re', 'ir-book', 'rag-survey'],
  },
  {
    id: 'p8-2-chunking-strategies', minutes: 10, level: 'Intermediate',
    summary: 'Chunking splits documents into retrievable passages. Fixed-size, sentence-based and structure-based (heading) chunking trade simplicity against keeping ideas intact.',
    keywords: ['chunking', 'fixed-size chunking', 'sentence chunking', 'recursive splitting', 'heading-based chunking', 'semantic chunking'],
    goals: ['Compare fixed-size, sentence and heading chunking', 'See how each strategy cuts the same text', 'Choose a strategy for a document type', 'Add context to chunks'],
    what: '**Fixed-size** chunking cuts every N characters or tokens: simple and predictable, but it can cut words and sentences in half. **Sentence** (or paragraph) chunking splits at sentence boundaries and groups sentences up to a size limit. **Structure-based** chunking follows the document\'s own headings, sections or list items, so each chunk is one topic. **Recursive** splitters try paragraph breaks first, then sentences, then words, until pieces fit. **Semantic** chunking places boundaries where the meaning shifts, measured with embeddings. Adding the **section title** or a short document summary to each chunk gives it context.',
    why: 'A chunk is the unit the retriever returns. If it cuts an idea in half, or mixes three topics, the retriever either misses it or returns noise.',
    analogy: 'Cutting a cake: equal slices by ruler (fixed), along the layers (sentences), or one slice per labelled section (headings). The third gives you whole flavours.',
    steps: [
      S('Fixed size', 'FIXED', 'Cutting every 60 characters splits "expire in March" and even "doctor" in half.', {
        ents: {
          k: toks(0, 0, [{ t: '... Unused days expire ', c: 'o' }, { t: 'in March. # Sick leave ...', c: 'o' }, { t: '... A docto', c: 'r' }, { t: 'r\'s note is needed ...', c: 'r' }], { title: 'fixed 60 chars: 5 chunks', maxW: 1 }),
        },
      }, { hud: [['Chunks', '5']] }),
      S('Sentences', 'SENTENCE', 'Splitting at sentence ends keeps each statement whole but separates related sentences.', {
        ents: {
          k: toks(0, 0, [{ t: 'Staff get 25 days of paid leave.', c: 'b' }, { t: 'Unused days expire in March.', c: 'b' }, { t: 'Report sickness before 10:00.', c: 'b' }], { title: 'sentence: 6 chunks', maxW: 1 }),
        },
      }, { hud: [['Chunks', '6']] }),
      S('Headings', 'STRUCTURE', 'One chunk per section keeps each topic together and labels it with its heading.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['section', 'chunk'], [['Leave', 'Staff get 25 days ... Unused days expire in March.'], ['Sick leave', 'Report sickness before 10:00. A doctor\'s note ...'], ['Parental leave', 'Parents get 16 weeks ... Apply 8 weeks before ...']], { title: 'heading: 3 chunks' }),
        },
      }, { hud: [['Chunks', '3']] }),
      S('Pick by document type', 'CHOOSE', 'Structured documents suit heading chunking; long unstructured text suits recursive or sentence grouping with a size cap.', {
        ents: {
          t: null,
          c: tbl(0, 0, ['document', 'good default'], [['manuals, policies', 'heading-based'], ['chat logs, transcripts', 'by turn or time window'], ['plain long text', 'recursive with size cap'], ['FAQs', 'one Q and A per chunk']], { title: 'strategy by document' }),
        },
      }, { hud: [['Plus', 'add section title']] }),
    ],
    examples: [
      'An HR handbook chunked by heading, with "Handbook > Sick leave" prepended to each chunk.',
      'An FAQ page where each question and its answer form one chunk.',
      'Meeting transcripts chunked into 2-minute windows with speaker names kept.',
    ],
    code: { lang: 'python', title: 'three strategies on one document', src: `
# Three chunking strategies on the same document.
import re
doc = """# Leave
Staff get 25 days of paid leave. Unused days expire in March.
# Sick leave
Report sickness before 10:00. A doctor's note is needed after 3 days.
# Parental leave
Parents get 16 weeks of paid leave. Apply 8 weeks before the start date."""

def fixed(text, size=60):
    t = " ".join(text.split()); return [t[i:i + size] for i in range(0, len(t), size)]
def sentences(text):
    t = re.sub(r"^#.*$", "", text, flags=re.M)
    return [s for s in re.split(r"(?<=[.!?])\\s+", " ".join(t.split())) if s]
def by_heading(text):
    parts = re.split(r"^# ", text, flags=re.M)[1:]
    return [" ".join(p.split("\\n", 1)[1].split()) + f"  [section: {p.splitlines()[0]}]" for p in parts]

for name, fn in [("fixed 60 chars", fixed), ("sentence", sentences), ("heading", by_heading)]:
    chunks = fn(doc)
    print(f"{name}: {len(chunks)} chunks")
    for ch in chunks[:3]: print("   |", ch)`, caption: 'Output: fixed-size gives 5 chunks with words cut mid-way (and stray "#" heading marks), sentence splitting gives 6 single statements, heading splitting gives 3 topic chunks labelled with their section.' },
    details: [
      'Measure chunk size in tokens for the embedding model you use; most models have an input limit.',
      'Prepending context (document title, section path or a short generated summary) to chunks before embedding is a documented way to reduce retrieval failures.',
      'There is no universally best strategy; compare strategies on your own labelled questions.',
    ],
    myths: [
      ['"Smaller chunks are always more precise."', 'Tiny chunks lose context ("it expires in March": what does?). Balance precision with enough context.'],
      ['"Fixed-size chunking is always wrong."', 'It is a reasonable baseline for unstructured text, especially with overlap.'],
    ],
    recap: ['Fixed: simple, cuts ideas.', 'Sentence: whole statements, may split topics.', 'Heading: one topic per chunk; add section titles.'],
    quiz: [
      Q('What is the main drawback of fixed-size character chunking?', ['It is slow', 'It can cut sentences or words in half', 'It needs headings', 'It produces too few chunks'], 1, 'Cuts ignore language boundaries, so a fact can be split across two chunks or a word broken in two.'),
      Q('Which strategy fits a manual with clear section headings?', ['Random splitting', 'Heading-based chunking', 'One chunk for the whole manual', 'Fixed 10 characters'], 1, 'Following headings gives one topic per chunk and a natural section label for each.'),
    ],
    refs: ['anthropic-contextual-retrieval', 'rag-survey', 'py-re'],
  },
  {
    id: 'p8-2-chunk-size-and-overlap', minutes: 9, level: 'Intermediate',
    summary: 'Chunk size controls how much context each retrieved passage carries; overlap repeats a few words between neighbouring chunks so facts near a boundary are not split. Both should be tuned on real questions.',
    keywords: ['chunk size', 'overlap', 'sliding window', 'tokens', 'boundary', 'tuning'],
    goals: ['Explain the trade-off of small versus large chunks', 'Use overlap to protect facts at boundaries', 'Compute how many chunks a setting produces', 'Tune size and overlap with evaluation'],
    what: '**Chunk size** is the length of each passage, usually counted in tokens. **Small** chunks are precise but can lose context; **large** chunks carry context but dilute the match and use more of the prompt. **Overlap** makes each chunk start a few tokens before the previous one ended (a **sliding window** with step = size - overlap), so a sentence that crosses a boundary appears whole in at least one chunk. Overlap costs extra storage and can return near-duplicate results.',
    why: 'Many retrieval failures are boundary failures: the rule "claims above 500 EUR need approval" gets split, and neither half matches the question well.',
    analogy: 'Photographing a long mural with a phone: if photos do not overlap, a face on the edge is cut in two; overlapping shots make sure every face is whole in at least one photo.',
    steps: [
      S('No overlap', 'SIZE 8 / 0', 'With 8-word chunks and no overlap, "above 500" and "EUR need approval" land in different chunks.', {
        ents: {
          k: toks(0, 0, [{ t: 'Expense claims are reviewed weekly. Claims above 500', c: 'o' }, { t: 'EUR need approval from a director before payment.', c: 'o' }, { t: 'Approved claims are paid with the next salary', c: 'o' }, { t: 'run.', c: 'o' }], { title: 'size 8, overlap 0: fact split', maxW: 1 }),
        },
      }, { hud: [['Fact whole', 'no']] }),
      S('Add overlap', 'SIZE 8 / 3', 'Each chunk now starts 3 words before the previous one ended, so "Claims above 500 EUR need approval" survives intact.', {
        ents: {
          k: toks(0, 0, [{ t: 'Expense claims are reviewed weekly. Claims above 500', c: 'b' }, { t: 'Claims above 500 EUR need approval from a', c: 'g' }, { t: 'approval from a director before payment. Approved claims', c: 'b' }], { title: 'size 8, overlap 3', maxW: 1 }),
        },
      }, { hud: [['Fact whole', 'yes']] }),
      S('Cost of each setting', 'COUNT', 'Overlap adds chunks (more storage, more near-duplicates). Larger chunks need fewer of them.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: '8 / 0', v: 4, vl: '4 chunks', c: 'r' }, { l: '8 / 3', v: 5, vl: '5 chunks', c: 'g' }, { l: '12 / 4', v: 3, vl: '3 chunks', c: 'g' }], { title: 'size / overlap on a 25-word text', max: 6 }),
        },
      }, { hud: [['Step', 'size - overlap']] }),
      S('Tune with questions', 'TUNE', 'Try a few settings and measure recall@k on labelled questions; pick the smallest setting that keeps recall high.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['setting', 'what to watch'], [['small (100 to 200 tokens)', 'context lost, more chunks'], ['medium (300 to 500 tokens)', 'common starting range'], ['large (800+ tokens)', 'diluted match, prompt cost'], ['overlap 10 to 20 percent', 'boundary protection']], { title: 'starting points, not rules' }),
        },
      }, { hud: [['Decide with', 'recall@k']] }),
    ],
    examples: [
      'Raising overlap after logs show answers failing on rules that span two chunks.',
      'Using smaller chunks for an FAQ and larger chunks for narrative reports.',
      'Running a nightly evaluation that compares recall@5 for three chunk sizes before switching.',
    ],
    code: { lang: 'python', title: 'sliding windows with overlap', src: `
# Chunk size and overlap: a sliding window over words. Overlap keeps facts that straddle a boundary.
text = ("Expense claims are reviewed weekly. Claims above 500 EUR need approval from a director "
        "before payment. Approved claims are paid with the next salary run.").split()

def window(words, size, overlap):
    step = size - overlap
    return [" ".join(words[i:i + size]) for i in range(0, max(len(words) - overlap, 1), step)]

fact = "above 500 EUR need approval"
for size, overlap in [(8, 0), (8, 3), (12, 4)]:
    chunks = window(text, size, overlap)
    whole = any(fact in c for c in chunks)
    print(f"size {size:2} overlap {overlap}: {len(chunks)} chunks, fact kept whole: {whole}")
for c in window(text, 8, 3): print("   |", c)`, caption: 'Output: size 8 with no overlap gives 4 chunks and splits the approval rule; size 8 with overlap 3 gives 5 chunks and keeps it whole; size 12 with overlap 4 gives 3 chunks and also keeps it. The text is 25 words.' },
    details: [
      'Count tokens with the tokenizer of your embedding model, not characters or words, when enforcing limits.',
      'When near-duplicate overlapping chunks both rank highly, merge neighbours or deduplicate before building the prompt.',
      'Structure-aware chunking reduces the need for overlap because boundaries already fall between topics.',
    ],
    myths: [
      ['"There is one correct chunk size."', 'The best size depends on documents, questions and the embedding model; measure it.'],
      ['"More overlap is always safer."', 'It increases storage and duplicates in results with diminishing benefit.'],
    ],
    recap: ['Size trades precision against context.', 'Overlap keeps boundary facts whole.', 'Tune both with recall on real questions.'],
    quiz: [
      Q('With chunk size 400 tokens and overlap 50, how far apart do chunk starts sit?', ['50 tokens', '350 tokens', '400 tokens', '450 tokens'], 1, 'The window moves by size minus overlap, so each new chunk starts 350 tokens after the previous one.'),
      Q('What problem does overlap solve?', ['Slow embeddings', 'Facts split across chunk boundaries', 'Too few documents', 'Model hallucination in general'], 1, 'Repeating a margin between chunks makes sure text near a boundary appears whole in at least one chunk.'),
    ],
    refs: ['anthropic-contextual-retrieval', 'rag-survey', 'beir-paper'],
  },
  {
    id: 'p8-2-metadata-extraction', minutes: 8, level: 'Beginner',
    summary: 'Metadata such as title, date, document type, section path, author and permissions travels with each chunk. It powers filters, citations, freshness checks and better ranking.',
    keywords: ['metadata', 'front matter', 'section path', 'filters', 'freshness', 'breadcrumbs'],
    goals: ['List useful metadata fields for chunks', 'Extract metadata from headers and structure', 'Attach a section path to each chunk', 'Use metadata for filtering and citations'],
    what: '**Metadata** is data about a chunk rather than its content. Some comes from the **source system** (author, last modified, permissions, URL), some from the document itself (**front matter** like "title:" and "updated:" lines, headings), and some is **derived** (language, document type, a **section path** such as "Eligibility > Equipment"). Stored next to the vector, metadata enables **filtering** ("only policies updated this year"), **citations** ("Remote Work Policy, Security section") and **ranking** tweaks (prefer newer documents).',
    why: 'Without metadata, a retriever cannot tell a 2019 policy from the current one, cannot hide HR-only documents, and cannot tell the user where an answer came from.',
    analogy: 'The label on a museum exhibit: the object is the content, the label says what it is, when it was made and which room it belongs to.',
    steps: [
      S('Front matter', 'HEADER', 'The document starts with key: value lines. They apply to every chunk of the document.', {
        ents: {
          c: card(0, 0, 'front matter', ['title: Remote Work Policy', 'updated: 2026-11-03', 'type: policy'], { tone: 'amber' }),
        },
      }, { hud: [['Fields', '3']] }),
      S('Section path', 'STRUCTURE', 'Track the current heading at each level while reading. A level-2 heading under "Eligibility" gives the path "Eligibility > Equipment".', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: '# Eligibility', c: 'b' }, { t: '## Equipment', c: 'p' }, { t: '# Security', c: 'b' }], { title: 'headings as a stack', maxW: 1 }),
        },
      }, { hud: [['Depth', '2 levels']] }),
      S('Chunk records', 'RECORDS', 'Each chunk carries its text, its section path and the document-level fields.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['text', 'section', 'updated', 'type'], [['Staff who finished probation ...', 'Eligibility', '2026-11-03', 'policy'], ['A monitor and headset ...', 'Eligibility > Equipment', '2026-11-03', 'policy'], ['Use the VPN on every ...', 'Security', '2026-11-03', 'policy']], { title: 'chunks with metadata', hl: { r: 1 } }),
        },
      }, { hud: [['Records', '3']] }),
      S('Use it at query time', 'USE', 'Filters narrow the search; citations show title and section; dates help prefer current versions.', {
        ents: {
          t: null,
          a: card(-240, 0, 'filter', ['type = policy', 'updated >= 2026-01-01'], { tone: 'blue' }),
          b: card(0, 0, 'cite', ['Remote Work Policy,', 'Security section'], { tone: 'green' }),
          c2: card(240, 0, 'rank', ['prefer newer', 'when scores tie'], { tone: 'amber' }),
        },
      }, { hud: [['Metadata', 'filter, cite, rank']] }),
    ],
    examples: [
      'Filtering answers to the user\'s country by a "region" field on every policy chunk.',
      'Showing "Travel Policy > Flights (updated 3 Nov 2026)" under each answer.',
      'Excluding chunks whose "status" is "draft" from customer-facing search.',
    ],
    code: { lang: 'python', title: 'front matter and section paths', src: `
# Extract metadata while chunking: title, date, document type and the heading path of each chunk.
import re
doc = """title: Remote Work Policy
updated: 2026-11-03
type: policy
# Eligibility
Staff who finished probation may work remotely.
## Equipment
A monitor and headset are provided on request.
# Security
Use the VPN on every public network."""

header, body = doc.split("\\n#", 1)
meta = dict(line.split(": ", 1) for line in header.splitlines())
path, records = [], []
for line in ("#" + body).splitlines():
    m = re.match(r"^(#+) (.*)", line)
    if m:
        level = len(m.group(1)); path = path[:level - 1] + [m.group(2)]
    elif line.strip():
        records.append({"text": line, "section": " > ".join(path), **meta})
for r in records: print(r)`, caption: 'Output: three chunk records, each with title, updated date and type from the front matter, and section paths "Eligibility", "Eligibility > Equipment" and "Security".' },
    details: [
      'Prefer metadata from the source system (permissions, timestamps) over values guessed from text.',
      'An LLM can extract metadata such as topic or product names from text, but validate outputs against allowed values.',
      'Prepending the section path to the chunk text before embedding helps the embedding capture context.',
    ],
    myths: [
      ['"Metadata is optional decoration."', 'It enables permission filtering, freshness and citations, which are core features of a trustworthy assistant.'],
      ['"Put everything in metadata."', 'Keep fields you will filter, cite or rank on; unused fields add storage and confusion.'],
    ],
    recap: ['Metadata: title, date, type, section, permissions, source.', 'Extract from source systems, front matter and headings.', 'Use it to filter, cite and rank.'],
    quiz: [
      Q('Which metadata field lets you prefer current documents?', ['Chunk length', 'Last updated date', 'Font size', 'Embedding dimension'], 1, 'The updated date lets you filter out or rank down old versions of a document.'),
      Q('What does a section path like "Eligibility > Equipment" add?', ['Encryption', 'Context and a precise citation for the chunk', 'A larger vector', 'Faster PDF parsing'], 1, 'It tells both the retriever and the reader which part of the document the chunk belongs to.'),
    ],
    refs: ['py-re', 'anthropic-contextual-retrieval', 'claude-citations'],
  },
  {
    id: 'p8-2-document-indexing', minutes: 10, level: 'Intermediate',
    summary: 'An index stores chunks so they can be found quickly: a full-text index for keywords, a vector index for meaning, or both, always with metadata and with operations to add, replace and delete a whole document.',
    keywords: ['indexing', 'full-text index', 'inverted index', 'vector index', 'upsert', 'sqlite fts5'],
    goals: ['Explain what an index stores', 'Build a small full-text index with SQLite FTS5', 'Replace and delete all chunks of a document', 'Filter by permissions during search'],
    what: 'An **index** is a data structure that makes search fast. A **full-text (inverted) index** maps each word to the chunks containing it, so keyword queries do not scan every chunk. A **vector index** organises embeddings for fast nearest-neighbour search (covered in the vector database lessons). Every chunk row keeps its **document id**, text and **metadata**. Updates work at the document level: **upsert** (delete old chunks of that document, insert new ones) and **delete**. Searches apply **filters**, such as allowed ACLs, together with the text match.',
    why: 'Without document-level upserts, edited documents leave stale chunks behind. Without filtering inside the index query, restricted chunks can slip into prompts.',
    analogy: 'The index at the back of a book: a word points to page numbers, and when a chapter is rewritten, its old index entries are replaced.',
    steps: [
      S('Inverted index', 'KEYWORDS', 'Each word points to the chunks that contain it, so "leave" finds its chunks without reading the rest.', {
        ents: {
          t: tbl(0, 0, ['word', 'chunks'], [['leave', 'handbook#1, salaries#1'], ['laptops', 'handbook#2'], ['salary', 'salaries#1']], { title: 'inverted index (simplified)' }),
        },
      }, { hud: [['Lookup', 'word to chunks']] }),
      S('Search with a permission filter', 'FILTER', 'An employee with ACL "all" gets only the handbook chunk. An HR user also sees the salaries document.', {
        ents: {
          t: null,
          e: usr(...xy(-300, -90), { label: 'employee' }),
          h: usr(...xy(-300, 90), { label: 'HR user', color: 'orange' }),
          i: db(...xy(0, 0), { label: 'FTS5 index', color: 'store' }),
          r: card(280, 0, 'results for "leave"', ['employee: handbook', 'HR: handbook, salaries'], { tone: 'green' }),
        },
        links: { ei: ln('e', 'i', { label: 'acl: all' }), hi: ln('h', 'i', { label: 'acl: all, hr' }), ir: ln('i', 'r') },
      }, { hud: [['Filter', 'inside the query']], events: [pk('ei', 'leave', { c: 'request' }), pk('hi', 'leave', { c: 'request' }), pk('ir', 'hits', { c: 'message' })] }),
      S('Upsert a document', 'UPSERT', 'When the handbook is edited, delete all of its chunks, then insert the new ones. The old "25 days" text disappears.', {
        ents: {
          e: null, h: null, r: null,
          w: srv(...xy(-280, 0), { label: 'ingestion', color: 'orange' }),
        },
        links: { ei: null, hi: null, ir: null, wi: ln('w', 'i', { label: 'delete + insert' }) },
      }, { hud: [['Rows after', '2']], events: [pk('wi', 'handbook v2', { c: 'request' }), note('i', '27 days now')] }),
      S('One index or two', 'DESIGN', 'Keyword and vector indexes complement each other. Many systems keep both and merge results (hybrid search).', {
        ents: {
          w: null, i: null,
          a: card(-200, 0, 'full-text index', ['exact words, codes, names', 'no embeddings needed'], { tone: 'blue' }),
          b: card(200, 0, 'vector index', ['meaning and synonyms', 'needs an embedding model'], { tone: 'violet' }),
        },
      }, { hud: [['Next', 'embeddings']] }),
    ],
    examples: [
      'A small internal tool that indexes 5,000 chunks in SQLite FTS5 with no extra services.',
      'Re-indexing one edited contract by deleting and re-inserting its 30 chunks.',
      'A search API that always adds the caller\'s permission groups to the index query.',
    ],
    code: { lang: 'python', title: 'SQLite FTS5 index with upsert and ACL filter', src: `
# A document index in SQLite: full-text search (FTS5) plus metadata, with upsert and delete by document.
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE VIRTUAL TABLE chunks USING fts5(text, doc_id UNINDEXED, section UNINDEXED, acl UNINDEXED)")

def upsert(doc_id, sections, acl="all"):
    db.execute("DELETE FROM chunks WHERE doc_id = ?", (doc_id,))     # replace every chunk of the document
    db.executemany("INSERT INTO chunks VALUES (?, ?, ?, ?)", [(t, doc_id, s, acl) for s, t in sections])

def search(q, user_acls, k=3):
    marks = ",".join("?" * len(user_acls))
    sql = f"SELECT doc_id, section, text FROM chunks WHERE chunks MATCH ? AND acl IN ({marks}) ORDER BY rank LIMIT ?"
    return db.execute(sql, (q, *user_acls, k)).fetchall()

upsert("handbook", [("Leave", "Staff get 25 days of paid leave."), ("Laptops", "Laptops are replaced every 4 years.")])
upsert("salaries", [("Bands", "Salary bands are reviewed and paid leave is not affected.")], acl="hr")
print("employee:", search("leave", ["all"]))
print("hr user: ", search("leave", ["all", "hr"]))
upsert("handbook", [("Leave", "Staff get 27 days of paid leave.")])               # document edited
print("after edit:", search("leave", ["all"]), "| rows:", db.execute("SELECT count(*) FROM chunks").fetchone()[0])`, caption: 'Output: the employee sees only the handbook chunk; the HR user also sees the salaries chunk; after the edit, the handbook returns "27 days" and the table holds 2 rows, so no stale chunk remains. ORDER BY rank sorts by FTS5\'s BM25 score.' },
    details: [
      'SQLite FTS5 and PostgreSQL full-text search are enough for many small and medium projects.',
      'Apply permission filters inside the search query, not after retrieving the top k, or users may get fewer results than expected (or leaked ones).',
      'Keep an index version (model, chunker, date) so you can rebuild and switch atomically.',
    ],
    myths: [
      ['"Indexing means vector database."', 'Keyword indexes are indexes too, and are often part of the best system.'],
      ['"Edits can just insert new chunks."', 'Old chunks stay unless you delete them, so results contain both versions.'],
    ],
    recap: ['Indexes make search fast: inverted for words, vector for meaning.', 'Upsert and delete at the document level.', 'Filter by permissions inside the query.'],
    quiz: [
      Q('A document is edited. What is the safe update pattern?', ['Insert new chunks only', 'Delete its old chunks, then insert the new ones', 'Rebuild nothing', 'Delete the whole index'], 1, 'Replacing all chunks of that document prevents old and new versions from both appearing in results.'),
      Q('What does an inverted index map?', ['Vectors to documents', 'Words to the chunks that contain them', 'Users to passwords', 'Pages to fonts'], 1, 'An inverted index lists, for each term, the chunks where it appears, which makes keyword search fast.'),
    ],
    refs: ['sqlite-fts5', 'py-sqlite3', 'ir-book'],
  },
];
