// Phase 6, section 1: Natural Language Processing
import { Q, S, bars, blk, card, heat, label, ln, mx, pk, plot, pts, tbl, toks, vec, xy, line, doc } from '../../engine/kit.js';

export default [
  {
    id: 'p6-1-nlp-fundamentals', minutes: 11, level: 'Beginner',
    summary: 'Natural language processing turns human language into something computers can work with. Its core tasks are classifying, extracting, comparing and generating text, and its history runs from rules to statistics to neural networks and LLMs.',
    keywords: ['natural language processing', 'nlp', 'nlp tasks', 'bag of words', 'ambiguity', 'text classification', 'information extraction', 'language model', 'history of nlp'],
    goals: ['Name the main NLP task families', 'Explain why language is hard for computers', 'Represent text as a bag of words', 'Place LLMs in the history of NLP'],
    what: '**Natural language processing (NLP)** is the field of getting computers to analyse and produce human language. Common tasks are **classification** (intent, sentiment, spam), **extraction** (names, dates, amounts), **similarity and search**, **translation and summarisation**, and **generation**. Early systems used hand-written rules, then statistical models over word counts such as the **bag of words**, then neural networks, and today large language models handle many tasks with one model.',
    why: 'Almost every AI application in this course takes text in or puts text out. Knowing the classic task types helps you pick the right tool, whether that is a regex, a small classifier, an embedding search or an LLM prompt, and recognise when an older method is cheaper and good enough.',
    analogy: 'Teaching someone a foreign language: first they learn word lists and grammar rules, then they get a feel from reading lots of text, and eventually they can understand and write freely. NLP went through similar stages.',
    steps: [
      S('Task families', 'TASKS', 'Most NLP work fits a few task shapes. The same support ticket can be classified, mined for entities, matched to similar tickets, summarised, or answered.', {
        ents: {
          t: tbl(0, 0, ['task', 'input -> output', 'example'], [['classification', 'text -> label', 'ticket -> billing'], ['extraction', 'text -> spans', 'find order number, date'], ['similarity / search', 'text, text -> score', 'find related articles'], ['generation', 'text -> text', 'summarise, reply, translate']], { title: 'NLP task families' }),
        },
      }, { hud: [['Families', 4]] }),
      S('Why language is hard', 'AMBIGUITY', '"I saw the engineer with the laptop" has two readings. Words change meaning by context ("charge" a card, "charge" a phone), spelling varies, and meaning depends on world knowledge. Rules alone cannot cover it.', {
        ents: {
          t: null,
          a: card(-220, 0, 'one sentence', ['"I saw the engineer', ' with the laptop"'], { tone: 'paper' }),
          b: card(220, -60, 'reading 1', ['I used the laptop to see them'], { tone: 'blue' }),
          c: card(220, 60, 'reading 2', ['the engineer had the laptop'], { tone: 'amber' }),
        },
        links: { ab: ln('a', 'b'), ac: ln('a', 'c') },
      }, { hud: [['Problem', 'ambiguity']] }),
      S('Bag of words', 'COUNTS', 'The simplest representation counts words. Three tickets give a 10-word vocabulary; each ticket becomes a row of counts. Word order is lost: "dog bites man" and "man bites dog" look identical.', {
        ents: {
          a: null, b: null, c: null,
          m: mx(0, 0, [[0, 0, 0, 1, 1, 0, 1, 0, 0, 1], [1, 0, 1, 0, 0, 1, 0, 1, 1, 0], [0, 1, 0, 1, 0, 0, 1, 1, 0, 1]], { title: 'CountVectorizer on 3 tickets', rowLabels: ['invoice wrong', 'app crashes', 'wrong charge'], colLabels: ['app', 'charge', 'crash', 'invoice', 'is', 'login', 'my', 'on', 'the', 'wrong'], cell: 46 }),
        },
      }, { hud: [['Vocabulary', 10]] }),
      S('From rules to LLMs', 'HISTORY', 'NLP moved from rules (1950s onwards), to statistical models over counts (1990s and 2000s), to neural networks with word embeddings (2010s), to pretrained transformers and LLMs (from 2018). Older methods remain useful when they are cheaper and accurate enough.', {
        ents: {
          m: null,
          k: toks(0, 0, [{ t: 'rules', sub: 'hand-written' }, { t: 'statistics', sub: 'word counts', c: 'b' }, { t: 'neural', sub: 'embeddings, RNNs', c: 'p' }, { t: 'transformers', sub: 'BERT, GPT', c: 'o' }, { t: 'LLMs', sub: 'one model, many tasks', c: 'g' }], { title: 'eras of NLP' }),
        },
      }, { hud: [['Today', 'LLMs + classic tools']] }),
    ],
    examples: [
      'Routing support tickets by intent with a small classifier.',
      'Extracting invoice numbers and amounts from emails.',
      'Answering policy questions with an LLM grounded in company documents.',
    ],
    code: { lang: 'python', title: 'a bag-of-words representation', src: `
from sklearn.feature_extraction.text import CountVectorizer

docs = ["My invoice is wrong", "The app crashes on login", "Wrong charge on my invoice"]
vec = CountVectorizer()
X = vec.fit_transform(docs)                 # bag of words: one column per word

print(vec.get_feature_names_out().tolist())
print(X.toarray())`, caption: 'Output: the 10-word vocabulary, then one row of counts per ticket.' },
    details: [
      'Classic NLP pipelines often included tokenisation, part-of-speech tagging, parsing and named entity recognition as separate steps; LLMs can do many of these implicitly.',
      'For narrow, high-volume tasks, a small model or even a regex can be faster, cheaper and more predictable than an LLM.',
    ],
    myths: [
      ['"LLMs made all earlier NLP obsolete."', 'Classic methods are still used for speed, cost, privacy and as baselines, and their ideas live on inside LLM systems.'],
      ['"Computers understand text once they can count words."', 'Counts capture topic but not order, negation or context. "Not good" and "good" share a word.'],
    ],
    recap: ['NLP tasks: classify, extract, compare, generate.', 'Ambiguity and context make language hard.', 'Representations evolved from counts to embeddings to LLMs.'],
    quiz: [
      Q('Pulling order numbers and dates out of an email is which kind of task?', ['Classification', 'Extraction', 'Generation', 'Translation'], 1, 'The goal is to find and label spans in the text, which is information extraction.'),
      Q('What does a bag-of-words representation lose?', ['Word counts', 'Word order', 'The vocabulary', 'Rare words only'], 1, 'Each text becomes a vector of counts, so sentences with the same words in a different order look identical.'),
    ],
    refs: ['slp3', 'sklearn-feature-extraction', 'hf-llm-course'],
  },
  {
    id: 'p6-1-text-preprocessing', minutes: 10, level: 'Beginner',
    summary: 'Text preprocessing cleans raw text before it reaches a model: decoding HTML, normalising Unicode, collapsing whitespace and sometimes lowercasing. Modern LLM pipelines use light, careful cleaning that keeps meaning intact.',
    keywords: ['text preprocessing', 'text cleaning', 'unicode normalization', 'nfkc', 'lowercasing', 'stop words', 'stemming', 'lemmatization', 'html stripping'],
    goals: ['Clean HTML and whitespace from text', 'Normalise Unicode safely', 'Decide when to lowercase or remove stop words', 'Avoid preprocessing that destroys meaning'],
    what: '**Text preprocessing** prepares raw text for a model. Common steps: decode HTML entities and strip tags, apply **Unicode normalisation** (such as NFKC, which maps full-width letters and other compatibility characters to standard forms), and collapse whitespace. Classic pipelines also **lowercased**, removed **stop words** (the, is, of) and reduced words to stems or **lemmas**. Pretrained transformers use their own tokenizer and usually want text close to its natural form.',
    why: 'Garbage in, garbage out: scraped pages, emails and PDFs carry markup, odd characters and spacing that waste tokens and confuse models. But over-cleaning removes information: lowercasing "US" and "us" or dropping "not" changes meaning. Getting this balance right affects every downstream step, including RAG chunking and evaluation.',
    analogy: 'Washing vegetables before cooking: remove the dirt, but do not peel away the parts that carry the flavour.',
    steps: [
      S('Raw text is messy', 'RAW', 'A scraped support message contains HTML tags, an HTML entity for a non-breaking space, full-width letters, newlines and repeated spaces.', {
        ents: {
          c: card(0, 0, 'raw input', ['<p>Refund&nbsp;for order&nbsp;#A12 : ＡＢＣ</p>', '', '  please!!'], { tone: 'red' }),
        },
      }, { hud: [['Problems', 'tags, entities, width, spaces']] }),
      S('Clean step by step', 'CLEAN', 'Unescape entities, replace tags with spaces, apply NFKC normalisation (full-width ＡＢＣ becomes ABC), then collapse runs of whitespace. Result: "Refund for order #A12 : ABC please!!".', {
        ents: {
          c: null,
          k: toks(0, -60, [{ t: 'html.unescape' }, { t: 'strip tags' }, { t: 'NFKC', c: 'b' }, { t: 'collapse spaces' }], { title: 'pipeline' }),
          o: card(0, 80, 'clean output', [{ t: 'Refund for order #A12 : ABC please!!', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Meaning', 'kept', 'good']] }),
      S('Classic steps, used with care', 'CLASSIC', 'Lowercasing, stop-word removal and stemming shrink vocabularies for count-based models. For transformers and LLMs they usually hurt: the model has learned from natural text, and words like "not" matter.', {
        ents: {
          k: null, o: null,
          t: tbl(0, 0, ['step', 'count-based models', 'transformers / LLMs'], [['lowercase', 'often helps', 'usually skip'], ['remove stop words', 'sometimes helps', 'skip: "not" matters'], ['stem / lemmatise', 'sometimes helps', 'skip'], ['strip HTML, normalise spaces', 'yes', 'yes']], { title: 'which steps when' }),
        },
      }, { hud: [['Rule', 'clean, do not distort']] }),
      S('Keep the original', 'KEEP', 'Store raw text alongside the cleaned version. You may need the original for citations, audits or a better cleaning rule later, and cleaning bugs are easier to find when you can compare.', {
        ents: {
          t: null,
          r: doc(...xy(-260, 0), { label: 'raw text (kept)' }),
          f: blk(...xy(0, 0), { label: 'clean()', color: 'blue' }),
          c: doc(...xy(260, 0), { label: 'clean text (used)' }),
        },
        links: { a: ln('r', 'f'), b: ln('f', 'c') },
      }, { hud: [['Version', 'the cleaning rules']], events: [pk('a', 'text'), pk('b', 'clean')] }),
    ],
    examples: [
      'Stripping email signatures and quoted reply chains before classifying support emails.',
      'NFKC-normalising user input so that look-alike characters do not slip past a keyword filter.',
      'Keeping case and punctuation for an LLM summariser, while lowercasing for a keyword search index.',
    ],
    code: { lang: 'python', title: 'a careful cleaning function', src: `
import html
import re
import unicodedata

def clean(text: str) -> str:
    text = html.unescape(text)                          # &amp; -> &
    text = re.sub(r"<[^>]+>", " ", text)                # drop HTML tags
    text = unicodedata.normalize("NFKC", text)          # unify look-alike characters
    text = re.sub(r"\\s+", " ", text).strip()            # collapse whitespace
    return text

raw = "<p>Refund&nbsp;for order&nbsp;#A12 : ＡＢＣ</p>\\n\\n  please!!"
print(repr(clean(raw)))
print(repr(clean(raw).lower()))                         # only if case carries no meaning for your task`, caption: 'Output: \'Refund for order #A12 : ABC please!!\', then the lowercased version.' },
    details: [
      'NFKC can change meaning in rare cases (for example some symbols and superscripts), so test it on your data; NFC is the more conservative option.',
      'Language detection, deduplication and PII redaction are common extra steps in data pipelines (see Phase 3).',
      'For PDFs and scanned documents, extraction quality matters more than cleaning; Phase 8 covers document processing.',
    ],
    myths: [
      ['"Always lowercase and remove stop words."', 'That advice comes from count-based models. For LLMs it removes useful signal.'],
      ['"Preprocessing is a one-off step."', 'Cleaning rules are code: version them, test them, and apply the same rules at training and serving time.'],
    ],
    recap: ['Strip markup, normalise Unicode, collapse whitespace.', 'Use classic steps (lowercase, stop words, stems) only where they help.', 'Keep raw text and version the cleaning rules.'],
    quiz: [
      Q('Why is removing stop words risky for a sentiment model?', ['It is slow', 'Words such as "not" are often stop words and flip the meaning', 'It adds tokens', 'Stop words are always nouns'], 1, 'Dropping "not" turns "not good" into "good", reversing the sentiment.'),
      Q('What does NFKC normalisation do to full-width letters such as ＡＢＣ?', ['Deletes them', 'Converts them to standard ABC', 'Lowercases them', 'Translates them'], 1, 'NFKC maps compatibility characters like full-width letters to their standard forms.'),
    ],
    refs: ['py-unicodedata', 'slp3', 'hf-llm-course'],
  },
  {
    id: 'p6-1-tokenization', minutes: 12, level: 'Beginner',
    summary: 'Tokenization splits text into tokens, the units a language model reads and writes, and maps each to an integer id. Tokens decide cost, context limits and some surprising model behaviours.',
    keywords: ['tokenization', 'tokenizer', 'token', 'token id', 'vocabulary', 'bpe', 'special tokens', 'encode', 'decode', 'token count'],
    goals: ['Explain what a token and token id are', 'Encode and decode text with a tokenizer', 'Estimate token counts and their cost impact', 'Recognise tokenization side effects'],
    what: 'A **tokenizer** converts text into a sequence of **tokens** and each token into an integer **id** from a fixed **vocabulary**. Most LLMs use **subword** tokenizers such as byte-pair encoding (BPE): common words are single tokens, rarer words split into pieces. **Special tokens** mark things like the start of text or the boundary between chat messages. **Decoding** maps ids back to text.',
    why: 'LLM APIs bill per token, context windows are measured in tokens, and speed depends on tokens generated. Tokenization also explains odd behaviour: models can struggle to count letters in a word they see as two tokens, and some languages need more tokens for the same meaning, costing more.',
    analogy: 'Writing with a stamp set: common words have their own stamp, rare words are built from smaller stamps for syllables or letters. The tokenizer decides which stamps to use; the model only ever sees stamp numbers.',
    steps: [
      S('Text to tokens to ids', 'ENCODE', 'A small BPE tokenizer trained on refund-related tickets splits "refunded order" into four tokens: refun, de, d, order. Each has an id the model uses, here 28, 22, 4 and 27.', {
        ents: {
          a: card(-330, 0, 'text', ['"refunded order"'], { tone: 'paper' }),
          k: toks(20, 0, [{ t: 'refun', sub: '28' }, { t: 'de', sub: '22' }, { t: 'd', sub: '4' }, { t: 'order', sub: '27', c: 'g' }], { title: 'tokens and ids' }),
        },
        links: { a: ln('a', 'k', { label: 'encode' }) },
      }, { hud: [['Tokens', 4]], events: [pk('a', 'text')] }),
      S('Splits are statistical', 'BPE', 'The split refun + de + d is not grammatical; it reflects which character pairs were frequent in the tiny training corpus. Real tokenizers trained on huge corpora give more natural splits, but the principle is the same.', {
        ents: {
          a: null,
          k: toks(0, -50, [{ t: 're' }, { t: 'order', c: 'g' }, { t: 'in' }, { t: 'g' }], { title: '"reordering" -> 4 tokens' }),
          c: card(0, 80, 'why', ['"order" was frequent -> one token', '"ing" never seen together -> pieces'], { tone: 'paper' }),
        },
      }, { hud: [['Vocabulary', 40]] }),
      S('Tokens set cost and limits', 'COST', 'Everything is counted in tokens: input and output prices, context windows and generation speed. For English text, common LLM tokenizers average very roughly 3 to 4 characters per token; code, numbers and many other languages often use more tokens per word.', {
        ents: {
          k: null, c: null,
          t: tbl(0, 0, ['what', 'measured in'], [['API price', 'tokens in + tokens out'], ['context window', 'tokens'], ['output speed', 'tokens per second'], ['rate limits', 'often tokens per minute']], { title: 'tokens everywhere' }),
        },
      }, { hud: [['Count with', 'the model\'s own tokenizer']] }),
      S('Vocabularies differ', 'VOCAB', 'Each model family has its own tokenizer. GPT-2 used 50,257 tokens, BERT-base (uncased) 30,522, and newer LLM tokenizers often have 100,000 or more. The same sentence gives different token counts and ids in each, so never mix tokenizers and models.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'BERT-base uncased', v: 30522, vl: '30,522' }, { l: 'GPT-2', v: 50257, vl: '50,257', c: 'o' }, { l: 'many recent LLMs', v: 128000, vl: '100k+', c: 'g' }], { title: 'vocabulary size', max: 130000 }),
        },
      }, { hud: [['Rule', 'tokenizer matches model']] }),
      S('Side effects', 'QUIRKS', 'Because models see tokens, not letters, tasks like counting the r\'s in "strawberry" or reversing a word can trip them up. Leading spaces are often part of a token, and numbers may split into odd chunks, which affects arithmetic.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: 'str' }, { t: 'aw' }, { t: 'berry' }], { title: 'a model may see a word as pieces like these (illustrative)' }),
        },
      }, { hud: [['Letters', 'not directly visible']] }),
    ],
    examples: [
      'Estimating the monthly cost of summarising 50,000 support emails by counting tokens on a sample.',
      'Trimming retrieved documents to fit within a model\'s context window, measured in tokens.',
      'Discovering that a non-English user base costs more per message because of higher token counts.',
    ],
    code: { lang: 'python', title: 'train and use a tiny BPE tokenizer', src: `
from tokenizers import Tokenizer, models, pre_tokenizers, trainers

corpus = ["refund my order", "refunds are processed in 5 days", "order refunded",
          "the refund was rejected", "reorder the same items", "ordering is easy"] * 20

tok = Tokenizer(models.BPE(unk_token="[UNK]"))
tok.pre_tokenizer = pre_tokenizers.Whitespace()
trainer = trainers.BpeTrainer(vocab_size=40, special_tokens=["[UNK]"])
tok.train_from_iterator(corpus, trainer)

for text in ["refunded order", "reordering"]:
    enc = tok.encode(text)
    print(enc.tokens, enc.ids)
print(tok.get_vocab_size())`, caption: 'Output: [\'refun\', \'de\', \'d\', \'order\'] [28, 22, 4, 27], then [\'re\', \'order\', \'in\', \'g\'] [21, 27, 33, 7], then 40 (vocabulary size). The trainer\'s progress bars are not shown.' },
    details: [
      'Provider SDKs and libraries such as tiktoken or Hugging Face tokenizers give exact counts for specific models; use them rather than word counts for budgeting.',
      'Chat models wrap messages in special tokens defined by a chat template; sending raw text without the template can degrade results for open models.',
      'Byte-level BPE starts from raw bytes, so any string can be encoded without unknown tokens.',
    ],
    myths: [
      ['"One token equals one word."', 'Common words may be one token, but many words are several, and punctuation and spaces count too.'],
      ['"All models count tokens the same way."', 'Tokenizers differ by model family; the same text has different token counts.'],
    ],
    recap: ['Tokenizers turn text into token ids from a fixed vocabulary.', 'Cost, limits and speed are all measured in tokens.', 'Use the model\'s own tokenizer; tokens explain some odd behaviours.'],
    quiz: [
      Q('What does an LLM actually receive as input?', ['Raw characters', 'A sequence of integer token ids', 'Whole sentences as strings', 'Word embeddings typed by the user'], 1, 'The tokenizer turns text into integer ids, which the model maps to embedding vectors.'),
      Q('Why can the same prompt cost different amounts on two models?', ['Prices are random', 'Their tokenizers split the text into different numbers of tokens, and prices differ', 'Only output tokens are billed', 'One model ignores spaces'], 1, 'Token counts depend on each model\'s tokenizer, and billing is per token.'),
    ],
    refs: ['hf-tokenizers', 'bpe-paper', 'tiktoken', 'hf-llm-course'],
    status: 'evolving',
  },
  {
    id: 'p6-1-word-and-subword-tokenization', minutes: 11, level: 'Intermediate',
    summary: 'Word-level tokenizers fail on unseen words, character-level ones make sequences very long. Subword methods such as BPE, WordPiece and Unigram sit in between, covering any word with a manageable vocabulary.',
    keywords: ['word tokenization', 'subword tokenization', 'character tokenization', 'bpe', 'byte pair encoding', 'wordpiece', 'unigram', 'sentencepiece', 'out of vocabulary', 'unk token'],
    goals: ['Compare word, character and subword tokenization', 'Explain how BPE builds its vocabulary', 'Name WordPiece, Unigram and SentencePiece', 'Choose a vocabulary size trade-off'],
    what: '**Word-level** tokenization gives each word an id; any word not in the vocabulary becomes an unknown token ([UNK]). **Character-level** tokenization never has unknowns but produces long sequences. **Subword** tokenization splits text into frequent pieces. **BPE** starts from characters (or bytes) and repeatedly merges the most frequent adjacent pair. **WordPiece** (used by BERT) merges by likelihood, and **Unigram** (often via the **SentencePiece** library) prunes a large candidate vocabulary.',
    why: 'The choice explains why models handle new product names, typos and multiple languages the way they do. It also matters when you train or extend a tokenizer for a specialised domain, such as code or medical text.',
    analogy: 'Spelling an unfamiliar name over the phone: a word list fails, spelling letter by letter is slow, and breaking it into familiar syllables is the practical middle ground.',
    steps: [
      S('Word-level loses new words', 'WORD', 'A word vocabulary built from "refund my order please the refund was late order again" has never seen "refunding" or "reorder". Both become [UNK], and their meaning is gone.', {
        ents: {
          k: toks(0, 0, [{ t: '[UNK]', c: 'r', sub: 'refunding' }, { t: 'my', c: 'g' }, { t: '[UNK]', c: 'r', sub: 'reorder' }], { title: 'word-level: "refunding my reorder"' }),
        },
      }, { hud: [['Unknown', '2 of 3', 'bad']] }),
      S('Characters never fail, but are long', 'CHARS', 'Splitting into characters handles any word, but "refunding" becomes 9 tokens. Long sequences make models slower and push meaning further apart.', {
        ents: {
          k: toks(0, 0, 'refunding'.split('').map(c => ({ t: c })), { title: 'character-level: 9 tokens for one word' }),
        },
      }, { hud: [['Tokens', 9, 'warn']] }),
      S('BPE merges frequent pairs', 'BPE', 'BPE starts with characters and repeatedly merges the most frequent adjacent pair into a new token: for example r + e -> re, then re + f -> ref, and so on, until the vocabulary reaches its target size. Frequent words end up as single tokens.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['merge', 'new token', 'why'], [['1', 're', 'most frequent pair (illustrative)'], ['2', 'ref', 'next most frequent'], ['3', 'refun', '...'], ['...', 'order', 'frequent whole word']], { title: 'BPE training builds merges' }),
        },
      }, { hud: [['Stops at', 'target vocabulary size']] }),
      S('The family of subword methods', 'METHODS', 'Different models use different algorithms and libraries, but all aim for a compact vocabulary that can spell anything.', {
        ents: {
          t: tbl(0, 0, ['method', 'idea', 'used by (examples)'], [['BPE / byte-level BPE', 'merge frequent pairs', 'GPT family, many open LLMs'], ['WordPiece', 'merge by likelihood gain', 'BERT'], ['Unigram (SentencePiece)', 'prune a large vocabulary', 'T5 and others']], { title: 'subword tokenizers' }),
        },
      }, { hud: [['Library', 'SentencePiece, tokenizers']] }),
      S('Vocabulary size trade-off', 'SIZE', 'A larger vocabulary makes sequences shorter but enlarges the embedding table and output layer, and rare tokens get less training. A smaller one does the opposite. Multilingual and code-heavy models often use larger vocabularies.', {
        ents: {
          t: null,
          a: card(-220, 0, 'small vocabulary', ['longer sequences', 'small embedding table', 'tokens well trained'], { tone: 'blue' }),
          b: card(220, 0, 'large vocabulary', ['shorter sequences', 'large embedding table', 'better coverage of languages and code'], { tone: 'green' }),
        },
      }, { hud: [['Balance', 'length vs table size']] }),
    ],
    examples: [
      'A new product name such as "QuantaSync" split into a few subword tokens that the model can still process.',
      'Training a domain tokenizer for chemistry text so common molecule names are fewer tokens.',
      'Comparing token counts of the same FAQ in English and another language to estimate cost differences.',
    ],
    code: { lang: 'python', title: 'word-level unknowns versus characters', src: `
from collections import Counter

train = "refund my order please the refund was late order again".split()
vocab = {w for w, _ in Counter(train).items()}

test = "refunding my reorder".split()
print([w if w in vocab else "[UNK]" for w in test])       # word-level: unknown words are lost

def char_split(word):                                     # character-level never fails, but sequences get long
    return list(word)
print(len(char_split("refunding")), char_split("refunding")[:4])`, caption: 'Output: [\'[UNK]\', \'my\', \'[UNK]\'], then 9 [\'r\', \'e\', \'f\', \'u\'].' },
    details: [
      'Sennrich, Haddow and Birch (2015) popularised BPE for neural machine translation to handle rare words.',
      'Byte-level BPE works on UTF-8 bytes, so emoji and any script can be encoded, sometimes as several tokens per character.',
      'Changing a model\'s tokenizer after pretraining is hard because the embedding table is tied to the vocabulary.',
    ],
    myths: [
      ['"Subword tokens are linguistic morphemes."', 'They are frequency-based pieces. Sometimes they match prefixes or suffixes, often they do not.'],
      ['"A bigger vocabulary is always better."', 'It shortens sequences but costs parameters and spreads training data over more rare tokens.'],
    ],
    recap: ['Word-level fails on new words; character-level is too long.', 'Subword methods (BPE, WordPiece, Unigram) balance both.', 'Vocabulary size trades sequence length against table size.'],
    quiz: [
      Q('What does BPE training repeatedly do?', ['Removes rare words', 'Merges the most frequent adjacent pair of tokens into a new token', 'Sorts words alphabetically', 'Translates words'], 1, 'BPE builds its vocabulary bottom-up by merging the most frequent adjacent pair until it reaches the target size.'),
      Q('Why do subword tokenizers rarely produce unknown tokens?', ['They have infinite vocabularies', 'Any word can be spelled from smaller pieces, down to characters or bytes', 'They ignore new words', 'They use a dictionary lookup'], 1, 'Because the vocabulary includes small pieces, unseen words can always be broken into known units.'),
    ],
    refs: ['bpe-paper', 'sentencepiece', 'hf-tokenizers', 'hf-llm-course'],
  },
  {
    id: 'p6-1-text-embeddings', minutes: 12, level: 'Beginner',
    summary: 'A text embedding is a vector of numbers that represents the meaning of a word, sentence or document. Texts with similar meanings get vectors that point in similar directions, which powers semantic search, clustering and RAG.',
    keywords: ['text embeddings', 'embedding vector', 'sentence embeddings', 'word2vec', 'embedding model', 'dimensions', 'semantic space', 'lsa', 'sentence transformers'],
    goals: ['Explain what an embedding represents', 'Contrast sparse counts with dense embeddings', 'Describe how embedding models are trained', 'Know typical embedding sizes and uses'],
    what: 'A **text embedding** maps text to a dense vector, typically a few hundred to a few thousand numbers. Early **word embeddings** (word2vec, GloVe) gave one vector per word. Modern **sentence embedding** models, usually transformer encoders trained with contrastive objectives, give one vector per passage so that texts with similar meaning are close together. Unlike sparse bag-of-words vectors, dense embeddings can match paraphrases that share no words.',
    why: 'Embeddings are the backbone of semantic search, recommendation, clustering, deduplication and retrieval-augmented generation. Phase 8 builds RAG on them, so understanding what they capture and miss is essential.',
    analogy: 'Placing every sentence on a huge map where nearby points mean similar things. "Refund my payment" and "money back please" end up in the same neighbourhood even though they share no words.',
    steps: [
      S('Text becomes a point in space', 'IDEA', 'An embedding model reads a text and outputs a fixed-length vector. Here, six tickets are reduced to just two dimensions so we can draw them: the refund tickets point one way, the login crash tickets another.', {
        ents: {
          p: plot(0, 0, { w: 360, h: 320, xr: [-0.3, 1.2], yr: [-0.3, 1.2], title: 'six tickets in 2-D (LSA embedding)', items: { a: vec([1, 0], { c: 'o', l: 'refund / payment (3)' }), b: vec([-0.04, 1], { c: 'b', l: 'login / crash (3)' }) } }),
        },
      }, { hud: [['Dimensions', '2 (for drawing)']] }),
      S('Sparse counts versus dense vectors', 'SPARSE VS DENSE', 'A bag-of-words vector has one slot per vocabulary word and is mostly zeros. A dense embedding has a few hundred numbers, all used, learned so that meaning, not spelling, decides closeness.', {
        ents: {
          p: null,
          a: heat(-220, 0, [[0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0]], { title: 'sparse: counts (mostly 0)', c: 's', cell: 18 }),
          b: heat(220, 0, [[0.6, 0.2, 0.9, 0.4, 0.7, 0.3, 0.5, 0.8, 0.1, 0.6, 0.4, 0.7], [0.5, 0.3, 0.8, 0.5, 0.6, 0.3, 0.5, 0.7, 0.2, 0.6, 0.5, 0.6]], { title: 'dense: embeddings (all used)', c: 'b', cell: 18 }),
        },
      }, { hud: [['Dense', 'paraphrases match']] }),
      S('How embedding models learn', 'TRAINING', 'Modern sentence embedding models are trained contrastively: pairs that should match (a question and its answer, two paraphrases) are pulled together, and unrelated pairs are pushed apart, over millions of examples.', {
        ents: {
          a: null, b: null,
          q: card(-240, -60, 'anchor', ['"how do I get my money back?"'], { tone: 'paper' }),
          pz: card(240, -60, 'positive (pull closer)', ['"refund policy and steps"'], { tone: 'green' }),
          n: card(240, 80, 'negative (push apart)', ['"how to reset 2FA"'], { tone: 'red' }),
        },
        links: { a: ln('q', 'pz', { label: 'close' }), b: ln('q', 'n', { label: 'far', style: 'dashed' }) },
      }, { hud: [['Objective', 'contrastive']] }),
      S('Typical sizes and uses', 'USES', 'Common sentence embedding models output 384, 768 or 1,024 dimensions, and some API models output more. Vectors are often normalised to length 1 so that a dot product equals cosine similarity.', {
        ents: {
          q: null, pz: null, n: null,
          t: tbl(0, 0, ['use', 'how embeddings help'], [['semantic search / RAG', 'find passages close to the query'], ['clustering', 'group similar feedback'], ['deduplication', 'flag near-identical texts'], ['classification', 'features for a small classifier']], { title: 'what embeddings power' }),
        },
      }, { hud: [['Typical dims', '384 to 3,072']] }),
    ],
    examples: [
      'Embedding every help-centre article once and every user question at query time to find the best matches.',
      'Clustering 20,000 survey comments by embedding them and running k-means.',
      'Training a logistic regression on embeddings to classify ticket intent with only a few hundred labels.',
    ],
    code: { lang: 'python', title: 'a tiny embedding with TF-IDF and SVD', src: `
import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer

docs = ["refund my payment", "money back for my payment", "refund money please",
        "app crashes at login", "login screen freezes", "crash when I log in"]
tfidf = TfidfVectorizer().fit_transform(docs)
emb = TruncatedSVD(n_components=2, random_state=0).fit_transform(tfidf)   # 2-D dense vectors
emb = emb / np.linalg.norm(emb, axis=1, keepdims=True)
print(emb.round(2))
print(round(float(emb[0] @ emb[2]), 2), round(float(emb[0] @ emb[3]), 2))`, caption: 'Output: six normalised 2-D vectors (the refund tickets near [1, 0], the login tickets near [0, 1]), then 1.0 0.0. Real embedding models are neural and far richer; this classic method (LSA) shows the same idea on a laptop without downloads.' },
    details: [
      'Neural embedding models are usually loaded with libraries such as Sentence Transformers or called through provider APIs; check each model\'s maximum input length.',
      'Always embed queries and documents with the same model; vectors from different models are not comparable.',
      'Benchmarks such as MTEB compare embedding models across tasks, but test on your own data before choosing.',
    ],
    myths: [
      ['"Each dimension of an embedding means something specific."', 'Individual dimensions are rarely interpretable; meaning lives in directions and distances across many dimensions.'],
      ['"Embeddings understand everything about a text."', 'They compress a text into one vector and can miss negation, numbers and fine details. Rerankers and LLMs help downstream.'],
    ],
    recap: ['Embeddings are dense vectors that encode meaning.', 'Similar texts get nearby vectors, even without shared words.', 'They power search, clustering, deduplication and RAG.'],
    quiz: [
      Q('Why can embeddings match "refund my payment" with "money back please"?', ['They share many words', 'The model places texts with similar meaning close together, regardless of wording', 'They are the same length', 'Embeddings ignore meaning'], 1, 'Embedding models are trained so that semantically similar texts have nearby vectors.'),
      Q('What must be true of the query and document embeddings in a search system?', ['They come from different models for variety', 'They come from the same embedding model', 'They are sparse', 'They have different dimensions'], 1, 'Only vectors produced by the same model live in the same space and can be compared meaningfully.'),
    ],
    refs: ['sbert-docs', 'word2vec-paper', 'sbert-paper', 'mteb'],
    status: 'evolving',
  },
  {
    id: 'p6-1-semantic-similarity', minutes: 11, level: 'Beginner',
    summary: 'Semantic similarity scores how close two texts are in meaning, usually as the cosine similarity of their embeddings. It beats word overlap on paraphrases but needs thresholds tuned on real examples.',
    keywords: ['semantic similarity', 'cosine similarity', 'dot product', 'paraphrase', 'lexical similarity', 'threshold', 'cross-encoder', 'bi-encoder'],
    goals: ['Compute cosine similarity', 'Contrast lexical and semantic similarity', 'Choose a similarity threshold with data', 'Compare bi-encoders and cross-encoders'],
    what: '**Semantic similarity** measures how alike two texts are in meaning. The usual method embeds both texts and computes **cosine similarity**: the cosine of the angle between the vectors, from -1 (opposite) through 0 (unrelated) to 1 (same direction). **Lexical** similarity, based on shared words, fails on paraphrases. A **bi-encoder** embeds each text separately (fast, scalable); a **cross-encoder** reads both texts together and scores the pair (slower, more accurate).',
    why: 'Similarity scores drive semantic search, duplicate detection, FAQ matching, clustering and RAG retrieval. Choosing the measure, the model and the threshold decides whether users get the right answer or a near miss.',
    analogy: 'Two arrows on a compass: cosine similarity asks whether they point the same way, regardless of how long they are.',
    steps: [
      S('Cosine similarity', 'COSINE', 'cos(a, b) = (a · b) / (|a| |b|). Vectors [1, 2, 0] and [2, 4, 0] point the same way: 1.0. Perpendicular vectors give 0.0, opposite vectors -1.0.', {
        ents: {
          p: plot(0, 0, { w: 360, h: 320, xr: [-1.3, 1.3], yr: [-1.3, 1.3], title: 'three pairs of directions', items: { a: vec([1, 0], { c: 'b', l: 'a' }), b: vec([0.95, 0.3], { c: 'g', l: 'similar: ~0.95' }), c: vec([0, 1], { c: 'o', l: 'unrelated: 0' }), d: vec([-1, 0], { c: 'r', l: 'opposite: -1' }) } }),
        },
      }, { hud: [['Range', '-1 to 1']] }),
      S('Word overlap misses paraphrases', 'LEXICAL', '"reset my password" and "forgot login credentials" share no words, so their TF-IDF cosine similarity is exactly 0, even though they mean nearly the same thing. A semantic embedding model would place them close together.', {
        ents: {
          p: null,
          a: card(-220, 0, 'TF-IDF (lexical)', ['shared words: none', { t: 'cosine = 0.0', c: 'r', b: 1 }], { tone: 'red' }),
          b: card(220, 0, 'embedding model (semantic)', ['same intent: account access', { t: 'expect a high score', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Lexical', 0, 'bad']] }),
      S('Thresholds need data', 'THRESHOLD', 'What counts as "similar enough" depends on the model and task: scores from one model are not comparable with another. Label a few hundred pairs as match or no match and choose the threshold that gives the precision and recall you need.', {
        ents: {
          a: null, b: null,
          p: plot(0, 0, { w: 520, h: 240, xr: [0, 1], yr: [0, 1], title: 'score distributions on labelled pairs (illustrative)', items: { n: { k: 'curve', d: Array.from({ length: 41 }, (_, i) => { const x = i / 40; return [x, Math.round(Math.exp(-((x - 0.35) ** 2) / 0.012) * 1000) / 1000]; }), c: 'r' }, m: { k: 'curve', d: Array.from({ length: 41 }, (_, i) => { const x = i / 40; return [x, Math.round(Math.exp(-((x - 0.72) ** 2) / 0.01) * 1000) / 1000]; }), c: 'g' }, t: { k: 'vline', v: 0.55, c: 'b', dash: '4 4' }, l1: label([0.2, 0.9], 'non-matches', { c: 'r' }), l2: label([0.85, 0.9], 'matches', { c: 'g' }), l3: label([0.57, 0.5], 'threshold', { c: 'b', anchor: 'start' }) } }),
        },
      }, { hud: [['Tune', 'on labelled pairs']] }),
      S('Bi-encoder versus cross-encoder', 'ENCODERS', 'A bi-encoder embeds documents once and compares vectors quickly, so it scales to millions. A cross-encoder reads query and document together and is more accurate, but must run once per pair. Systems often retrieve with a bi-encoder and rerank the top results with a cross-encoder.', {
        ents: {
          p: null,
          t: tbl(0, 0, ['', 'bi-encoder', 'cross-encoder'], [['input', 'each text alone', 'both texts together'], ['precompute documents', 'yes', 'no'], ['speed at scale', 'fast', 'slow'], ['accuracy', 'good', 'better'], ['typical role', 'retrieve top 100', 'rerank top 100']], { title: 'two ways to score similarity' }),
        },
      }, { hud: [['Common pattern', 'retrieve, then rerank']] }),
    ],
    examples: [
      'Matching a new support question to existing FAQ entries and showing the answer if similarity is above a tuned threshold.',
      'Flagging near-duplicate bug reports before they reach the engineering queue.',
      'Reranking the top 50 retrieved passages with a cross-encoder before sending 5 to an LLM.',
    ],
    code: { lang: 'python', title: 'cosine similarity and the paraphrase problem', src: `
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def cosine(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

print(round(cosine(np.array([1.0, 2.0, 0.0]), np.array([2.0, 4.0, 0.0])), 3))   # same direction
print(round(cosine(np.array([1.0, 0.0]), np.array([0.0, 1.0])), 3))             # unrelated
print(round(cosine(np.array([1.0, 1.0]), np.array([-1.0, -1.0])), 3))           # opposite

# word overlap misses paraphrases: no shared words, so TF-IDF similarity is 0
pair = ["reset my password", "forgot login credentials"]
X = TfidfVectorizer().fit_transform(pair)
print(round(float(cosine_similarity(X[0], X[1])[0, 0]), 3))`, caption: 'Output: 1.0, 0.0, -1.0, then 0.0 for the TF-IDF similarity of the two paraphrases.' },
    details: [
      'For vectors normalised to length 1, cosine similarity equals the dot product, which vector databases compute very fast.',
      'Some embedding models expect prefixes such as "query:" and "passage:"; follow the model card.',
      'Similarity is not the same as relevance or correctness: a passage can be on-topic yet not answer the question.',
    ],
    myths: [
      ['"A cosine score of 0.8 always means a match."', 'Score ranges differ between models; thresholds must be calibrated per model and task.'],
      ['"Semantic similarity handles negation."', 'Embeddings often place "refund approved" and "refund not approved" close together. Check such cases explicitly.'],
    ],
    recap: ['Cosine similarity compares vector directions.', 'Semantic embeddings catch paraphrases that word overlap misses.', 'Tune thresholds on labelled pairs; rerank with cross-encoders when accuracy matters.'],
    quiz: [
      Q('Cosine similarity of [1, 0] and [0, 1]?', ['1', '0', '-1', '0.5'], 1, 'The vectors are perpendicular, so the cosine of the 90-degree angle between them is 0.'),
      Q('Why combine a bi-encoder with a cross-encoder?', ['They use the same model', 'The bi-encoder quickly narrows millions of candidates; the cross-encoder accurately reorders the few that remain', 'Cross-encoders are faster', 'Bi-encoders cannot be precomputed'], 1, 'This two-stage design gets the scale of bi-encoders and the accuracy of cross-encoders.'),
    ],
    refs: ['sbert-docs', 'sklearn-cosine', 'sbert-paper'],
  },
  {
    id: 'p6-1-text-classification', minutes: 12, level: 'Beginner',
    summary: 'Text classification assigns labels to text, such as intent, topic or sentiment. Options range from TF-IDF with logistic regression, to classifiers on embeddings, to fine-tuned transformers and prompted LLMs.',
    keywords: ['text classification', 'intent classification', 'sentiment analysis', 'tf-idf', 'logistic regression', 'zero-shot classification', 'multi-label', 'fine-tuned classifier'],
    goals: ['Build a TF-IDF classifier baseline', 'Compare classical, embedding, fine-tuned and LLM approaches', 'Handle multi-class and multi-label setups', 'Evaluate a text classifier honestly'],
    what: '**Text classification** maps a text to one label (**multi-class**) or several labels (**multi-label**). Common approaches: **TF-IDF features with a linear model**, a **classifier on embeddings**, a **fine-tuned transformer** such as a BERT-style encoder, or a **prompted LLM** that picks a label (zero-shot or few-shot). They trade accuracy, cost, latency and data needs.',
    why: 'Routing tickets, detecting abuse, tagging feedback and guarding LLM inputs are classification problems, often at high volume. Choosing the cheapest approach that meets the quality bar can cut costs by orders of magnitude.',
    analogy: 'Sorting post into pigeonholes: a quick clerk with a list of keywords, a clerk who reads for meaning, a specialist trained on years of your post, or a generalist expert who has read everything but charges by the letter.',
    steps: [
      S('A classical baseline', 'TF-IDF', 'TF-IDF turns each ticket into weighted word and word-pair counts, and logistic regression learns a weight per feature. On only 16 unique tickets, 4-fold cross-validation accuracy is 0.75, and it correctly routes "the app shows an error" to technical.', {
        ents: {
          d: blk(...xy(-300, 0), { label: 'TF-IDF (1-2 grams)', color: 'blue' }),
          m: blk(...xy(0, 0), { label: 'LogisticRegression', color: 'green' }),
          o: toks(280, 0, [{ t: 'technical', c: 'b' }, { t: 'billing', c: 'o' }], { title: 'predictions' }),
        },
        links: { a: ln('d', 'm', { label: 'features' }), b: ln('m', 'o') },
      }, { hud: [['CV accuracy', 0.75], ['Examples', 16]], events: [pk('a', 'x'), pk('b', 'label')] }),
      S('Four approaches', 'OPTIONS', 'Each approach suits a different stage and budget. Start with the simplest one that could work and move up only if it falls short.', {
        ents: {
          d: null, m: null, o: null,
          t: tbl(0, 0, ['approach', 'labels needed', 'cost per prediction', 'typical quality'], [['TF-IDF + linear', 'hundreds+', 'tiny', 'good on keyword-heavy tasks'], ['embeddings + linear', 'tens to hundreds', 'small', 'good, handles paraphrase'], ['fine-tuned encoder', 'thousands', 'small', 'high'], ['prompted LLM', 'none to few', 'highest', 'high, flexible labels']], { title: 'text classification options' }),
        },
      }, { hud: [['Start', 'simple']] }),
      S('Multi-class or multi-label', 'LABELS', 'Multi-class picks exactly one label with softmax ("billing" or "technical"). Multi-label scores each label independently with sigmoids, so a post can be both "spam" and "offensive". Decide which before collecting labels.', {
        ents: {
          t: null,
          a: card(-220, 0, 'multi-class', ['one label per text', 'softmax over labels', 'e.g. ticket routing'], { tone: 'blue' }),
          b: card(220, 0, 'multi-label', ['zero or more labels', 'sigmoid per label', 'e.g. content moderation'], { tone: 'violet' }),
        },
      }, { hud: [['Decide', 'before labelling']] }),
      S('Evaluate honestly', 'EVALUATE', 'Use a held-out test set with no duplicates of training texts, report per-class precision and recall, and look at the confusion matrix. With tiny datasets like the one above, scores swing a lot between folds; get more labels before trusting a number.', {
        ents: {
          a: null, b: null,
          c: card(0, 0, 'checklist', ['deduplicate before splitting', 'per-class precision, recall, F1', 'confusion matrix for swapped classes', 'compare against a prompted-LLM baseline', { t: 'read the errors', c: 'g', b: 1 }], { tone: 'green' }),
        },
      }, { hud: [['Watch', 'duplicates and tiny data', 'warn']] }),
    ],
    examples: [
      'Routing tickets to 15 teams with a fine-tuned encoder that runs in milliseconds.',
      'A prompted LLM labelling a new feedback category for which no training data exists yet.',
      'An embedding-plus-logistic-regression classifier that flags prompt-injection attempts before they reach an LLM.',
    ],
    code: { lang: 'python', title: 'TF-IDF and logistic regression', src: `
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

billing = ["I was charged twice", "refund my payment", "invoice amount is wrong", "update my card",
           "cancel my subscription fee", "why is my bill higher", "payment failed", "need a receipt"]
technical = ["app crashes on start", "cannot log in", "page will not load", "error 500 on save",
             "sync is stuck", "password reset email missing", "screen is blank", "upload keeps failing"]
texts = billing + technical                       # 16 unique examples, no duplicates
labels = ["billing"] * 8 + ["technical"] * 8

clf = make_pipeline(TfidfVectorizer(ngram_range=(1, 2)), LogisticRegression(max_iter=1000))
print(cross_val_score(clf, texts, labels, cv=4).mean().round(3))
clf.fit(texts, labels)
print(clf.predict(["the app shows an error", "I want my money back"]).tolist())`, caption: 'Output: 0.75 (4-fold CV accuracy on 16 unique examples), then [\'technical\', \'billing\'].' },
    details: [
      'Duplicated examples across training and test folds inflate scores dramatically; deduplicate first, as Phase 4 explained.',
      'LLM-generated labels can bootstrap training data for a cheaper classifier, but sample and check them by hand.',
      'Hugging Face pipelines provide ready-made zero-shot and fine-tuned classifiers; their models are downloaded at first use.',
    ],
    myths: [
      ['"Always use an LLM for classification now."', 'For high-volume, stable labels, a small classifier is usually far cheaper and faster with similar quality.'],
      ['"A classifier with 100% cross-validation accuracy is ready."', 'Perfect scores on small data usually mean duplicates or leakage. Check the split.'],
    ],
    recap: ['Text classification maps text to one or more labels.', 'Options: TF-IDF, embeddings, fine-tuned encoders, prompted LLMs.', 'Evaluate on deduplicated held-out data with per-class metrics.'],
    quiz: [
      Q('A post can be both spam and harassment. Which setup fits?', ['Multi-class with softmax', 'Multi-label with a sigmoid per label', 'Regression', 'Clustering'], 1, 'Multi-label classification scores each label independently, allowing several at once.'),
      Q('Which approach needs no labelled training data to start?', ['TF-IDF + logistic regression', 'A fine-tuned encoder', 'A zero-shot prompted LLM', 'Embeddings + logistic regression'], 2, 'A zero-shot prompt describes the labels in words, so no training examples are required.'),
    ],
    refs: ['sklearn-feature-extraction', 'hf-llm-course', 'slp3'],
  },
  {
    id: 'p6-1-named-entity-recognition-ner', minutes: 11, level: 'Intermediate',
    summary: 'Named entity recognition finds spans of text that name people, organisations, places, dates, amounts and other types. It is usually framed as token tagging with the BIO scheme.',
    keywords: ['named entity recognition', 'ner', 'entities', 'bio tagging', 'iob', 'token classification', 'span extraction', 'spacy', 'information extraction'],
    goals: ['Define entities and entity types', 'Read and produce BIO tags', 'Convert tags into entity spans', 'Choose between NER models and LLM extraction'],
    what: '**Named entity recognition (NER)** locates and labels spans such as **PER** (person), **ORG** (organisation), **LOC** (location), **DATE** and **MONEY**. Models treat it as **token classification**: each token gets a tag in the **BIO** scheme, where B- begins an entity, I- continues it, and O is outside any entity. Tags are then joined into spans. Libraries such as spaCy and fine-tuned transformer models provide NER, and LLMs can extract entities with structured outputs.',
    why: 'Extracting customer names, order ids, dates and amounts from free text feeds databases, search filters, redaction and agents. NER is also central to PII detection before data is logged or sent to an external model.',
    analogy: 'Going through a letter with highlighters: one colour for people, one for companies, one for dates. BIO tags record where each highlight starts and continues.',
    steps: [
      S('Entities in a sentence', 'ENTITIES', '"Ana Silva from Acme Corp called on 12 May" contains a person, an organisation and a date. Each spans more than one token.', {
        ents: {
          k: toks(0, 0, [{ t: 'Ana', c: 'b' }, { t: 'Silva', c: 'b' }, { t: 'from' }, { t: 'Acme', c: 'o' }, { t: 'Corp', c: 'o' }, { t: 'called' }, { t: 'on' }, { t: '12', c: 'g' }, { t: 'May', c: 'g' }], { title: 'person (blue), organisation (orange), date (green)' }),
        },
      }, { hud: [['Entities', 3]] }),
      S('BIO tags per token', 'BIO', 'B- marks the first token of an entity, I- a continuation, O everything else. This turns span finding into one label per token, which a classifier can learn.', {
        ents: {
          k: toks(0, 0, [{ t: 'Ana', sub: 'B-PER', c: 'b' }, { t: 'Silva', sub: 'I-PER', c: 'b' }, { t: 'from', sub: 'O' }, { t: 'Acme', sub: 'B-ORG', c: 'o' }, { t: 'Corp', sub: 'I-ORG', c: 'o' }, { t: 'called', sub: 'O' }, { t: 'on', sub: 'O' }, { t: '12', sub: 'B-DATE', c: 'g' }, { t: 'May', sub: 'I-DATE', c: 'g' }], { title: 'one tag per token' }),
        },
      }, { hud: [['Scheme', 'BIO']] }),
      S('Tags back to spans', 'SPANS', 'A short function walks the tags: start a span at B-, extend it on a matching I-, close it on O. The result is [(PER, Ana Silva), (ORG, Acme Corp), (DATE, 12 May)].', {
        ents: {
          k: null,
          t: tbl(0, 0, ['type', 'text'], [['PER', 'Ana Silva'], ['ORG', 'Acme Corp'], ['DATE', '12 May']], { title: 'extracted entities' }),
        },
      }, { hud: [['Output', 'typed spans', 'good']] }),
      S('Which tool', 'TOOLS', 'Pretrained NER models (spaCy, transformer token classifiers) are fast and cheap for standard types. Fine-tune one for custom types such as product codes. LLMs with a JSON schema handle new types with no training data but cost more per document.', {
        ents: {
          t: null,
          k2: tbl(0, 0, ['tool', 'strengths', 'watch out'], [['pretrained NER model', 'fast, cheap, offline', 'fixed entity types'], ['fine-tuned token classifier', 'custom types, high accuracy', 'needs labelled spans'], ['LLM + structured output', 'any types, no training', 'cost, latency, check spans exist in text'], ['regex', 'exact formats (order ids, emails)', 'brittle for free text']], { title: 'NER options' }),
        },
      }, { hud: [['Evaluate', 'entity-level F1']] }),
    ],
    examples: [
      'Redacting names, emails and phone numbers from chat logs before storing them.',
      'Extracting order numbers and dates from emails so an agent can look up the order.',
      'Tagging company names in news articles to build a searchable index.',
    ],
    code: { lang: 'python', title: 'BIO tags to entity spans', src: `
tokens = ["Ana", "Silva", "from", "Acme", "Corp", "called", "on", "12", "May"]
tags   = ["B-PER", "I-PER", "O", "B-ORG", "I-ORG", "O", "O", "B-DATE", "I-DATE"]

def spans(tokens, tags):
    out, cur = [], None
    for tok, tag in zip(tokens, tags):
        if tag.startswith("B-"):
            if cur: out.append(cur)
            cur = [tag[2:], [tok]]
        elif tag.startswith("I-") and cur and cur[0] == tag[2:]:
            cur[1].append(tok)
        else:
            if cur: out.append(cur)
            cur = None
    if cur: out.append(cur)
    return [(label, " ".join(words)) for label, words in out]

print(spans(tokens, tags))`, caption: 'Output: [(\'PER\', \'Ana Silva\'), (\'ORG\', \'Acme Corp\'), (\'DATE\', \'12 May\')].' },
    details: [
      'NER is usually evaluated with entity-level precision, recall and F1, where a predicted span must match type and boundaries exactly.',
      'With subword tokenizers, labels are typically assigned to the first subword of each word and the rest are ignored or copied.',
      'The CoNLL-2003 shared task popularised the PER, ORG, LOC and MISC types and the BIO-style evaluation.',
    ],
    myths: [
      ['"NER is solved."', 'Standard types in clean news text are handled well, but domain types, messy text and new languages still need work.'],
      ['"An LLM\'s extracted entities are always in the text."', 'LLMs can paraphrase or invent values; verify that each extracted span appears in the source.'],
    ],
    recap: ['NER finds and types spans such as people, organisations and dates.', 'BIO tags turn it into token classification.', 'Choose pretrained, fine-tuned or LLM extraction by types, volume and cost.'],
    quiz: [
      Q('In BIO tagging, what does I-ORG mean?', ['The token starts an organisation', 'The token continues an organisation entity', 'The token is outside any entity', 'The token is an invalid organisation'], 1, 'I- marks tokens inside an entity after its first token, here an organisation.'),
      Q('Why check that LLM-extracted entities appear in the source text?', ['To save tokens', 'LLMs can produce values that are paraphrased or not in the text at all', 'Regex requires it', 'BIO tags demand it'], 1, 'Verifying spans against the source catches hallucinated or altered values.'),
    ],
    refs: ['spacy-features', 'conll2003', 'hf-llm-course'],
  },
  {
    id: 'p6-1-sequence-modeling-fundamentals', minutes: 12, level: 'Intermediate',
    summary: 'Sequence modelling predicts or labels items in order, where each item depends on what came before. Language models predict the next token from previous ones, and perplexity measures how well they do it.',
    keywords: ['sequence modeling', 'language model', 'n-gram', 'bigram', 'next word prediction', 'perplexity', 'context', 'autoregressive', 'sequence to sequence'],
    goals: ['Describe sequence tasks: tagging, classification, seq2seq, generation', 'Build a bigram language model by hand', 'Compute and interpret perplexity', 'Explain why longer context helps'],
    what: '**Sequence modelling** deals with ordered data where context matters. Task shapes include labelling each token (NER), classifying a whole sequence (sentiment), mapping one sequence to another (**sequence-to-sequence**, e.g. translation) and **generation**. A **language model** assigns probabilities to sequences by predicting each token from the previous ones (**autoregressive**). An **n-gram** model uses only the last n - 1 tokens; neural models use much longer context. **Perplexity** measures how surprised a model is by real text: lower is better.',
    why: 'LLMs are autoregressive language models scaled up enormously. The bigram model makes their core loop concrete: predict a probability distribution for the next token, pick one, append it, repeat. Perplexity also appears in model papers and evaluation reports.',
    analogy: 'Predictive text on a phone: after "see you", it suggests "soon" or "tomorrow". A bigram model looks only at the last word; a modern LLM considers the whole conversation.',
    steps: [
      S('Shapes of sequence tasks', 'TASKS', 'Sequence problems differ in what comes out: a label per token, one label per sequence, another sequence, or a continuation.', {
        ents: {
          t: tbl(0, 0, ['shape', 'example'], [['sequence -> label per token', 'NER, part-of-speech tagging'], ['sequence -> one label', 'sentiment, intent'], ['sequence -> sequence', 'translation, summarisation'], ['sequence -> next token, repeatedly', 'text generation (LLMs)']], { title: 'sequence task shapes' }),
        },
      }, { hud: [['LLMs', 'next-token prediction']] }),
      S('Count what follows what', 'BIGRAMS', 'From four short sentences about servers, count which word follows each word. After "server", "is" appears 2 times and "restarted" once, so P(is | server) = 0.667 and P(restarted | server) = 0.333.', {
        ents: {
          t: null,
          b: bars(0, 0, [{ l: 'is', v: 0.667, vl: '0.667', c: 'g' }, { l: 'restarted', v: 0.333, vl: '0.333' }], { title: 'P(next word | "server")', max: 1 }),
        },
      }, { hud: [['Model', 'bigram']] }),
      S('Generate by repeating', 'GENERATE', 'Start with <s>, pick a next word from its distribution, append it, and repeat until </s>. With this tiny model "the server is down" and "the app is slow" are both possible outputs. LLMs follow exactly this loop with a neural network.', {
        ents: {
          b: null,
          k: toks(0, 0, [{ t: '<s>', c: 's' }, { t: 'the', sub: 'p=1.0' }, { t: 'server', sub: 'p=0.75' }, { t: 'is', sub: 'p=0.667' }, { t: 'down', sub: 'p=0.667', c: 'g' }, { t: '</s>', c: 's', sub: 'p=1.0' }], { title: 'one generated sentence with each step\'s probability' }),
        },
      }, { hud: [['Loop', 'predict, pick, append']] }),
      S('Perplexity', 'PERPLEXITY', 'Multiply the step probabilities for "the server is down" (1 x 0.75 x 0.667 x 0.667 x 1 = 0.333), take the geometric mean over the 5 steps and invert: perplexity = 1.246. Roughly, the model is as unsure as choosing between 1.25 options per step. Real text with large vocabularies gives much higher values.', {
        ents: {
          k: null,
          c: card(0, 0, 'perplexity', ['= exp(-average log probability per token)', 'P(sentence) = 1 x 0.75 x 0.667 x 0.667 x 1', '= 0.333 over 5 steps', { t: 'perplexity = 0.333^(-1/5) = 1.246', c: 'o', b: 1 }], { tone: 'amber' }),
        },
      }, { hud: [['Lower is', 'better']] }),
      S('Why context length matters', 'CONTEXT', 'A bigram model sees one previous word, so it cannot tell whether "it is down" refers to a server or a share price. Neural models condition on thousands of tokens, which is what lets LLMs keep track of a whole document or conversation.', {
        ents: {
          c: null,
          t: tbl(0, 0, ['model', 'context used'], [['bigram', '1 previous token'], ['trigram', '2 previous tokens'], ['RNN / LSTM', 'compressed history'], ['transformer LLM', 'thousands of tokens or more']], { title: 'context by model type' }),
        },
      }, { hud: [['More context', 'better predictions']] }),
    ],
    examples: [
      'Phone keyboard suggestions that predict the next word from the last few.',
      'Comparing two fine-tuned language models by their perplexity on held-out support conversations.',
      'A summariser that maps a long ticket thread (sequence) to a short summary (sequence).',
    ],
    code: { lang: 'python', title: 'a bigram language model and perplexity', src: `
import math
from collections import Counter, defaultdict

corpus = ["<s> the server is down </s>", "<s> the server is slow </s>",
          "<s> the app is down </s>", "<s> the server restarted </s>"]
bigrams = defaultdict(Counter)
for line in corpus:
    words = line.split()
    for a, b in zip(words, words[1:]):
        bigrams[a][b] += 1

def p(b, a):
    return bigrams[a][b] / sum(bigrams[a].values())

print({w: round(p(w, "server"), 3) for w in bigrams["server"]})   # what follows "server"?
print({w: round(p(w, "is"), 3) for w in bigrams["is"]})

sent = "<s> the server is down </s>".split()
log_p = sum(math.log(p(b, a)) for a, b in zip(sent, sent[1:]))
print(round(math.exp(-log_p / (len(sent) - 1)), 3))               # perplexity`, caption: 'Output: {\'is\': 0.667, \'restarted\': 0.333}, then {\'down\': 0.667, \'slow\': 0.333}, then 1.246.' },
    details: [
      'Unseen word pairs get probability 0 in a raw n-gram model; smoothing methods (such as add-one or Kneser-Ney) reserve some probability for them.',
      'Perplexity is only comparable between models that use the same tokenizer and test data.',
      'Masked language models such as BERT predict hidden tokens using context on both sides, rather than generating left to right.',
    ],
    myths: [
      ['"LLMs plan whole answers and then write them out."', 'Generation proceeds one token at a time; any apparent planning emerges from how each next-token prediction is computed.'],
      ['"Lower perplexity always means a more useful assistant."', 'Perplexity measures fit to text, not helpfulness, safety or factual accuracy.'],
    ],
    recap: ['Sequence tasks: tag, classify, map, generate.', 'Language models predict the next token from previous ones.', 'Perplexity measures surprise; more context gives better predictions.'],
    quiz: [
      Q('In the example corpus, what is P(down | is)?', ['0.333', '0.5', '0.667', '1.0'], 2, '"is" is followed by "down" twice and "slow" once, so P(down | is) = 2 / 3 = 0.667.'),
      Q('What does an autoregressive language model do?', ['Predicts all tokens at once', 'Predicts each next token from the tokens before it, then repeats', 'Only classifies sentences', 'Sorts tokens'], 1, 'Autoregressive models generate step by step, feeding each output back in as input.'),
    ],
    refs: ['slp3', 'd2l-rnn', 'hf-llm-course'],
  },
];
