// Phase 7, section 5: Multimodal AI
import { Q, S, bars, card, db, doc, heat, ln, pk, plot, curve, fn, pulse, srv, stk, tbl, toks, usr, xy, phone, label, mx } from '../../engine/kit.js';

export default [
  {
    id: 'p7-5-text-based-models', minutes: 8, level: 'Beginner',
    summary: 'Text-based models take text in and produce text out. Multimodal models add images, audio or video. Knowing which modalities each model accepts lets you route requests correctly and convert other inputs to text when needed.',
    keywords: ['modalities', 'text-only model', 'multimodal model', 'vision-language model', 'speech model', 'routing by modality'],
    goals: ['Define a modality', 'Compare text-only and multimodal models', 'Route requests by the inputs they contain', 'Know when converting to text is enough'],
    what: 'A **modality** is a kind of data: text, image, audio, video. **Text-based** (text-only) LLMs accept and produce text. **Vision-language models** also accept images. **Speech models** handle audio, either transcribing it (speech-to-text) or producing it (text-to-speech). **Omni** or natively multimodal models accept several modalities in one request. Applications check which modalities a request contains and route it to a model that supports them, or **convert** inputs to text first (for example transcribe audio, OCR a scan).',
    why: 'Sending an image to a text-only model fails; sending plain text to an expensive multimodal model wastes money. Modality-aware routing keeps features working and costs down.',
    analogy: 'Different specialists in a clinic: a general doctor reads written notes, a radiologist reads scans, an audiologist listens. Reception sends each patient to someone who can read their kind of evidence.',
    steps: [
      S('Modalities', 'TYPES', 'Four common input types. Many products mix them in one conversation.', {
        ents: {
          k: toks(0, 0, [{ t: 'text', c: 'b' }, { t: 'image', c: 'o' }, { t: 'audio', c: 'g' }, { t: 'video', c: 'p' }], { title: 'modalities' }),
        },
      }, { hud: [['Most common', 'text']] }),
      S('What each model accepts', 'CAPABILITIES', 'Capabilities differ by model and change often; check the provider\'s model page.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['model type', 'text', 'image', 'audio'], [['text-only LLM', 'yes', 'no', 'no'], ['vision-language model', 'yes', 'yes', 'no'], ['speech-to-text model', 'no', 'no', 'yes'], ['omni model', 'yes', 'yes', 'yes']], { title: 'input support (typical)' }),
        },
      }, { hud: [['Status', 'evolving']] }),
      S('Route by modality', 'ROUTE', 'A receipt photo plus a question needs a model that accepts images; a recording needs speech-to-text or an omni model.', {
        ents: {
          t: null,
          r: card(-240, 0, 'request', ['receipt.jpg', '"What is the total?"'], { tone: 'paper' }),
          a: card(200, -80, 'vision-language model', ['accepts text + image'], { tone: 'green' }),
          b: card(200, 70, 'text-only LLM', ['cannot read the image'], { tone: 'red' }),
        },
        links: { ra: ln('r', 'a', { label: 'routed' }) },
      }, { hud: [['Needed', 'image + text']], events: [pk('ra', 'image + text', { c: 'request' })] }),
      S('Or convert to text', 'CONVERT', 'Often a pipeline converts first: speech-to-text, OCR or a caption, then a text model does the reasoning. Simpler and cheaper, but layout, tone and visual detail can be lost.', {
        ents: {
          r: null, a: null, b: null,
          k: toks(0, 0, [{ t: 'audio -> transcript', c: 'g' }, { t: 'scan -> OCR text', c: 'o' }, { t: 'photo -> caption', c: 'p' }, { t: 'text LLM', c: 'b' }], { title: 'conversion pipeline' }),
        },
      }, { hud: [['Trade-off', 'cost vs lost detail']] }),
    ],
    examples: [
      'A help desk that transcribes voicemails, then classifies the transcript with a text model.',
      'An expense app that sends receipt photos to a vision model.',
      'A chat app that sends text-only turns to a cheaper text model and image turns to a vision model.',
    ],
    code: { lang: 'python', title: 'route requests by modality', src: `
# Which kind of model handles which input? Route by modality before calling anything.
CAPABILITIES = {
    "text-only LLM":         {"text"},
    "vision-language model": {"text", "image"},
    "speech-to-text model":  {"audio"},
    "omni model":            {"text", "image", "audio"},
}

def detect(item):
    ext = item.rsplit(".", 1)[-1].lower() if "." in item else ""
    return {"png": "image", "jpg": "image", "jpeg": "image", "wav": "audio", "mp3": "audio"}.get(ext, "text")

def route(inputs):
    needed = {detect(i) for i in inputs}
    options = [m for m, caps in CAPABILITIES.items() if needed <= caps]
    return needed, options

for request in [["What is our refund policy?"], ["receipt.jpg", "What is the total?"], ["call.wav"]]:
    needed, options = route(request)
    print(sorted(needed), "->", options)`, caption: 'Output: text needs any of three model types, image + text needs a vision-language or omni model, audio needs a speech-to-text or omni model. Model names are generic categories.' },
    details: [
      'Output modalities matter too: some models produce images or audio, most produce only text.',
      'Each modality has its own limits: image size, audio length, supported file formats.',
      'Model capabilities change quickly; keep a capability table in config, not hard-coded logic.',
    ],
    myths: [
      ['"Every LLM can read images now."', 'Many can, many cannot, and limits differ. Check each model\'s documentation.'],
      ['"Converting everything to text is always good enough."', 'Charts, handwriting, tone of voice and layout often lose meaning when turned into text.'],
    ],
    recap: ['Modalities: text, image, audio, video.', 'Route requests to models that support their inputs.', 'Converting to text is simpler but can lose detail.'],
    quiz: [
      Q('A request contains a photo and a question. Which model type can answer directly?', ['Text-only LLM', 'Vision-language or omni model', 'Speech-to-text model', 'Any embedding model'], 1, 'Only models that accept image input can look at the photo while reading the question.'),
      Q('What is a risk of converting a chart image to text before asking a text model?', ['Higher cost always', 'Visual information like trends or layout may be lost', 'The model refuses text', 'Tokens disappear'], 1, 'A caption or OCR of a chart rarely captures every value and visual relationship the image shows.'),
    ],
    refs: ['claude-vision', 'llava-paper', 'whisper-paper'],
    status: 'evolving',
  },
  {
    id: 'p7-5-image-understanding', minutes: 10, level: 'Beginner',
    summary: 'Vision-language models answer questions about images: describing scenes, reading text, interpreting charts and comparing pictures. You send the image alongside a text prompt and get text back.',
    keywords: ['image understanding', 'vision-language model', 'vlm', 'visual question answering', 'image captioning', 'chart understanding'],
    goals: ['Explain how a vision-language model sees an image', 'Send an image with a question', 'Write prompts that get precise visual answers', 'Know typical failure modes'],
    what: 'A **vision-language model (VLM)** combines an **image encoder**, which turns the picture into a sequence of vectors (often from patches of the image), with a **language model** that reads those vectors like extra tokens next to your text. It can **describe** images, **answer questions** about them, **read text** in them, interpret **charts and diagrams**, and **compare** several images. You send the image as a content block (base64 data or a URL) together with a text instruction.',
    why: 'Receipts, screenshots, product photos, forms and diagrams are everywhere in business workflows. VLMs let one model handle them without building a custom vision pipeline for each task.',
    analogy: 'A colleague looking over your shoulder at a photo while you ask about it. They see the whole picture and answer in words, but they can still misread small print or miscount objects.',
    steps: [
      S('Image becomes tokens', 'ENCODE', 'The image is cut into patches, each patch becomes a vector, and the sequence is passed to the language model with the text prompt.', {
        ents: {
          h: heat(-260, 0, Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => Math.round((0.3 + 0.6 * Math.abs(Math.sin(r * 1.1 + c * 0.7))) * 100) / 100)), { title: 'image patches', c: 'o', cell: 30 }),
          e: card(0, 0, 'image encoder', ['patch -> vector'], { tone: 'amber' }),
          l: card(260, 0, 'language model', ['image vectors + text tokens'], { tone: 'violet' }),
        },
        links: { he: ln('h', 'e'), el: ln('e', 'l') },
      }, { hud: [['Patches', 16]], events: [pk('he', 'patches', { c: 'request' }), pk('el', 'vectors', { c: 'request' })] }),
      S('Send image + question', 'REQUEST', 'One user turn holds an image block (here a 1,431-byte PNG sent as 1,908 base64 characters) and a text block with the question.', {
        ents: {
          h: null, e: null, l: null,
          c: card(0, 0, 'user message', ['[image: receipt.png, base64]', '"What total is shown on this receipt?', ' Reply with the number only."'], { tone: 'paper' }),
        },
      }, { hud: [['Blocks', 2]] }),
      S('What VLMs do well', 'TASKS', 'Common tasks and how reliable they tend to be. Description and reading clear text are strong; exact counting and fine spatial detail are weaker.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['task', 'typical reliability'], [['describe a scene', 'high'], ['read clear printed text', 'high'], ['interpret a simple chart', 'medium to high'], ['count many small objects', 'low to medium'], ['exact positions and measurements', 'low']], { title: 'task fit (general guide)', cellC: { '3,1': 'r', '4,1': 'r' } }),
        },
      }, { hud: [['Verify', 'counts and numbers']] }),
      S('Prompt precisely', 'PROMPT', 'Ask for exactly what you need and how to answer, and say what to do if it cannot be read.', {
        ents: {
          t: null,
          a: card(-210, 0, 'vague', ['"What is this?"'], { tone: 'red' }),
          b: card(210, 0, 'precise', ['"Read the TOTAL line. Reply with', 'the number and currency only.', 'If unreadable, reply UNREADABLE."'], { tone: 'green' }),
        },
      }, { hud: [['Output', 'parseable']] }),
    ],
    examples: [
      'Reading totals and dates from receipt photos for expense reports.',
      'Describing product photos to generate accessible alt text.',
      'Explaining an error screenshot a user pasted into a support chat.',
    ],
    code: { lang: 'python', title: 'build an image + text request', src: `
import base64, io, json
from PIL import Image, ImageDraw

# Make a small test image (in real use, read the user's upload)
img = Image.new("RGB", (320, 120), "white")
ImageDraw.Draw(img).text((10, 40), "TOTAL 49.00 EUR", fill="black")
buf = io.BytesIO(); img.save(buf, format="PNG")
data = base64.b64encode(buf.getvalue()).decode()

# A user turn with an image block followed by a text question (shape used by Anthropic's Messages API)
message = {"role": "user", "content": [
    {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": data}},
    {"type": "text", "text": "What total is shown on this receipt? Reply with the number only."},
]}
print(json.dumps(message)[:150] + "...")
print(f"{len(buf.getvalue())} bytes of PNG -> {len(data)} base64 characters")`, caption: 'Output: the start of the JSON message with an image block and a text block, then "1431 bytes of PNG -> 1908 base64 characters". No model is called; byte counts may vary slightly with the Pillow version.' },
    details: [
      'Base64 makes data about a third larger than the raw bytes; URLs or file uploads avoid resending large images.',
      'Images count toward input tokens, roughly in proportion to their pixel area after the provider resizes them.',
      'LLaVA and similar open models popularised connecting a vision encoder to an instruction-tuned LLM.',
    ],
    myths: [
      ['"VLMs see images like people do, pixel-perfect."', 'They work from encoded patches and can miss small details, misread text or miscount.'],
      ['"Any image size works the same."', 'Providers resize large images; tiny text may become unreadable, and huge images cost more tokens.'],
    ],
    recap: ['Image -> patch vectors -> language model with your text.', 'Send image blocks with precise text instructions.', 'Strong at description and reading; check counts and measurements.'],
    quiz: [
      Q('How does a vision-language model take in an image?', ['As a file path it opens itself', 'As encoded patch vectors placed alongside text tokens', 'Only through OCR text', 'As a single pixel'], 1, 'An image encoder converts patches into vectors that the language model reads together with the prompt.'),
      Q('Which task should you double-check most carefully with a VLM?', ['Describing a beach photo', 'Counting 47 small items on a shelf', 'Reading a large printed title', 'Naming the main colour'], 1, 'Counting many small objects is a known weakness, so results need verification.'),
    ],
    refs: ['claude-vision', 'llava-paper', 'flamingo-paper'],
  },
  {
    id: 'p7-5-image-input-and-processing', minutes: 9, level: 'Beginner',
    summary: 'Before sending images to a model, normalise them: convert formats, fix orientation, downscale to the provider\'s recommended size and compress. This cuts cost and latency without losing what the model needs to see.',
    keywords: ['image preprocessing', 'resize', 'downscale', 'image formats', 'compression', 'exif orientation', 'image tokens'],
    goals: ['Downscale images to a target size', 'Convert to supported formats', 'Balance detail against cost', 'Keep originals for audit'],
    what: 'Phone photos are often 12 megapixels or more, far above what models use; providers downscale large images anyway and charge input tokens roughly by pixel area. Preprocess on your side: **convert** to a supported format (JPEG, PNG, WebP, GIF are common), drop transparency, apply **EXIF orientation** so photos are upright, **downscale** so the long edge fits the provider\'s recommended size, and **compress**. Keep **crops** of the relevant region when small text matters. Store the original separately if you need it later.',
    why: 'Uploading 12 MP images wastes bandwidth, adds latency and can hit size limits, with no quality gain. A small preprocessing step often cuts payloads by an order of magnitude.',
    analogy: 'Sending a colleague a phone photo of a whiteboard. You crop to the board and shrink it to a reasonable size instead of emailing the full-resolution file of the whole room.',
    steps: [
      S('Typical phone photo', 'INPUT', 'A 4032 x 3024 photo is 12.2 megapixels with an alpha channel added by an editing app.', {
        ents: {
          c: card(0, 0, 'original', ['4032 x 3024 px', '12.2 MP, RGBA'], { tone: 'red' }),
        },
      }, { hud: [['Megapixels', '12.2']] }),
      S('Normalise', 'PIPELINE', 'Convert to RGB, downscale so the long edge is at most 1568 px, re-encode as JPEG at quality 85.', {
        ents: {
          c: null,
          k: toks(0, 0, [{ t: 'fix orientation', c: 'b' }, { t: 'convert to RGB', c: 'b' }, { t: 'resize long edge <= 1568', c: 'o' }, { t: 'JPEG q=85', c: 'g' }], { title: 'preprocessing' }),
        },
      }, { hud: [['Steps', 4]] }),
      S('Result', 'OUTPUT', 'The image becomes 1568 x 1176 (1.84 MP), 6.6 times fewer pixels, and about 30 KB for this plain test image.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'original', v: 12.2, vl: '12.2 MP', c: 'r' }, { l: 'prepared', v: 1.84, vl: '1.84 MP', c: 'g' }], { title: 'pixels sent', w: 380 }),
        },
      }, { hud: [['Reduction', '6.6x', 'good']] }),
      S('When to keep detail', 'CROP', 'For small print (serial numbers, fine tables), downscaling can make text unreadable. Crop the region of interest at higher resolution instead of shrinking the whole photo.', {
        ents: {
          b: null,
          a: card(-200, 0, 'whole page, shrunk', ['fine print blurred'], { tone: 'red' }),
          c: card(200, 0, 'cropped region', ['fine print sharp, fewer pixels'], { tone: 'green' }),
        },
      }, { hud: [['Rule', 'crop, then resize']] }),
    ],
    examples: [
      'Resizing user uploads on the server before forwarding them to a vision model.',
      'Cropping the label area of a product photo before reading a serial number.',
      'Converting HEIC photos from phones to JPEG because the API does not accept HEIC.',
    ],
    code: { lang: 'python', title: 'downscale and re-encode an image', src: `
import io
from PIL import Image

def prepare(img, max_edge=1568, fmt="JPEG", quality=85):
    """Downscale so the long edge is at most max_edge, convert mode, re-encode compactly."""
    img = img.convert("RGB")                       # drop alpha / palette modes
    scale = min(1.0, max_edge / max(img.size))
    if scale < 1.0:
        img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    buf = io.BytesIO(); img.save(buf, format=fmt, quality=quality)
    return img, buf.getvalue()

photo = Image.new("RGBA", (4032, 3024), (200, 180, 160, 255))   # stand-in for a 12 MP phone photo
raw = io.BytesIO(); photo.save(raw, format="PNG")
small, data = prepare(photo)
print("original:", photo.size, f"{photo.width * photo.height / 1e6:.1f} MP")
print("prepared:", small.size, f"{small.width * small.height / 1e6:.2f} MP, {len(data):,} bytes JPEG")
print(f"pixels reduced {photo.width * photo.height / (small.width * small.height):.1f}x")`, caption: 'Output: original (4032, 3024) 12.2 MP; prepared (1568, 1176) 1.84 MP with its JPEG byte size; pixels reduced 6.6x. 1568 px is an example target; use your provider\'s current guidance.' },
    details: [
      'Check provider limits for file size, dimensions and images per request; they differ and change.',
      'PNG suits screenshots and text; JPEG suits photos. Avoid heavy JPEG compression on text.',
      'Strip unneeded metadata (GPS location in EXIF) for privacy before storing or sending images.',
    ],
    myths: [
      ['"Higher resolution always gives better answers."', 'Beyond the provider\'s internal size, extra pixels are discarded and only cost bandwidth.'],
      ['"Preprocessing is the provider\'s job."', 'They resize, but you control payload size, orientation, cropping and privacy.'],
    ],
    recap: ['Convert, orient, downscale, compress.', 'Big savings in bandwidth and tokens.', 'Crop instead of shrinking when small text matters.'],
    quiz: [
      Q('Why downscale a 12 MP photo before sending it?', ['Models require exactly 1 MP', 'To cut payload, latency and token cost without losing useful detail', 'To remove colour', 'To make OCR impossible'], 1, 'Providers shrink large images anyway, so sending them full size wastes bandwidth and money.'),
      Q('A serial number becomes unreadable after resizing. Best fix?', ['Send it at 12 MP always', 'Crop the label region and send that at good resolution', 'Convert to grayscale', 'Lower JPEG quality'], 1, 'Cropping keeps the important area sharp while still sending a small image.'),
    ],
    refs: ['claude-vision', 'pillow-docs'],
  },
  {
    id: 'p7-5-ocr-fundamentals', minutes: 11, level: 'Intermediate',
    summary: 'Optical character recognition (OCR) turns images of text into machine-readable text. Classic pipelines clean the image, find text regions and characters, recognise them and assemble lines; modern systems use neural models or VLMs.',
    keywords: ['ocr', 'optical character recognition', 'binarisation', 'segmentation', 'text detection', 'tesseract', 'document ai'],
    goals: ['Describe the stages of an OCR pipeline', 'Clean and binarise an image', 'Understand segmentation and recognition', 'Choose between OCR engines and VLMs'],
    what: '**OCR** converts pixels into characters. A classic pipeline: **preprocess** (grayscale, denoise, **binarise** into ink and paper, deskew), **detect** text lines and words, **segment** them into characters or sequences, **recognise** each (by template matching in old systems, neural networks in modern ones), then **post-process** (dictionaries, formats, confidence). Engines such as Tesseract use neural sequence models. VLMs can read text directly from images and also understand layout, but may paraphrase or hallucinate, so pipelines that need exact text often combine both.',
    why: 'Scanned invoices, IDs, forms and screenshots feed many AI pipelines, including RAG over PDFs. Knowing how OCR works helps you diagnose garbled text before it poisons downstream steps.',
    analogy: 'Copying a smudged handwritten note: first you clean off the coffee stain, then find where each word starts and ends, then recognise each letter, then check the result makes sense.',
    steps: [
      S('Clean and binarise', 'PREPROCESS', 'A median filter removes speckle noise; a threshold turns gray pixels into ink (True) or paper (False). Here 2% of pixels were flipped to simulate a bad scan.', {
        ents: {
          a: card(-210, 0, 'noisy scan', ['2% of pixels flipped', 'speckles in the gaps'], { tone: 'red' }),
          b: card(210, 0, 'binarised', ['median filter 3x3', 'then gray < 128 = ink'], { tone: 'green' }),
        },
        links: { ab: ln('a', 'b', { label: 'denoise + threshold' }) },
      }, { hud: [['Noise', 'removed']], events: [pk('ab', 'image', { c: 'request' })] }),
      S('Segment', 'SEGMENT', 'Columns with no ink separate characters; unusually wide gaps become spaces.', {
        ents: {
          a: null, b: null,
          k: toks(0, 0, [{ t: 'I' }, { t: 'N' }, { t: 'V' }, { t: '-' }, { t: '8' }, { t: '8' }, { t: '␣', c: 's' }, { t: 'T' }, { t: 'O' }, { t: 'T' }, { t: 'A' }, { t: 'L' }, { t: '...' }], { title: 'glyphs found', maxW: 600 }),
        },
      }, { hud: [['Method', 'ink-free columns']] }),
      S('Recognise', 'MATCH', 'Each glyph is resized and compared with templates of known characters; the nearest wins. Modern engines replace this with neural networks that read whole lines.', {
        ents: {
          k: null,
          c: card(-200, 0, 'glyph', ['12 x 16 pixel grid'], { tone: 'paper' }),
          r: card(200, 0, 'nearest template', ['"8"'], { tone: 'green' }),
        },
        links: { cr: ln('c', 'r', { label: 'compare to 39 templates' }) },
      }, { hud: [['Output', 'INV-88 TOTAL 49.00', 'good']] }),
      S('OCR engine or VLM?', 'CHOOSE', 'Use each for its strengths, and check confidence and formats after either.', {
        ents: {
          c: null, r: null,
          t: tbl(0, 0, ['', 'OCR engine', 'VLM'], [['exact characters', 'strong on clean print', 'may paraphrase'], ['layout and meaning', 'limited', 'strong'], ['handwriting', 'weaker', 'often better'], ['cost per page', 'low', 'higher'], ['confidence scores', 'yes', 'usually no']], { title: 'comparison (general)' }),
        },
      }, { hud: [['Combine', 'OCR text + VLM check']] }),
    ],
    examples: [
      'Digitising scanned contracts before chunking them for RAG.',
      'Reading invoice numbers and totals, then validating them against a format.',
      'Extracting text from screenshots users upload to support.',
    ],
    code: { lang: 'python', title: 'a tiny OCR pipeline: denoise, segment, match', src: `
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import median_filter

FONT = ImageFont.load_default(size=28)
ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ.-:"

def render(text, pitch=26):
    """Draw text on a white 'scan' (fixed character pitch keeps glyphs from touching)."""
    img = Image.new("L", (pitch * len(text) + 20, 50), 255)
    d = ImageDraw.Draw(img)
    for i, ch in enumerate(text):
        d.text((10 + i * pitch, 8), ch, font=FONT, fill=0)
    return np.array(img)

def binarise(gray):
    return median_filter(gray, size=3) < 128               # remove speckle noise, then threshold

def segment(ink, space_gap=30):
    """Split a line into glyphs at ink-free columns; wide gaps become spaces."""
    cols = list(ink.any(axis=0)) + [False]
    out, start, last_end = [], None, None
    for x, has_ink in enumerate(cols):
        if has_ink and start is None:
            if last_end is not None and x - last_end > space_gap:
                out.append(" ")
            start = x
        elif not has_ink and start is not None:
            g = ink[:, start:x]; rows = g.any(axis=1)
            out.append(g[rows.argmax(): len(rows) - rows[::-1].argmax()])
            start, last_end = None, x
    return out

def to_vec(g, size=(12, 16)):
    return np.asarray(Image.fromarray(g.astype(np.uint8) * 255).resize(size), dtype=float).ravel() / 255

TEMPLATES = {ch: to_vec(segment(binarise(render(ch)))[0]) for ch in ALPHABET}

def ocr(gray):
    text = []
    for g in segment(binarise(gray)):
        if isinstance(g, str):
            text.append(g); continue
        v = to_vec(g)
        text.append(min(TEMPLATES, key=lambda c: np.abs(v - TEMPLATES[c]).mean()))  # nearest template
    return "".join(text)

scan = render("INV-88  TOTAL 49.00")
rng = np.random.default_rng(0)
noisy = np.where(rng.random(scan.shape) < 0.02, 255 - scan, scan)     # flip 2% of pixels
print(ocr(scan))
print(ocr(noisy))`, caption: 'Output: "INV-88 TOTAL 49.00" for the clean image and for the noisy one. A teaching toy: it only reads text rendered in its own font; use a real OCR engine for real documents.' },
    details: [
      'Deskewing (straightening rotated scans) is one of the biggest accuracy wins for scanned documents.',
      'Post-processing with patterns (invoice ids, dates, amounts) catches many OCR errors like O vs 0 and l vs 1.',
      'Born-digital PDFs already contain text; extract it directly instead of running OCR (Phase 8).',
    ],
    myths: [
      ['"OCR is a solved problem."', 'Clean print is easy; low-quality scans, handwriting, tables and mixed layouts are still hard.'],
      ['"VLMs make OCR engines obsolete."', 'Engines remain cheaper, give confidence scores and copy text exactly; many systems use both.'],
    ],
    recap: ['Preprocess, detect, segment, recognise, post-process.', 'Binarisation and denoising matter a lot.', 'OCR engines for exact text; VLMs for layout and meaning.'],
    quiz: [
      Q('What does binarisation do in OCR?', ['Compresses the file', 'Separates pixels into ink and background', 'Translates text', 'Detects language'], 1, 'Thresholding turns grayscale into two classes, which makes characters easier to isolate and recognise.'),
      Q('You need the exact invoice number from clean scans at low cost. Best first choice?', ['A VLM paraphrase', 'An OCR engine plus format validation', 'Text-to-speech', 'Manual typing only'], 1, 'OCR engines copy printed characters cheaply, and a format check catches common recognition errors.'),
    ],
    refs: ['tesseract-docs', 'pillow-docs', 'claude-vision'],
  },
  {
    id: 'p7-5-audio-understanding', minutes: 10, level: 'Intermediate',
    summary: 'Audio is a stream of samples. Models usually turn it into a spectrogram, a picture of which frequencies are present over time, before recognising speech, speakers, music or sounds.',
    keywords: ['audio understanding', 'sample rate', 'spectrogram', 'fft', 'mel spectrogram', 'audio classification', 'speech'],
    goals: ['Explain sample rate and frames', 'Compute a spectrogram with an FFT', 'Read frequencies over time', 'List common audio understanding tasks'],
    what: 'Digital audio is a sequence of **samples**, for example 16,000 per second (**16 kHz**, common for speech). Models rarely use raw samples directly; they compute a **spectrogram**: the audio is cut into short overlapping **frames** (25 ms every 10 ms is typical), each frame is passed through a **Fourier transform** to get its frequency content, and the result is a time-by-frequency grid. Speech models usually use a **mel spectrogram**, which spaces frequencies the way human hearing does. Tasks include speech recognition, speaker identification, emotion detection, sound event detection and music tagging.',
    why: 'Calls, voice notes, meetings and videos carry information text pipelines miss. Understanding the audio representation explains model limits like sample-rate requirements and noise sensitivity.',
    analogy: 'Sheet music for any sound. Instead of the raw wobble of air pressure, you get which notes (frequencies) are playing at each moment.',
    steps: [
      S('Samples', 'WAVEFORM', 'One second at 16 kHz is 16,000 numbers. This test signal mixes 440 Hz and 1,320 Hz tones, then switches to 880 Hz halfway.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 220, xr: [0, 0.01], yr: [-1, 1], title: 'first 10 ms of the waveform', xl: 'seconds', items: { c: curve(fn(x => 0.6 * Math.sin(2 * Math.PI * 440 * x) + 0.3 * Math.sin(2 * Math.PI * 1320 * x), 0, 0.01, 160), { c: 'b' }) } }),
        },
      }, { hud: [['Sample rate', '16 kHz']] }),
      S('Frames and FFT', 'FRAMES', 'Cut into 25 ms frames (400 samples) every 10 ms (160 samples), window each frame, and take its FFT: 98 frames x 201 frequency bins.', {
        ents: {
          p: null,
          k: toks(0, 0, [{ t: 'frame 0' }, { t: 'frame 1' }, { t: 'frame 2' }, { t: '...' }, { t: 'frame 97' }], { title: 'overlapping 25 ms frames' }),
        },
      }, { hud: [['Shape', '98 x 201']] }),
      S('Read the spectrogram', 'SPECTRUM', 'At 100 ms the peaks are 440 and 1,320 Hz; at 800 ms there is one peak at 880 Hz. The pitch change is visible as a moved band.', {
        ents: {
          k: null,
          h: heat(0, 0, [[0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1], [0.1, 0.1, 0.1, 0.1, 0.9, 0.9, 0.9, 0.9], [0.9, 0.9, 0.9, 0.9, 0.1, 0.1, 0.1, 0.1], [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1], [0.5, 0.5, 0.5, 0.5, 0.1, 0.1, 0.1, 0.1]], { title: 'spectrogram sketch: frequency (rows) over time (columns)', rowLabels: ['1,760 Hz', '880 Hz', '440 Hz', '220 Hz', '1,320 Hz'], c: 'o', cell: 34 }),
        },
      }, { hud: [['100 ms', '440, 1,320 Hz'], ['800 ms', '880 Hz']] }),
      S('Tasks on top', 'TASKS', 'Models read spectrogram features to solve many tasks, from transcription and translation to speaker and sound event detection.', {
        ents: {
          h: null,
          t: tbl(0, 0, ['task', 'output', 'example'], [['speech recognition', 'text', 'call transcripts'], ['speaker diarisation', 'who spoke when', 'meeting notes'], ['emotion / tone', 'label', 'call quality monitoring'], ['sound events', 'label + time', 'alarm or glass-break detection']], { title: 'audio understanding tasks' }),
        },
      }, { hud: [['Input', 'spectrogram features']] }),
    ],
    examples: [
      'Detecting frustrated tone in support calls for escalation.',
      'Labelling who spoke when in a recorded meeting before summarising it.',
      'Audio-capable LLMs answering questions about a voice note directly.',
    ],
    code: { lang: 'python', title: 'compute a spectrogram with NumPy', src: `
import numpy as np

sr = 16_000                                     # 16 kHz, a common rate for speech models
t = np.arange(sr) / sr                          # 1 second of audio
signal = 0.6 * np.sin(2 * np.pi * 440 * t) + 0.3 * np.sin(2 * np.pi * 1320 * t)
signal[sr // 2:] = 0.6 * np.sin(2 * np.pi * 880 * t[sr // 2:])   # pitch changes halfway

def spectrogram(x, frame=400, hop=160):          # 25 ms windows every 10 ms
    frames = np.stack([x[i:i + frame] * np.hanning(frame) for i in range(0, len(x) - frame, hop)])
    return np.abs(np.fft.rfft(frames, axis=1))   # time x frequency magnitudes

S = spectrogram(signal)
freqs = np.fft.rfftfreq(400, 1 / sr)
print("spectrogram shape (frames, bins):", S.shape)
for frame in (10, 80):
    s = S[frame]
    peaks = [i for i in range(1, len(s) - 1) if s[i] > s[i - 1] and s[i] > s[i + 1] and s[i] > 0.1 * s.max()]
    print(f"frame {frame} ({frame * 10} ms): peaks at {[int(freqs[i]) for i in peaks]} Hz")`, caption: 'Output: spectrogram shape (98, 201), then peaks at [440, 1320] Hz at 100 ms and [880] Hz at 800 ms.' },
    details: [
      'Resample audio to the rate the model expects (often 16 kHz); wrong rates distort pitch and speed.',
      'Mel filterbanks and log scaling compress the spectrogram into features closer to human hearing.',
      'Background noise, music and overlapping speakers are the main sources of errors.',
    ],
    myths: [
      ['"Models listen to audio like we do."', 'They process numeric features such as spectrograms computed from samples.'],
      ['"Higher sample rate always helps speech models."', 'Speech models are trained at a fixed rate; match it rather than maximising it.'],
    ],
    recap: ['Audio = samples at a sample rate.', 'Spectrogram = frequencies over time from framed FFTs.', 'Many tasks build on these features.'],
    quiz: [
      Q('How many samples are in 2 seconds of 16 kHz audio?', ['16,000', '32,000', '8,000', '2,000'], 1, 'At 16,000 samples per second, two seconds contain 32,000 samples.'),
      Q('What does a spectrogram show?', ['File size', 'Which frequencies are present at each moment', 'The speaker\'s name', 'Only volume'], 1, 'It is a time-by-frequency grid of energy, computed from short frames with a Fourier transform.'),
    ],
    refs: ['whisper-paper', 'numpy-fft', 'slp3'],
  },
  {
    id: 'p7-5-speech-to-text', minutes: 10, level: 'Intermediate',
    summary: 'Speech-to-text (automatic speech recognition) turns spoken audio into text. Quality is measured with word error rate, and real systems add punctuation, timestamps, speaker labels and normalisation.',
    keywords: ['speech-to-text', 'asr', 'automatic speech recognition', 'word error rate', 'wer', 'whisper', 'transcription', 'diarisation'],
    goals: ['Describe the ASR pipeline', 'Compute word error rate', 'Know why normalisation affects WER', 'Choose batch or streaming transcription'],
    what: '**Speech-to-text (ASR)** converts audio into text. Modern models such as Whisper are encoder-decoder transformers: the encoder reads a spectrogram, the decoder writes text tokens. Output often includes **punctuation**, **timestamps** and, with extra components, **speaker labels**. Quality is measured with **word error rate (WER)** = (substitutions + deletions + insertions) / reference words. Text **normalisation** matters: "12" vs "twelve" counts as an error unless both sides are normalised. Transcription runs in **batch** (files) or **streaming** (live, with partial results).',
    why: 'Voice interfaces, call analytics, meeting tools and video search all start with transcription. Errors here flow into every later step, so measuring them properly matters.',
    analogy: 'A court stenographer typing everything said. You judge them by counting words they got wrong, left out or added, compared with what was really said.',
    steps: [
      S('Audio in, text out', 'PIPELINE', 'Audio becomes a spectrogram, the encoder reads it, and the decoder generates text tokens.', {
        ents: {
          a: phone(...xy(-300, 0), { label: 'audio' }),
          e: card(-60, 0, 'encoder', ['reads spectrogram'], { tone: 'blue' }),
          d: card(160, 0, 'decoder', ['writes text tokens'], { tone: 'violet' }),
          t: card(360, 0, 'transcript', ['"please refund order..."'], { tone: 'green' }),
        },
        links: { ae: ln('a', 'e'), ed: ln('e', 'd'), dt: ln('d', 't') },
      }, { hud: [['Architecture', 'encoder-decoder']], events: [pk('ae', 'spectrogram', { c: 'request' }), pk('ed', 'features', { c: 'request' }), pk('dt', 'text', { c: 'message' })] }),
      S('Word error rate', 'WER', 'Reference: 9 words. "lease refund order eight twelve to my card" has 2 substitutions and 1 deletion: WER 3/9 = 0.33.', {
        ents: {
          a: null, e: null, d: null, t: null,
          k: toks(0, 0, [{ t: 'lease', c: 'r', sub: 'sub' }, { t: 'refund' }, { t: 'order' }, { t: 'eight', c: 'r', sub: 'sub' }, { t: 'twelve' }, { t: 'to' }, { t: 'my' }, { t: '(visa)', c: 'o', sub: 'deleted' }, { t: 'card' }], { title: 'hypothesis vs reference', maxW: 600 }),
        },
      }, { hud: [['WER', '0.33']] }),
      S('Normalise before scoring', 'NORMALISE', '"a 12" vs "a twelve" is scored as an error (WER 0.11) though the meaning is the same. Normalise numbers, case and punctuation on both sides first.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: 'exact match', v: 0, vl: '0.00', c: 'g' }, { l: '"12" vs "twelve"', v: 0.11, vl: '0.11', c: 'o' }, { l: '3 real errors', v: 0.33, vl: '0.33', c: 'r' }], { title: 'WER for three hypotheses', w: 440, max: 0.4 }),
        },
      }, { hud: [['Fair scoring', 'normalise both sides']] }),
      S('Batch or streaming', 'MODE', 'Batch transcribes whole files with the best accuracy. Streaming returns partial text within a fraction of a second, then corrects it, which voice agents need.', {
        ents: {
          b: null,
          t: tbl(0, 0, ['', 'batch', 'streaming'], [['latency', 'seconds to minutes', 'hundreds of ms'], ['accuracy', 'higher (full context)', 'slightly lower'], ['use for', 'recordings, archives', 'live captions, voice agents']], { title: 'transcription modes' }),
        },
      }, { hud: [['Voice agents', 'streaming']] }),
    ],
    examples: [
      'Transcribing support calls for search and quality review.',
      'Live captions for video meetings.',
      'Voice commands in a mobile app sent to an LLM after transcription.',
    ],
    code: { lang: 'python', title: 'compute word error rate', src: `
def wer(reference, hypothesis):
    """Word error rate = (substitutions + deletions + insertions) / words in the reference."""
    r, h = reference.lower().split(), hypothesis.lower().split()
    d = [[0] * (len(h) + 1) for _ in range(len(r) + 1)]
    for i in range(len(r) + 1): d[i][0] = i
    for j in range(len(h) + 1): d[0][j] = j
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1):
            cost = 0 if r[i - 1] == h[j - 1] else 1
            d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
    return d[len(r)][len(h)] / len(r)

ref = "please refund order a twelve to my visa card"
for hyp in ["please refund order a twelve to my visa card",
            "please refund order a 12 to my visa card",
            "lease refund order eight twelve to my card"]:
    print(f"WER {wer(ref, hyp):.2f}  {hyp}")`, caption: 'Output: WER 0.00, 0.11 and 0.33 for the three hypotheses. The edit-distance method is standard; libraries such as jiwer add normalisation options.' },
    details: [
      'Domain terms (product names, drug names) are common errors; many systems accept a prompt or vocabulary hints.',
      'Whisper (Radford et al., 2022) was trained on about 680,000 hours of weakly supervised multilingual audio.',
      'Diarisation (who spoke when) is often a separate model combined with ASR timestamps.',
    ],
    myths: [
      ['"Low WER means the transcript is useful."', 'One wrong number or name can matter more than many small word errors; check key fields.'],
      ['"ASR works equally well for all accents and audio."', 'Accuracy varies with accent, noise, microphone and domain; test on your users\' audio.'],
    ],
    recap: ['ASR: spectrogram -> encoder -> decoder -> text.', 'WER = (S + D + I) / reference words.', 'Normalise before scoring; choose batch or streaming.'],
    quiz: [
      Q('Reference has 10 words. The transcript has 1 substitution, 1 deletion and 1 insertion. WER?', ['0.1', '0.3', '0.2', '3'], 1, 'WER sums substitutions, deletions and insertions (3) and divides by the 10 reference words: 0.3.'),
      Q('Why normalise text before computing WER?', ['To make WER higher', 'So formatting differences like "12" vs "twelve" are not counted as errors', 'Providers require it', 'To translate'], 1, 'Normalisation compares meaning-equivalent forms fairly, so only real recognition mistakes count.'),
    ],
    refs: ['whisper-paper', 'slp3'],
  },
  {
    id: 'p7-5-text-to-speech', minutes: 9, level: 'Beginner',
    summary: 'Text-to-speech (TTS) turns text into natural-sounding audio. Good results depend on normalising the text (numbers, abbreviations), choosing a voice, and streaming sentence by sentence for low latency.',
    keywords: ['text-to-speech', 'tts', 'speech synthesis', 'text normalisation', 'voices', 'ssml', 'streaming audio', 'vocoder'],
    goals: ['Describe how neural TTS works at a high level', 'Normalise text so it is spoken correctly', 'Stream synthesis by sentence', 'Know the consent and disclosure issues around voices'],
    what: '**Text-to-speech (TTS)** synthesises audio from text. Neural systems typically predict an acoustic representation (such as a mel spectrogram) from text, then a **vocoder** turns it into a waveform (Tacotron 2 with a WaveNet vocoder is a classic design); many current models generate audio more directly. Practical quality hinges on **text normalisation**: "49.50 EUR" should become "forty-nine euros fifty cents", "Dr." should become "Doctor". For voice assistants, synthesise **sentence by sentence** so audio starts before the full reply exists.',
    why: 'Voice bots, accessibility features and narrated content all rely on TTS. Mispronounced amounts and long silences before speech are the most noticeable failures.',
    analogy: 'A newsreader given a script. They expand abbreviations and numbers as they read, and they start speaking the first sentence without waiting for the whole bulletin to be printed.',
    steps: [
      S('Text to audio', 'PIPELINE', 'Normalised text becomes acoustic features such as a mel spectrogram, then a vocoder turns those features into a waveform you can play.', {
        ents: {
          t: card(-300, 0, 'text', ['"...refund of 49.50 EUR"'], { tone: 'paper' }),
          n: card(-80, 0, 'normalise', ['"forty-nine euros', ' fifty cents"'], { tone: 'amber' }),
          m: card(140, 0, 'acoustic model', ['features over time'], { tone: 'violet' }),
          v: phone(...xy(340, 0), { label: 'audio' }),
        },
        links: { tn: ln('t', 'n'), nm: ln('n', 'm'), mv: ln('m', 'v', { label: 'vocoder' }) },
      }, { hud: [['Stages', 3]], events: [pk('tn', 'text', { c: 'request' }), pk('nm', 'words', { c: 'request' }), pk('mv', 'waveform', { c: 'message' })] }),
      S('Normalise the text', 'NORMALISE', 'Abbreviations, money and numbers are expanded into the words a person would say.', {
        ents: {
          t: null, n: null, m: null, v: null,
          tb: tbl(0, 0, ['written', 'spoken'], [['Dr. Lee', 'Doctor Lee'], ['49.50 EUR', 'forty-nine euros fifty cents'], ['approx. 5 days', 'approximately five days']], { title: 'normalisation rules' }),
        },
      }, { hud: [['Errors avoided', 'mispronounced amounts']] }),
      S('Stream by sentence', 'STREAM', 'Split the reply into sentences and synthesise each as soon as it is ready. The user hears sentence 1 while sentence 2 is still being generated.', {
        ents: {
          tb: null,
          k: toks(0, 0, [{ t: 'speak: Doctor Lee approved your refund of forty-nine euros fifty cents.', c: 'g' }, { t: 'speak: It arrives in approximately five days.', c: 'b' }], { title: 'synthesis queue', maxW: 1 }),
        },
      }, { hud: [['First audio', 'after sentence 1']] }),
      S('Voices and responsibility', 'ETHICS', 'Use licensed or consented voices, disclose synthetic speech where required, and never clone a real person\'s voice without permission.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['practice', 'why'], [['consent for voice cloning', 'legal and ethical requirement'], ['disclose AI voice', 'trust; required in some places'], ['pronunciation lexicon', 'brand and product names']], { title: 'responsible TTS' }),
        },
      }, { hud: [['Cloning without consent', 'never']] }),
    ],
    examples: [
      'A phone bot reading order status aloud with amounts spoken correctly.',
      'Screen-reader-style narration of articles in a news app.',
      'Generating course narration in several languages from one script.',
    ],
    code: { lang: 'python', title: 'normalise text and chunk it for TTS', src: `
import re

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
ABBREV = {"Dr.": "Doctor", "approx.": "approximately", "EUR": "euros"}

def say_number(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])
    return say_number(n // 100) + " hundred" + ("" if n % 100 == 0 else " and " + say_number(n % 100))

def normalise_for_tts(text):
    """Spell out what a voice should say: abbreviations, money, plain numbers."""
    for short, full in ABBREV.items():
        text = text.replace(short, full)
    text = re.sub(r"(\\d+)\\.(\\d{2}) euros", lambda m: f"{say_number(int(m[1]))} euros {say_number(int(m[2]))} cents", text)
    return re.sub(r"\\b\\d+\\b", lambda m: say_number(int(m[0])), text)

def sentence_chunks(text):
    """Synthesize sentence by sentence so audio can start before the whole reply is ready."""
    return re.split(r"(?<=[.!?])\\s+", text)

reply = "Dr. Lee approved your refund of 49.50 EUR. It arrives in approx. 5 days."
for chunk in sentence_chunks(normalise_for_tts(reply)):
    print("speak:", chunk)`, caption: 'Output: "speak: Doctor Lee approved your refund of forty-nine euros fifty cents." then "speak: It arrives in approximately five days." Real systems use fuller normalisers; this handles a few common cases.' },
    details: [
      'SSML (Speech Synthesis Markup Language) lets you control pauses, emphasis and pronunciation on engines that support it.',
      'Some engines normalise text themselves; still test numbers, dates, currencies and acronyms in your domain.',
      'Cache audio for fixed phrases (greetings, menus) to save cost and latency.',
    ],
    myths: [
      ['"TTS reads exactly what is written."', 'Without normalisation, "1/2" or "Dr." can be spoken wrongly or ambiguously.'],
      ['"You must wait for the whole reply before speaking."', 'Sentence-level streaming starts audio much sooner.'],
    ],
    recap: ['TTS: normalise -> acoustic model -> vocoder.', 'Expand numbers, money and abbreviations.', 'Stream by sentence; use voices responsibly.'],
    quiz: [
      Q('Why normalise "49.50 EUR" before TTS?', ['To shorten the audio', 'So it is spoken as natural words like "forty-nine euros fifty cents"', 'To translate it', 'Because TTS cannot read letters'], 1, 'Expanding amounts into words avoids awkward or wrong readings of symbols and digits.'),
      Q('How do voice assistants reduce the delay before speaking?', ['Use longer replies', 'Synthesise and play sentence by sentence as text arrives', 'Wait for the full reply', 'Lower the sample rate'], 1, 'Streaming the first sentence to TTS starts playback while later text is still being generated.'),
    ],
    refs: ['tacotron2-paper', 'wavenet-paper'],
  },
  {
    id: 'p7-5-audio-generation', minutes: 9, level: 'Intermediate',
    summary: 'Audio generation creates sound, music or speech. Every output is ultimately a waveform of samples; generative models produce it from text prompts, using techniques such as neural audio codecs with language models or diffusion.',
    keywords: ['audio generation', 'music generation', 'waveform', 'pcm', 'wav', 'neural audio codec', 'diffusion', 'sample rate'],
    goals: ['Represent audio as PCM samples', 'Write a WAV file', 'Describe how generative audio models work at a high level', 'Know rights and safety issues'],
    what: 'Whatever the generator, output audio is **PCM samples** at a **sample rate**, saved in containers like **WAV**, or compressed formats like MP3 and Opus. Generative models create these from prompts. Common designs: a **neural audio codec** compresses audio into discrete tokens, a **language model** predicts those tokens from a text prompt, and the codec decodes them back to sound; or a **diffusion** model refines noise into a spectrogram or waveform. Uses include sound effects, background music and expressive speech.',
    why: 'Product teams use generated audio for notification sounds, game effects, video soundtracks and voices. Knowing the output format and constraints helps you integrate, store and stream it.',
    analogy: 'A printer for sound. However the picture was designed, the printer needs dots at a fixed resolution; however audio is generated, the speaker needs samples at a fixed rate.',
    steps: [
      S('Audio is samples', 'PCM', 'A 3-note chime: 22,049 samples at 22,050 Hz, 1.00 s, stored as 16-bit integers.', {
        ents: {
          p: plot(0, 0, { w: 460, h: 220, xr: [0, 1], yr: [-0.55, 0.55], title: 'chime envelope (amplitude over 1 s)', xl: 'seconds', items: { a: curve(fn(x => { const t = x < 0.25 ? x : x < 0.5 ? x - 0.25 : x - 0.5; return 0.5 * Math.min(1, 20 * t) * Math.exp(-3 * t); }, 0, 1, 200), { c: 'o' }) } }),
        },
      }, { hud: [['Samples', '22,049'], ['Rate', '22,050 Hz']] }),
      S('Write a file', 'WAV', 'A WAV file is a 44-byte header plus raw 16-bit samples: 44,142 bytes for this second of mono audio.', {
        ents: {
          p: null,
          f: doc(...xy(0, 0), { label: 'chime.wav: 44,142 bytes' }),
        },
      }, { hud: [['Format', '16-bit mono PCM']] }),
      S('How models generate audio', 'MODELS', 'Two common designs for text-to-audio generation: predicting discrete audio tokens one by one, or denoising a whole clip with diffusion.', {
        ents: {
          f: null,
          t: tbl(0, 0, ['design', 'how it works', 'strength'], [['codec tokens + language model', 'predict compressed audio tokens, then decode', 'long, coherent audio'], ['diffusion', 'refine noise into a spectrogram or waveform', 'high fidelity'], ['vocoder-based TTS', 'features -> waveform', 'speech']], { title: 'generative audio approaches' }),
        },
      }, { hud: [['Status', 'evolving']] }),
      S('Rights and safety', 'RISKS', 'Check licences for commercial use, avoid imitating identifiable artists or voices without permission, and label synthetic audio where required.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'check output licence', c: 'b' }, { t: 'no unauthorised voice clones', c: 'r' }, { t: 'label synthetic audio', c: 'g' }], { title: 'before shipping generated audio' }),
        },
      }, { hud: [['Review', 'terms of service']] }),
    ],
    examples: [
      'Generating short background tracks for product videos.',
      'Creating game sound effects from text descriptions.',
      'Producing notification chimes that match a brand style.',
    ],
    code: { lang: 'python', title: 'synthesize a chime and write a WAV file', src: `
import wave
import numpy as np

sr = 22_050                                           # samples per second
notes = [(523.25, 0.25), (659.25, 0.25), (783.99, 0.5)]  # C5, E5, G5 (Hz, seconds)

def tone(freq, dur):
    t = np.arange(int(sr * dur)) / sr
    envelope = np.minimum(1, 20 * t) * np.exp(-3 * t)    # quick attack, gentle decay
    return 0.5 * envelope * np.sin(2 * np.pi * freq * t)

audio = np.concatenate([tone(f, d) for f, d in notes])
pcm = (audio * 32767).astype(np.int16)                   # 16-bit samples
with wave.open("chime.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())

print(f"{len(pcm):,} samples = {len(pcm) / sr:.2f} s at {sr:,} Hz")
print(f"chime.wav: {44 + pcm.nbytes:,} bytes (44-byte header + 16-bit mono PCM)")`, caption: 'Output: "22,049 samples = 1.00 s at 22,050 Hz" and "chime.wav: 44,142 bytes". This builds audio with plain maths, not a generative model, to show the output format every generator produces.' },
    details: [
      'Compressed formats (MP3, AAC, Opus) reduce size greatly; Opus is common for real-time voice.',
      'Generated audio length drives cost and latency; request only what you need.',
      'Audio watermarking is being adopted by some providers to mark synthetic content.',
    ],
    myths: [
      ['"Generated audio is royalty-free by default."', 'Rights depend on the provider\'s terms and the content; check before commercial use.'],
      ['"Audio generation is just TTS."', 'TTS is one kind; music and sound-effect generation use different models and data.'],
    ],
    recap: ['All audio output is PCM samples at a sample rate.', 'Models: codec tokens + LM, diffusion, vocoder TTS.', 'Check rights and label synthetic audio.'],
    quiz: [
      Q('How many samples are in 3 seconds of 44,100 Hz mono audio?', ['44,100', '132,300', '14,700', '3'], 1, '44,100 samples per second times 3 seconds gives 132,300 samples.'),
      Q('What does a neural audio codec do in many generation systems?', ['Plays audio', 'Turns audio into discrete tokens and back', 'Transcribes speech', 'Removes noise only'], 1, 'Compressing audio to tokens lets a language-model-style generator predict sound as a token sequence.'),
    ],
    refs: ['wavenet-paper', 'py-wave'],
    status: 'evolving',
  },
  {
    id: 'p7-5-video-understanding', minutes: 9, level: 'Intermediate',
    summary: 'Video understanding usually samples frames from a video, optionally adds the audio transcript, and sends them to a vision-language model. The main design choice is how many frames to send within budget.',
    keywords: ['video understanding', 'frame sampling', 'keyframes', 'temporal reasoning', 'video tokens', 'transcripts'],
    goals: ['Plan frame sampling within a budget', 'Combine frames with transcripts', 'Know what temporal detail is lost', 'Choose between sampling strategies'],
    what: 'A video is many frames per second plus audio. Few models take raw video; most pipelines **sample frames** (for example one every 2 seconds), send them as images with **timestamps**, and add the **audio transcript**. A frame budget forces trade-offs: a 30-minute recording at one frame every 2 seconds is 900 frames, so you widen the spacing or pick **keyframes** at scene changes. Fast events between sampled frames can be missed, so match the sampling rate to the question.',
    why: 'Meeting recordings, tutorials, inspection footage and user screen recordings are valuable inputs. Smart sampling makes them affordable to analyse.',
    analogy: 'Understanding a film from a stack of photos taken every few seconds plus the script. You get the story, but a quick hand movement between photos may be missed.',
    steps: [
      S('Sample frames', 'SAMPLE', 'A 2-minute clip at 30 fps has 3,600 frames. One every 2 seconds gives 60 frames: indexes 0, 60, 120, 180...', {
        ents: {
          k: toks(0, 0, [{ t: '0.0 s' }, { t: '2.0 s' }, { t: '4.0 s' }, { t: '6.0 s' }, { t: '...' }, { t: '118 s' }], { title: '60 frames from 3,600' }),
        },
      }, { hud: [['Frames sent', 60]] }),
      S('Respect a budget', 'BUDGET', 'A 30-minute recording would need 900 frames at that rate. With a 100-frame budget, spacing widens to 18 seconds.', {
        ents: {
          k: null,
          b: bars(0, 0, [{ l: '2-min clip', v: 60, vl: '60 frames, every 2 s', c: 'g' }, { l: '30-min video', v: 100, vl: '100 frames, every 18 s', c: 'o' }], { title: 'frames sent (budget 100)', w: 480, max: 120 }),
        },
      }, { hud: [['Budget', 100]] }),
      S('Add the transcript', 'COMBINE', 'Frames show what happened; the transcript says what was said. Timestamps on both let the model align them.', {
        ents: {
          b: null,
          f: card(-220, 0, 'frames + timestamps', ['[12.0 s] slide: Q3 revenue', '[14.0 s] chart appears'], { tone: 'amber' }),
          t: card(220, 0, 'transcript', ['[12.5 s] "revenue grew 8%"'], { tone: 'blue' }),
          m: srv(...xy(0, 170), { label: 'vision-language model', color: 'purple' }),
        },
        links: { fm: ln('f', 'm'), tm: ln('t', 'm') },
      }, { hud: [['Aligned by', 'timestamps']], events: [pk('fm', 'frames', { c: 'request' }), pk('tm', 'text', { c: 'request' })] }),
      S('Choose a strategy', 'STRATEGY', 'Match sampling to the question. A short event needs dense frames around it, while a summary of a long video can use sparse frames.', {
        ents: {
          f: null, t: null, m: null,
          tb: tbl(0, 0, ['question', 'sampling'], [['summarise a talk', 'sparse frames + transcript'], ['find when X appears', 'dense frames or keyframes'], ['count fast events', 'high frame rate on short clips'], ['screen recording steps', 'frames at UI changes']], { title: 'sampling strategies' }),
        },
      }, { hud: [['Risk', 'missed fast events']] }),
    ],
    examples: [
      'Summarising recorded training sessions from slides and transcript.',
      'Finding the moment a defect appears in inspection footage.',
      'Turning a user\'s screen recording into bug reproduction steps.',
    ],
    code: { lang: 'python', title: 'plan frame sampling within a budget', src: `
def plan_frames(duration_s, fps, every_s, max_frames):
    """Pick evenly spaced frames; widen spacing if the budget would be exceeded."""
    wanted = int(duration_s / every_s)
    if wanted > max_frames:
        every_s = duration_s / max_frames
        wanted = max_frames
    times = [round(i * every_s, 1) for i in range(wanted)]
    return times, [int(t * fps) for t in times]

for duration in (120, 1800):                          # a 2-minute clip and a 30-minute recording
    times, idx = plan_frames(duration, fps=30, every_s=2, max_frames=100)
    print(f"{duration:>5} s video ({duration * 30:,} frames): send {len(times)} frames, "
          f"one every {times[1] - times[0]:.1f} s, first frame indexes {idx[:4]}")`, caption: 'Output: the 120 s video sends 60 frames, one every 2.0 s (indexes 0, 60, 120, 180); the 1,800 s video sends 100 frames, one every 18.0 s (indexes 0, 540, 1080, 1620).' },
    details: [
      'Scene-change detection (comparing consecutive frames) picks informative keyframes and skips static stretches.',
      'Some models accept video files directly and sample internally; check frame rate and length limits.',
      'Each frame costs image tokens, so video analysis can become expensive quickly.',
    ],
    myths: [
      ['"The model watches the whole video."', 'Most pipelines send sampled frames; anything between samples is unseen.'],
      ['"More frames is always better."', 'Beyond what the question needs, extra frames add cost and can hit context limits.'],
    ],
    recap: ['Sample frames with timestamps; add the transcript.', 'Budget frames; widen spacing or use keyframes.', 'Match sampling density to the question.'],
    quiz: [
      Q('A 10-minute video, one frame every 5 seconds. How many frames?', ['60', '120', '600', '18,000'], 1, '600 seconds divided by 5 seconds per frame gives 120 frames.'),
      Q('Why add a transcript to sampled frames?', ['To reduce frames to zero', 'Frames show visuals; the transcript captures what was said', 'It is required by every API', 'To compress video'], 1, 'Speech often carries key information that images alone do not show.'),
    ],
    refs: ['claude-vision', 'flamingo-paper', 'whisper-paper'],
    status: 'evolving',
  },
  {
    id: 'p7-5-real-time-multimodal-interactions', minutes: 10, level: 'Intermediate',
    summary: 'Real-time voice and video assistants must respond within about a second. Designs either chain speech-to-text, an LLM and text-to-speech, or use speech-to-speech models, with streaming and interruption handling throughout.',
    keywords: ['real-time', 'voice agents', 'latency budget', 'turn detection', 'barge-in', 'speech-to-speech', 'webrtc', 'streaming'],
    goals: ['Build a latency budget for a voice turn', 'Compare cascaded and speech-to-speech designs', 'Handle turn-taking and interruptions', 'Choose transport for real-time media'],
    what: 'In live conversation, people expect replies within roughly a second. A **cascaded** pipeline runs **turn detection** (has the user finished?), **streaming STT**, an **LLM** and **streaming TTS**; each stage adds delay but each is swappable and inspectable. **Speech-to-speech** models take audio in and produce audio out directly, cutting stages and preserving tone. Both need **streaming** everywhere, **barge-in** (stop talking when the user interrupts) and low-latency transport such as **WebRTC** or WebSockets.',
    why: 'Voice agents for support, booking and accessibility are growing fast, and latency is what makes them feel natural or robotic.',
    analogy: 'A phone call versus walkie-talkies. On a call people overlap and react instantly; with walkie-talkies every "over" adds a pause. Real-time design tries to make AI feel like the phone call.',
    steps: [
      S('Cascaded latency budget', 'CASCADE', 'Example timings: 300 ms end-of-speech detection, 250 STT, 400 LLM first token, 300 first sentence, 200 TTS first audio, 150 network = 1,600 ms.', {
        ents: {
          b: bars(0, 0, [{ l: 'end-of-speech', v: 300, vl: '300', c: 's' }, { l: 'STT final', v: 250, vl: '250', c: 'b' }, { l: 'LLM first token', v: 400, vl: '400', c: 'r' }, { l: 'first sentence', v: 300, vl: '300', c: 'o' }, { l: 'TTS first audio', v: 200, vl: '200', c: 'g' }, { l: 'network', v: 150, vl: '150', c: 'p' }], { title: 'milliseconds per stage (example)', w: 560 }),
        },
      }, { hud: [['Total', '1,600 ms', 'bad']] }),
      S('Speech-to-speech', 'DIRECT', 'One model hears audio and speaks back: 300 + 500 + 150 = 950 ms, within a 1-second target, and it keeps tone of voice. Harder to inspect and control than text in the middle.', {
        ents: {
          b: null,
          a: card(-220, 0, 'cascaded', ['1,600 ms', 'text you can log and check'], { tone: 'amber' }),
          c: card(220, 0, 'speech-to-speech', ['950 ms', 'keeps tone, less control'], { tone: 'green' }),
        },
      }, { hud: [['Target', '<= 1,000 ms']] }),
      S('Turn-taking and barge-in', 'TURNS', 'Voice activity detection decides when the user has finished. If the user starts talking while the bot speaks, stop playback at once and listen.', {
        ents: {
          a: null, c: null,
          u: usr(...xy(-260, 0), { label: 'caller' }),
          s: srv(...xy(0, 0), { label: 'voice agent', color: 'purple' }),
          v: phone(...xy(260, 0), { label: 'speaker' }),
        },
        links: { us: ln('u', 's', { label: 'audio stream' }), sv: ln('s', 'v', { label: 'reply audio' }) },
      }, { hud: [['Interrupt', 'stop audio < 200 ms']], events: [pk('sv', 'speaking', { c: 'message' }), pk('us', 'user interrupts', { c: 'request' }), pulse('s')] }),
      S('Transport and design choices', 'STACK', 'Media needs low-latency transport and every stage must stream.', {
        ents: {
          u: null, s: null, v: null,
          t: tbl(0, 0, ['concern', 'common choice'], [['browser audio/video', 'WebRTC'], ['server-to-server streaming', 'WebSockets'], ['first words fast', 'stream LLM into TTS by sentence'], ['filler while tools run', 'short spoken acknowledgement']], { title: 'real-time building blocks' }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'A phone booking agent that answers within a second and handles interruptions.',
      'A live tutoring app that listens, sees the student\'s whiteboard via camera, and talks back.',
      'Drive-through ordering with speech-to-speech models.',
    ],
    code: { lang: 'python', title: 'compare latency budgets', src: `
# Latency budget for one voice-assistant turn (example timings in milliseconds)
cascaded = {
    "end-of-speech detection": 300,
    "speech-to-text (final)": 250,
    "LLM time to first token": 400,
    "first sentence generated": 300,
    "text-to-speech first audio": 200,
    "network round trips": 150,
}
speech_to_speech = {
    "end-of-speech detection": 300,
    "model first audio out": 500,
    "network round trips": 150,
}
for name, parts in [("cascaded (STT -> LLM -> TTS)", cascaded), ("speech-to-speech model", speech_to_speech)]:
    total = sum(parts.values())
    print(f"{name:30s} {total:5d} ms {'within' if total <= 1000 else 'over'} a 1,000 ms target")
slowest = max(cascaded, key=cascaded.get)
print("biggest single cost in the cascade:", slowest)`, caption: 'Output: the cascaded pipeline totals 1,600 ms (over a 1,000 ms target), speech-to-speech 950 ms (within), and the biggest cascade cost is LLM time to first token. Timings are illustrative.' },
    details: [
      'Ending-of-turn detection is a trade-off: too eager cuts users off, too patient adds delay.',
      'Use a smaller, faster model for conversational turns and call larger models or tools in the background.',
      'Phone networks add their own latency and audio limits (8 kHz narrowband on many lines).',
    ],
    myths: [
      ['"Total generation speed is what matters for voice."', 'Time to first audio matters most; the rest can stream while the user listens.'],
      ['"Speech-to-speech is always better."', 'It is faster and keeps tone, but text in the middle is easier to log, check and control.'],
    ],
    recap: ['Budget every stage; aim for about one second.', 'Cascaded is controllable; speech-to-speech is faster.', 'Stream everything, detect turns, support barge-in.'],
    quiz: [
      Q('In the example cascade, which stage is the biggest single cost?', ['Network', 'LLM time to first token', 'TTS first audio', 'STT final'], 1, 'At 400 ms, waiting for the LLM\'s first token is the largest single contributor to the 1,600 ms total.'),
      Q('What is barge-in?', ['Starting a call', 'Stopping the bot\'s speech when the user interrupts', 'Encrypting audio', 'Switching languages'], 1, 'When the user talks over the assistant, it should stop playback immediately and listen, as people do.'),
    ],
    refs: ['webrtc', 'claude-streaming', 'whisper-paper'],
    status: 'evolving',
  },
  {
    id: 'p7-5-multimodal-embeddings', minutes: 10, level: 'Intermediate',
    summary: 'Multimodal embedding models map images and text (and sometimes audio) into one shared vector space, trained so matching pairs land close together. This enables text-to-image search, zero-shot classification and cross-modal retrieval.',
    keywords: ['multimodal embeddings', 'clip', 'contrastive learning', 'shared embedding space', 'image search', 'zero-shot classification', 'imagebind'],
    goals: ['Explain a shared embedding space', 'Compute a contrastive (CLIP-style) loss', 'Use similarity for cross-modal search', 'Know limits of multimodal embeddings'],
    what: 'A **multimodal embedding model** has an encoder per modality (for example an image encoder and a text encoder) that output vectors in the **same space**. **CLIP** (Radford et al., 2021) trained them with a **contrastive loss** on 400 million image-caption pairs: in each batch, every image should be most similar to its own caption and less similar to all others. Once trained, you can search images with text, classify images "zero-shot" by comparing them with label descriptions, and retrieve across modalities. ImageBind extends the idea to more modalities.',
    why: 'Product search by description, photo libraries, deduplication and multimodal RAG all rely on putting different media into one comparable space.',
    analogy: 'A shared library catalogue where a photo of a cat and the words "a cat on a sofa" are filed on the same shelf, so looking up either one finds the other.',
    steps: [
      S('Two encoders, one space', 'ARCHITECTURE', 'Images and captions are encoded into vectors of the same size and normalised, so cosine similarity compares them directly.', {
        ents: {
          i: card(-280, -80, 'image encoder', ['photo -> 8-dim vector'], { tone: 'amber' }),
          t: card(-280, 80, 'text encoder', ['caption -> 8-dim vector'], { tone: 'blue' }),
          s: card(200, 0, 'shared space', ['matching pairs close', 'others far apart'], { tone: 'green' }),
        },
        links: { is: ln('i', 's'), ts: ln('t', 's') },
      }, { hud: [['Dimensions', '8 (toy)']], events: [pk('is', 'image vec', { c: 'request' }), pk('ts', 'text vec', { c: 'request' })] }),
      S('Similarity matrix', 'MATRIX', 'For a batch of 4 pairs, the diagonal holds true pairs. Training pushes the diagonal up and everything else down.', {
        ents: {
          i: null, t: null, s: null,
          m: mx(0, 0, [[0.94, 0.57, -0.16, 0.05], [0.35, 0.74, -0.15, 0.56], [-0.02, -0.47, 0.88, -0.12], [0.5, 0.81, -0.47, 0.47]], { title: 'image x caption cosine similarity', rowLabels: ['img 0', 'img 1', 'img 2', 'img 3'], colLabels: ['cap 0', 'cap 1', 'cap 2', 'cap 3'], dp: 2, cell: 56, hl: { '0,0': 'g', '1,1': 'g', '2,2': 'g', '3,3': 'o', '3,1': 'r' } }),
        },
      }, { hud: [['Mistake', 'img 3 -> cap 1']] }),
      S('Contrastive loss', 'LOSS', 'Cross-entropy over each row and column treats the true pair as the correct class. Correct pairing: loss 1.006. Shuffled captions: 8.947.', {
        ents: {
          m: null,
          b: bars(0, 0, [{ l: 'true pairs', v: 1.006, vl: '1.006', c: 'g' }, { l: 'shuffled pairs', v: 8.947, vl: '8.947', c: 'r' }], { title: 'CLIP-style loss (temperature 0.07)', w: 400 }),
        },
      }, { hud: [['Training', 'lowers true-pair loss']] }),
      S('Use it', 'APPLY', 'Embed a catalogue once; embed each text query at search time; return the nearest images. Zero-shot classification compares an image with "a photo of a {label}" texts.', {
        ents: {
          b: null,
          q: card(-260, 0, 'query', ['"red running shoes"'], { tone: 'blue' }),
          d: db(...xy(20, 0), { label: 'image vectors', color: 'orange' }),
          r: card(280, 0, 'top results', ['shoe_118.jpg 0.82', 'shoe_042.jpg 0.79'], { tone: 'green' }),
        },
        links: { qd: ln('q', 'd', { label: 'nearest neighbours' }), dr: ln('d', 'r') },
      }, { hud: [['Index', 'vector database (Phase 8)']], events: [pk('qd', 'text vec', { c: 'request' }), pk('dr', 'matches', { c: 'message' })] }),
    ],
    examples: [
      'E-commerce search where shoppers describe a product in words and get matching photos.',
      'Zero-shot tagging of a photo library with a list of label descriptions.',
      'Finding near-duplicate images by comparing their embeddings.',
    ],
    code: { lang: 'python', title: 'a CLIP-style contrastive loss', src: `
import torch
import torch.nn.functional as F

torch.manual_seed(0)
# Toy batch: 4 images and their 4 captions, already encoded into a shared 8-dim space.
# Pair i (image i, caption i) is a true match; every other pairing is a mismatch.
img = F.normalize(torch.randn(4, 8), dim=-1)
txt = F.normalize(img + 0.3 * torch.randn(4, 8), dim=-1)    # captions close to their own image

def clip_loss(img, txt, temperature=0.07):
    logits = img @ txt.T / temperature                       # cosine similarities, scaled
    target = torch.arange(len(img))                          # the diagonal holds the true pairs
    return (F.cross_entropy(logits, target) + F.cross_entropy(logits.T, target)) / 2, logits

loss, logits = clip_loss(img, txt)
print((img @ txt.T).round(decimals=2))                       # similarity matrix
print("best caption for each image:", logits.argmax(dim=1).tolist())
print(f"contrastive loss {loss:.3f}")
shuffled, _ = clip_loss(img, txt[[1, 2, 3, 0]])              # break the pairing
print(f"loss with captions shuffled {shuffled:.3f}")`, caption: 'Output: the 4 x 4 similarity matrix, best caption per image [0, 1, 2, 1] (image 3 is confused with caption 1), contrastive loss 1.006, and 8.947 with captions shuffled. Toy random vectors stand in for real encoders.' },
    details: [
      'Image and text vectors from different models are not comparable; always use the matching pair of encoders.',
      'Multimodal embeddings capture overall semantics but can miss fine details like small text or exact counts.',
      'Phase 8 covers storing and searching embeddings in vector databases.',
    ],
    myths: [
      ['"Any text embedding can be compared with any image embedding."', 'Only encoders trained together into a shared space produce comparable vectors.'],
      ['"High similarity means the image exactly matches every word."', 'Similarity reflects overall meaning; details like colour or count may still differ.'],
    ],
    recap: ['Separate encoders, one shared vector space.', 'Contrastive training pulls true pairs together.', 'Enables cross-modal search and zero-shot classification.'],
    quiz: [
      Q('In CLIP-style training, what should be highest in each row of the similarity matrix?', ['The first column', 'The true matching pair (diagonal)', 'The average', 'The lowest value'], 1, 'The loss treats each image\'s own caption as the correct answer, so the diagonal entry should win.'),
      Q('How does zero-shot image classification work with multimodal embeddings?', ['Fine-tune on labels', 'Compare the image vector with text vectors of label descriptions', 'Use OCR', 'Count pixels'], 1, 'The label whose description embedding is most similar to the image embedding becomes the prediction.'),
    ],
    refs: ['clip-paper', 'imagebind-paper'],
  },
];
