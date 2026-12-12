// Phase 1, section 1: Python
import { Q, S, area, ball, bars, blk, bot, card, cld, cluster, curve, db, doc, fn, frame, gauss, gpu, heat, hl, label, laptop, line, ln, lock, meter, mx, net, note, par, phone, pk, plot, pt, pts, pulse, que, rect, rng, set, shield, srv, stk, tbl, toks, txt, usr, vec, vl, wait, wall, xy } from '../../engine/kit.js';

export default [
  {
    id: 'p1-1-python-fundamentals-and-data-structures', minutes: 14, level: 'Beginner',
    summary: 'Values, names and the four built-in collections that hold almost all the data in an AI project.',
    keywords: ['list', 'tuple', 'dict', 'set', 'variable', 'mutable', 'immutable', 'int', 'str'],
    goals: ['Name the basic value types', 'Explain what a variable really is', 'Choose list, tuple, dict or set for a job', 'Know which collections can change'],
    what: 'Python programs work with **values** (numbers, text, true or false) and **collections** that group values together. A **variable** is a name that points at a value stored in memory. The four built-in collections are the list, the tuple, the dict and the set.',
    why: 'Almost everything an AI engineer touches arrives as one of these shapes. A batch of prompts is a list. A model response parsed from JSON is a dict. A pair like (score, label) is a tuple. A set removes duplicate document IDs. Knowing which shape fits a job makes code shorter, faster and harder to break.',
    analogy: 'Think of memory as a warehouse of boxes and variables as sticky labels. Writing `b = a` does not copy the box. It sticks a second label on the same box, so a change made through one label is visible through the other.',
    steps: [
      S('Every value has a type', 'BASICS', 'Each value knows what kind of thing it is. `42` is an `int`, `3.14` is a `float`, `"GPT"` is a `str`, `True` is a `bool` and `None` means "no value". The type decides what you can do with it: you can add two ints, but adding an int to a str raises an error.', {
        ents: {
          vals: toks(0, 0, [{ t: '42', sub: 'int', c: 'b' }, { t: '3.14', sub: 'float', c: 't' }, { t: '"GPT"', sub: 'str', c: 'o' }, { t: 'True', sub: 'bool', c: 'g' }, { t: 'None', sub: 'NoneType', c: 's' }], { title: 'values and their types' }),
          check: card(0, 110, 'python', ['>>> type(42)', "<class 'int'>", '>>> 2 + "2"', 'TypeError: unsupported operand'], { tone: 'paper' }),
        },
      }, { hud: [['Types shown', 5, 'good'], ['Errors', 0]], events: [set({ check: { lines: ['>>> type(42)', "<class 'int'>", '>>> 2 + "2"', { t: 'TypeError: unsupported operand', c: 'r', b: true }] } })] }),
      S('A variable is a label, not a box', 'MEMORY', 'Writing `scores = [88, 92]` creates a list object in memory and attaches the name `scores` to it. Writing `backup = scores` attaches a second name to the **same** object. No copy is made.', {
        ents: {
          vals: null, check: null,
          names: card(-170, 0, 'names', ['scores', 'backup'], { w: 110 }),
          obj: blk(...xy(80, 20), { w: 4, d: 2.4, h: 18, color: 'yellow', label: 'list object  [88, 92]', icon: 'table' }),
        },
        links: { a: ln('names', 'obj', { label: 'scores' }), b: ln('names', 'obj', { label: 'backup', curve: 0.25 }) },
      }, { hud: [['Names', 2], ['Objects', 1, 'warn']] }),
      S('Changing the object changes it for every name', 'MEMORY', 'Calling `backup.append(75)` changes the list object itself. Because `scores` points at the same object, `scores` now also shows three items. To get an independent copy, write `backup = scores.copy()` or `list(scores)`.', {}, {
        hud: [['Names', 2], ['Objects', 1, 'warn'], ['Items', 3, 'warn']],
        events: [pk('b', 'backup.append(75)', { c: 'message', then: { set: { obj: { label: 'list object  [88, 92, 75]', color: 'orange' } } } }), note('names', 'scores also has 3 items now', { hold: 2200 })],
        callout: { kind: 'warn', title: 'Common bug', text: 'Passing a list to a function and modifying it inside also changes the caller\'s list. Copy first if the caller should not see the change.' },
      }),
      S('Four collections, four jobs', 'COLLECTIONS', 'A **list** is ordered and changeable, good for sequences such as a batch of prompts. A **tuple** is ordered but fixed, good for records like `(doc_id, score)`. A **dict** maps keys to values, like a parsed JSON object. A **set** holds unique items and answers "is x in here?" quickly.', {
        ents: {
          names: null, obj: null,
          l: card(-200, -60, 'list', ['["hi", "hey", "hi"]', 'ordered, changeable', 'duplicates allowed'], { tone: 'amber' }),
          t: card(30, -60, 'tuple', ['("doc-7", 0.91)', 'ordered, fixed', 'good for records'], { tone: 'blue' }),
          d: card(-200, 60, 'dict', ['{"model": "m1",', ' "temp": 0.2}', 'key -> value lookup'], { tone: 'violet' }),
          s: card(30, 60, 'set', ['{"hi", "hey"}', 'unique items', 'fast membership test'], { tone: 'green' }),
        },
        links: {},
      }, { hud: [['Mutable', 'list, dict, set'], ['Immutable', 'tuple, str, int']] }),
      S('Dicts find values by key', 'LOOKUP', 'A dict hashes the key to find where its value lives, so `prices["gpu"]` takes roughly the same time whether the dict holds ten entries or ten million. Asking for a missing key raises `KeyError`; `prices.get("tpu", 0)` returns a default instead.', {
        ents: {
          l: null, t: null, d: null, s: null,
          q: card(-210, 0, 'lookup', ['prices["gpu"]'], { tone: 'paper' }),
          table: { type: 'table', at: [70, 0], title: 'prices (dict)', cols: ['key', 'value'], rows: [['"cpu"', '0.04'], ['"gpu"', '2.10'], ['"ram"', '0.01']] },
        },
        links: { qa: ln('q', 'table') },
      }, { hud: [['Entries', 3], ['Steps to find', '~1', 'good']], events: [pk('qa', 'hash("gpu")', { c: 'request', then: { set: { table: { hl: { 1: 'g' } } } } }), note('table', 'value: 2.10')] }),
      S('Put together: counting words', 'PRACTICE', 'Real tasks combine these pieces. Here a list of tokens is counted into a dict, and a set gives the vocabulary. This exact pattern shows up when you inspect a dataset, build a vocabulary or check which labels appear in your data.', {
        ents: {
          q: null, table: null,
          code: card(-170, 0, 'count.py', ['tokens = ["the","cat","the","mat"]', 'counts = {}', 'for t in tokens:', '    counts[t] = counts.get(t, 0) + 1', 'vocab = set(tokens)'], { tone: 'paper' }),
          chart: bars(130, 0, [{ l: 'the', v: 2, c: 'o', hl: true }, { l: 'cat', v: 1 }, { l: 'mat', v: 1 }], { title: 'counts' }),
        },
        links: {},
      }, { hud: [['Tokens', 4], ['Vocabulary', 3, 'good']] }),
    ],
    examples: [
      'A batch job keeps prompts in a list, sends them to a model one by one and stores results in a dict keyed by prompt ID.',
      'A retrieval step returns a list of `(chunk_id, score)` tuples that you sort by score.',
      'A deduplication step puts document hashes in a set so the same page is never embedded twice.',
    ],
    code: { lang: 'python', title: 'collections in one script', src: `
docs = [
    {"id": "a1", "text": "Reset your password", "tags": ["account"]},
    {"id": "b2", "text": "Refund policy", "tags": ["billing", "policy"]},
    {"id": "a1", "text": "Reset your password", "tags": ["account"]},  # duplicate
]

seen = set()
unique = []
for d in docs:
    if d["id"] not in seen:        # set membership is fast
        seen.add(d["id"])
        unique.append(d)

by_id = {d["id"]: d for d in unique}   # dict comprehension
pairs = [(d["id"], len(d["text"])) for d in unique]  # list of tuples

print(len(unique))        # 2
print(by_id["b2"]["tags"])  # ['billing', 'policy']
print(pairs)              # [('a1', 19), ('b2', 13)]`, caption: 'The same three shapes (list of dicts, set for seen IDs, dict for lookup) appear in most data preparation code.' },
    details: [
      'Strings and tuples are immutable: methods like `upper()` return a new string rather than changing the old one.',
      'Since Python 3.7, dicts keep keys in insertion order. Sets do not guarantee any order.',
      'Only immutable (hashable) values can be dict keys or set members, which is why a list cannot be a key but a tuple can.',
      'Floats are stored in binary, so `0.1 + 0.2` prints `0.30000000000000004`. Use `math.isclose` when comparing floats.',
    ],
    myths: [
      ['"b = a makes a copy."', 'It creates a second name for the same object. Use `a.copy()`, `list(a)` or `copy.deepcopy(a)` for nested data.'],
      ['"Tuples are just slow lists."', 'Tuples are fixed on purpose. That makes them safe to share, usable as dict keys and a clear signal that a record should not change.'],
    ],
    recap: ['Every value has a type that decides what operations work on it.', 'Variables are names attached to objects; assignment never copies.', 'List for sequences, tuple for fixed records, dict for key lookup, set for unique items.'],
    quiz: [
      Q('After `a = [1, 2]`, `b = a`, `b.append(3)`, what is `a`?', ['[1, 2]', '[1, 2, 3]', 'An error, because b is a copy', '[3]'], 1, 'Both names point to the same list object, so appending through `b` changes what `a` shows. Use `a.copy()` if you need an independent list.'),
      Q('You need to remember which document IDs you have already processed and check membership thousands of times. Which type fits best?', ['list', 'tuple', 'set', 'str'], 2, 'A set is built for fast membership tests (`x in s`) and automatically ignores duplicates. Checking membership in a list scans every item.'),
      Q('Which of these can be used as a dict key?', ['["gpt", 4]', '("gpt", 4)', '{"gpt": 4}', '{"gpt", 4}'], 1, 'Dict keys must be hashable, which in practice means immutable. A tuple of immutable values qualifies; lists, dicts and sets do not.'),
    ],
    refs: ['py-tutorial', 'py-datastructures', 'py-stdtypes'],
  },
  {
    id: 'p1-1-functions-modules-and-packages', minutes: 12, level: 'Beginner',
    summary: 'How functions package logic, and how modules and packages split a project into files you can import.',
    keywords: ['def', 'return', 'arguments', 'import', '__init__.py', 'module', 'package', 'scope'],
    goals: ['Write a function with parameters and a return value', 'Use default and keyword arguments', 'Explain what import does', 'Organise code into a package'],
    what: 'A **function** is a named block of code that takes inputs (parameters), does work and returns a result. A **module** is a single `.py` file whose functions and classes other files can import. A **package** is a folder of modules that Python can import as one unit.',
    why: 'Without functions you copy and paste the same lines and fix the same bug in five places. Without modules every project becomes one giant file. AI applications grow quickly: prompt building, model calls, parsing and storage each deserve their own function and their own module so they can be tested and reused.',
    analogy: 'A function is a kitchen appliance: put ingredients in, get a result out, and you do not need to know the wiring each time. A module is a drawer of related appliances, and a package is the whole kitchen cabinet.',
    steps: [
      S('Define once, call many times', 'BASICS', 'A function starts with `def`, a name and its parameters. Calling `clean("  Hello ")` runs the body with `text` set to `"  Hello "` and hands back whatever `return` gives.', {
        ents: {
          def: card(-160, 0, 'definition', ['def clean(text):', '    text = text.strip()', '    return text.lower()'], { tone: 'paper' }),
          fn: blk(...xy(90, 10), { w: 3, d: 2.4, h: 22, color: 'blue', label: 'clean()', icon: 'gear', face: 'fn' }),
        },
        links: { d: ln('def', 'fn', { style: 'dashed' }) },
      }, { hud: [['Calls', 0]] }),
      S('Inputs in, result out', 'CALL', 'Each call creates fresh local variables. The caller passes arguments, the function returns a value, and the local variables disappear when it finishes. The function cannot see or change the caller\'s variables unless they are passed in.', {
        ents: {
          def: null,
          caller: card(-180, 0, 'caller', ['raw = "  Hello "', 'out = clean(raw)'], { tone: 'paper' }),
          result: card(310, 0, 'result', ['out == "hello"'], { tone: 'green', hidden: true }),
        },
        links: { d: null, call: ln('caller', 'fn', { label: 'argument' }) },
      }, { hud: [['Calls', 1], ['Locals left', 0, 'good']], events: [pk('call', '"  Hello "', { c: 'request' }), pulse('fn'), set({ result: card(310, 0, 'result', ['out == "hello"'], { tone: 'green' }) }), { link: { ret: ln('fn', 'result', { label: 'return' }) } }, pk('ret', '"hello"', { c: 'response' })] }),
      S('Defaults and keyword arguments', 'PARAMETERS', 'Parameters can have defaults, so callers only pass what differs. Keyword arguments name the parameter at the call site, which makes calls readable and order-proof: `ask(prompt, temperature=0.2)`.', {
        ents: {
          caller: null, result: null, fn: null,
          sig: card(-120, -40, 'signature', ['def ask(prompt, model="small",', '        temperature=0.7, max_tokens=256):'], { tone: 'paper' }),
          c1: card(-160, 60, 'call 1', ['ask("Summarise this")'], { tone: 'amber' }),
          c2: card(150, 60, 'call 2', ['ask("Summarise", temperature=0.2)'], { tone: 'blue' }),
          vals: { type: 'table', at: [70, 170], title: 'values used in call 2', cols: ['parameter', 'value'], rows: [['model', '"small" (default)'], ['temperature', '0.2 (keyword)'], ['max_tokens', '256 (default)']], hl: { 1: 'b' } },
        },
        links: {},
      }, { hud: [['Required', 1], ['Optional', 3]], callout: { kind: 'warn', text: 'Never use a mutable default such as `def f(items=[])`. The same list is shared by every call. Use `items=None` and create the list inside.' } }),
      S('A module is a file you can import', 'MODULES', 'Put related functions in `text_utils.py`. Another file writes `from text_utils import clean` and Python runs `text_utils.py` once, caches it, and makes `clean` available. Every later import reuses the cached module.', {
        ents: {
          sig: null, c1: null, c2: null, vals: null,
          mod: doc(...xy(-140, 30), { label: 'text_utils.py', icon: 'file' }),
          app: doc(...xy(140, 30), { label: 'app.py', icon: 'file', color: 'blue' }),
          cache: card(0, -90, 'sys.modules (cache)', ['"text_utils": <module>'], { tone: 'violet' }),
        },
        links: { imp: ln('app', 'mod', { label: 'from text_utils import clean', curve: 0.2 }), ca: ln('mod', 'cache', { style: 'dashed' }) },
      }, { hud: [['Modules loaded', 1], ['Times executed', 1, 'good']], events: [pk('imp', 'import', { c: 'message' })] }),
      S('A package is a folder of modules', 'PACKAGES', 'Group modules in a folder, usually with an `__init__.py`, and import them with dots: `from myapp.llm.client import ask`. A clear package layout tells a new teammate where prompt code, model calls and storage live.', {
        ents: {
          mod: null, app: null, cache: null,
          tree: card(-150, 0, 'project layout', ['myapp/', '  __init__.py', '  llm/', '    __init__.py', '    client.py', '    prompts.py', '  storage/', '    db.py', 'tests/'], { tone: 'paper' }),
          pkg: blk(...xy(140, -30), { w: 3, d: 3, h: 12, color: 'purple', label: 'myapp.llm', icon: 'folder' }),
          pkg2: blk(...xy(140, 70), { w: 3, d: 3, h: 12, color: 'green', label: 'myapp.storage', icon: 'folder' }),
        },
        links: { a: ln('tree', 'pkg'), b: ln('tree', 'pkg2') },
      }, { hud: [['Packages', 2], ['Modules', 3]] }),
    ],
    examples: [
      'A `build_prompt(question, context)` function used by both the web API and the evaluation script, so both test the same prompt.',
      'A `llm/client.py` module that wraps the provider SDK so the rest of the code never imports the SDK directly.',
      'Using `if __name__ == "__main__":` at the bottom of a module so it can be run as a script for quick tests without running that code on import.',
    ],
    code: { lang: 'python', title: 'llm/prompts.py', src: `
"""Prompt helpers for the support assistant."""

SYSTEM = "You answer billing questions using only the provided context."

def build_prompt(question: str, context: list[str], max_chunks: int = 3) -> str:
    """Join the top chunks and the question into one prompt string."""
    chunks = "\\n\\n".join(context[:max_chunks])
    return f"Context:\\n{chunks}\\n\\nQuestion: {question}"

if __name__ == "__main__":
    # Runs only with: python -m llm.prompts
    print(build_prompt("When is my invoice due?", ["Invoices are due in 30 days."]))`, caption: 'Other modules call `from llm.prompts import build_prompt`. The `__main__` block does not run on import.' },
    details: [
      'Python looks for imports in the directories listed in `sys.path`, which starts with the directory of the script you ran.',
      'Running a file directly (`python app/main.py`) and running it as a module (`python -m app.main`) set up import paths differently; `-m` is usually what you want inside packages.',
      'Functions are objects: you can pass them as arguments, store them in dicts and return them from other functions.',
      'Circular imports (a imports b, b imports a) often fail; move the shared code into a third module.',
    ],
    myths: [
      ['"import copies the code into my file."', 'Import runs the module once and gives you a reference to the module object. Later imports reuse the cached copy in `sys.modules`.'],
      ['"Every folder needs __init__.py."', 'Folders without it can still be imported as namespace packages, but a regular package with `__init__.py` is clearer and is what most tools expect.'],
    ],
    recap: ['Functions take parameters, return values and keep their own local variables.', 'Defaults and keyword arguments make calls short and readable; avoid mutable defaults.', 'A module is a file, a package is a folder of modules, and imports are cached.'],
    quiz: [
      Q('What does `def add(items=[])` risk?', ['Nothing, it is idiomatic', 'The same list is shared across calls, so items pile up', 'A syntax error', 'The list is copied on every call, which is slow'], 1, 'Default values are created once, when the function is defined. A mutable default is shared by every call, so appends from one call appear in the next. Use `items=None` and create a new list inside.'),
      Q('Two modules both run `import settings`. How many times does `settings.py` execute?', ['Once', 'Twice', 'Once per function call', 'Never; it is only parsed'], 0, 'Python caches imported modules in `sys.modules`. The first import executes the file and later imports reuse the cached module object.'),
    ],
    refs: ['py-tutorial', 'py-modules', 'py-packaging'],
  },
  {
    id: 'p1-1-object-oriented-programming-oop', minutes: 15, level: 'Beginner',
    summary: 'Classes bundle data with the functions that use it, and inheritance lets related types share behaviour.',
    keywords: ['class', 'object', 'instance', 'self', '__init__', 'inheritance', 'method', 'polymorphism', 'composition'],
    goals: ['Read and write a simple class', 'Explain what self is', 'Use inheritance to share behaviour', 'Prefer composition when it is simpler'],
    what: 'Object-oriented programming organises code around **objects**: bundles of data (attributes) and behaviour (methods). A **class** is the blueprint; each object built from it is an **instance**. Classes can **inherit** from other classes to reuse and specialise behaviour.',
    why: 'As programs grow, loose variables and functions become hard to keep consistent. A class keeps related state together and gives it a clear interface. In AI code you meet classes everywhere: model clients, retrievers, PyTorch modules and Pydantic schemas are all classes.',
    analogy: 'A class is a cookie cutter and instances are the cookies. Every cookie has the same shape, but each can have its own icing (its own attribute values).',
    steps: [
      S('A class is a blueprint', 'BASICS', 'The class `Retriever` describes what every retriever has (an index and a top_k setting) and what it can do (search). Nothing is stored yet; the class only describes the shape.', {
        ents: { cls: card(0, 0, 'class Retriever', ['def __init__(self, index, top_k=3):', '    self.index = index', '    self.top_k = top_k', '', 'def search(self, query):', '    ...'], { tone: 'paper' }) },
      }, { hud: [['Classes', 1], ['Instances', 0]] }),
      S('Instances hold their own data', 'OBJECTS', 'Calling `Retriever(faq_index)` runs `__init__` and returns a new instance. A second call makes another independent instance. Each one stores its own `top_k`, so changing one does not change the other.', {
        ents: {
          cls: card(-200, 0, 'class Retriever', ['blueprint'], { tone: 'paper' }),
          r1: blk(...xy(60, -60), { w: 3, d: 2.4, h: 20, color: 'blue', label: 'faq  top_k=3', icon: 'search' }),
          r2: blk(...xy(60, 70), { w: 3, d: 2.4, h: 20, color: 'green', label: 'docs  top_k=8', icon: 'search' }),
        },
        links: { a: ln('cls', 'r1', { style: 'dashed', label: 'Retriever(faq)' }), b: ln('cls', 'r2', { style: 'dashed', label: 'Retriever(docs, 8)' }) },
      }, { hud: [['Classes', 1], ['Instances', 2, 'good']] }),
      S('self is the instance itself', 'METHODS', 'When you call `faq.search("refund")`, Python passes `faq` as the first argument, conventionally named `self`. That is how the method reads `self.index` and `self.top_k` of that particular instance.', {}, {
        hud: [['Classes', 1], ['Instances', 2]],
        events: [{ link: { q: ln('cls', 'r1', { label: 'faq.search("refund")', curve: -0.2 }) } }, pk('q', 'self = faq', { c: 'request' }), note('r1', 'uses top_k=3')],
      }),
      S('Inheritance shares and specialises', 'INHERITANCE', 'A `HybridRetriever(Retriever)` gets everything `Retriever` has and overrides `search` to also run a keyword search. Code that expects a `Retriever` can use a `HybridRetriever` without changes. This is called polymorphism.', {
        ents: {
          r1: null, r2: null,
          base: blk(...xy(-60, -40), { w: 3, d: 2.4, h: 18, color: 'blue', label: 'Retriever', icon: 'search' }),
          kid: blk(...xy(120, 60), { w: 3, d: 2.4, h: 18, color: 'purple', label: 'HybridRetriever', icon: 'layers' }),
          ov: card(220, -60, 'override', ['def search(self, q):', '    dense = super().search(q)', '    sparse = self.bm25(q)', '    return merge(dense, sparse)'], { tone: 'violet' }),
        },
        links: { a: null, b: null, q: null, inh: ln('kid', 'base', { label: 'inherits', style: 'dashed' }) },
      }, { hud: [['Base classes', 1], ['Subclasses', 1]] }),
      S('Composition: has-a beats is-a', 'DESIGN', 'Often it is simpler for an object to **contain** other objects than to inherit from them. A `RagPipeline` has a retriever and has an LLM client. You can swap either part without building a deep class tree.', {
        ents: {
          cls: null, base: null, kid: null, ov: null,
          pipe: blk(...xy(0, 0), { w: 4, d: 3, h: 24, color: 'yellow', label: 'RagPipeline', icon: 'layers' }),
          ret: blk(...xy(-200, -60), { w: 2.4, d: 2, h: 16, color: 'blue', label: 'retriever', icon: 'search' }),
          llm: bot(...xy(200, -60), { label: 'llm client', icon: 'brain' }),
        },
        links: { inh: null, h1: ln('pipe', 'ret', { label: 'has a' }), h2: ln('pipe', 'llm', { label: 'has a' }) },
      }, { hud: [['Parts', 2], ['Inheritance depth', 0, 'good']], callout: { kind: 'tip', text: 'Use inheritance for true "is a" relationships with shared behaviour. Use composition when you just need to use another object\'s abilities.' } }),
    ],
    examples: [
      'An `LLMClient` class that stores the API key, base URL and timeout once, and exposes `complete()` and `stream()` methods.',
      'Every PyTorch model is a subclass of `torch.nn.Module` that overrides `forward()`.',
      'A `Tool` base class with a `run()` method, specialised into `SearchTool` and `CalculatorTool` for an agent.',
    ],
    code: { lang: 'python', title: 'a small class hierarchy', src: `
class Tool:
    name = "tool"
    def run(self, arg: str) -> str:
        raise NotImplementedError

class Calculator(Tool):
    name = "calculator"
    def run(self, arg: str) -> str:
        a, op, b = arg.split()
        result = {"+": float(a) + float(b), "*": float(a) * float(b)}[op]
        return str(result)

class Echo(Tool):
    name = "echo"
    def run(self, arg: str) -> str:
        return arg

tools = {t.name: t for t in (Calculator(), Echo())}
print(tools["calculator"].run("6 * 7"))   # 42.0`, caption: 'Any code that holds a `Tool` can call `run()` without knowing which subclass it has.' },
    details: [
      'Methods whose names start and end with double underscores (`__init__`, `__repr__`, `__len__`) hook into Python syntax such as construction, printing and `len()`.',
      'A leading underscore (`_cache`) is a convention meaning "internal"; Python does not enforce privacy.',
      '`@property` turns a method into an attribute-style read, useful for computed values.',
      'Deep inheritance trees are hard to follow. Two levels are usually enough.',
    ],
    myths: [
      ['"Python is object-oriented, so everything should be a class."', 'Plain functions and modules are often clearer. Use a class when you have state that several functions share.'],
      ['"self is a keyword."', '`self` is only a naming convention for the first parameter. Python passes the instance automatically; the name could be anything, but always use `self`.'],
    ],
    recap: ['A class is a blueprint; instances hold their own attribute values.', 'Methods receive the instance as `self`.', 'Inheritance shares behaviour, composition combines parts; prefer the simpler one.'],
    quiz: [
      Q('In `faq.search("refund")`, what is `self` inside `search`?', ['The Retriever class', 'The string "refund"', 'The faq instance', 'Nothing, self must be passed by hand'], 2, 'Python passes the instance the method was called on as the first argument. Inside `search`, `self` is `faq`, so `self.top_k` reads faq\'s own value.'),
      Q('A RAG pipeline needs a retriever and an LLM client. Which design is usually simplest?', ['Make RagPipeline inherit from both Retriever and LLMClient', 'Give RagPipeline a retriever attribute and an llm attribute', 'Put all three in one class with no attributes', 'Use global variables'], 1, 'Composition keeps the parts independent and swappable. Multiple inheritance from unrelated classes mixes their methods into one object and makes the design harder to follow.'),
    ],
    refs: ['py-classes', 'py-tutorial'],
  },
  {
    id: 'p1-1-exception-handling', minutes: 12, level: 'Beginner',
    summary: 'How Python reports errors, and how try, except, else and finally let you recover or clean up safely.',
    keywords: ['try', 'except', 'finally', 'raise', 'traceback', 'exception', 'error handling', 'custom exception'],
    goals: ['Read a traceback', 'Catch specific exceptions', 'Use else and finally correctly', 'Raise your own exceptions'],
    what: 'An **exception** is an object Python raises when something goes wrong, such as a missing file or a failed network call. If nothing catches it, the program stops and prints a **traceback**. A `try` block lets you catch the exception and decide what to do instead.',
    why: 'AI applications depend on things that fail: network calls to model APIs time out, JSON from a model is malformed, files are missing. Handling these cases deliberately turns a crash into a retry, a clear error message or a safe fallback.',
    analogy: 'An exception is a fire alarm. It travels up through the building (the call stack) until someone who knows what to do answers it. If nobody answers, everyone leaves the building (the program exits).',
    steps: [
      S('An error travels up the call stack', 'RAISE', 'Here `main` calls `load_config`, which calls `json.loads` on broken text. `json.loads` raises `JSONDecodeError`. Python looks for a matching `except` in `load_config`, then in `main`. With none, the program stops and prints the traceback.', {
        ents: {
          main: blk(...xy(-180, 60), { w: 3, d: 2, h: 14, color: 'slab', label: 'main()', icon: 'code' }),
          cfg: blk(...xy(0, 0), { w: 3, d: 2, h: 14, color: 'slab', label: 'load_config()', icon: 'code' }),
          js: blk(...xy(180, -60), { w: 3, d: 2, h: 14, color: 'red', label: 'json.loads()', icon: 'bug' }),
        },
        links: { a: ln('main', 'cfg'), b: ln('cfg', 'js') },
      }, { hud: [['Handlers found', 0, 'bad']], events: [pk(['b', 'a'], 'JSONDecodeError', { c: 'attack', back: true, sq: true }), note('main', 'uncaught: program exits', { hold: 2000 })] }),
      S('Reading a traceback', 'DEBUG', 'A traceback lists the calls from the outside in. The last lines name the exception type and message, and the line just above shows exactly where it was raised. Read it from the bottom up.', {
        ents: { tb: card(0, -10, 'traceback', ['Traceback (most recent call last):', '  File "app.py", line 12, in main', '    cfg = load_config("cfg.json")', '  File "app.py", line 5, in load_config', '    return json.loads(text)', { t: 'json.decoder.JSONDecodeError: Expecting', c: 'r', b: true }, { t: "  ',' delimiter: line 3 column 5", c: 'r', b: true }], { tone: 'paper' }) },
      }, { hud: [['Read from', 'bottom']] }),
      S('Catch what you expect', 'HANDLE', 'Wrap the risky call in `try` and catch the specific exception you can handle. Now the error stops at `load_config`, which returns default settings and logs a warning. Other errors still surface, which is what you want.', {
        ents: {
          tb: null,
          cfg: blk(...xy(0, 0), { w: 3, d: 2, h: 14, color: 'green', label: 'load_config()  try/except', icon: 'shield' }),
          code: card(250, 90, 'handler', ['try:', '    return json.loads(text)', 'except json.JSONDecodeError as e:', '    log.warning("bad config: %s", e)', '    return DEFAULTS'], { tone: 'green' }),
        },
      }, { hud: [['Handlers found', 1, 'good'], ['Program', 'keeps running', 'good']], events: [pk('b', 'JSONDecodeError', { c: 'attack', back: true, sq: true }), pulse('cfg', 'ok'), pk('a', 'DEFAULTS', { c: 'response', back: true })] }),
      S('else and finally', 'CLEANUP', '`else` runs only if no exception happened, which keeps the success path separate from the risky call. `finally` always runs, error or not, so it is the place to release resources such as files, locks or connections.', {
        ents: {
          main: null, js: null, cfg: null,
          code: card(-100, 0, 'full form', ['try:', '    resp = client.call(prompt)', 'except TimeoutError:', '    resp = None', 'else:', '    cache.save(prompt, resp)', 'finally:', '    metrics.record("llm_call")'], { tone: 'paper' }),
          flow: { type: 'table', at: [220, 0], title: 'what runs', cols: ['case', 'except', 'else', 'finally'], rows: [['success', 'no', 'yes', 'yes'], ['timeout', 'yes', 'no', 'yes'], ['other error', 'no', 'no', 'yes']], hl: { 2: 'r' } },
        },
        links: { a: null, b: null },
      }, { hud: [['finally', 'always runs', 'good']] }),
      S('Raise your own, specific errors', 'DESIGN', 'Your code can `raise` exceptions too. A custom class such as `class ProviderError(Exception)` lets callers catch your failures precisely. Avoid bare `except:` or catching `Exception` silently: it hides real bugs.', {
        ents: {
          code: card(-140, 0, 'custom exception', ['class ProviderError(Exception):', '    """Model provider returned an error."""', '', 'if resp.status >= 500:', '    raise ProviderError(resp.text)'], { tone: 'paper' }),
          bad: card(200, 0, 'avoid', [{ t: 'try:', s: false }, '    risky()', { t: 'except:', c: 'r', b: true }, { t: '    pass   # hides every bug', c: 'r' }], { tone: 'red' }),
          flow: null,
        },
      }, { hud: [['Silent failures', 0, 'good']], callout: { kind: 'warn', text: 'A bare `except: pass` also swallows `KeyboardInterrupt` and typos like `NameError`, so bugs vanish instead of being fixed.' } }),
    ],
    examples: [
      'Catching `httpx.TimeoutException` around an LLM API call and retrying with backoff, while letting authentication errors fail fast.',
      'Catching `json.JSONDecodeError` when parsing model output and asking the model to fix its format.',
      'Using `finally` (or a `with` block) to close a database connection even when a query fails.',
    ],
    code: { lang: 'python', title: 'parse model output safely', src: `
import json, logging
log = logging.getLogger(__name__)

class BadModelOutput(Exception):
    pass

def parse_answer(raw: str) -> dict:
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        raise BadModelOutput(f"not JSON: {e}") from e
    if "answer" not in data:
        raise BadModelOutput("missing 'answer' field")
    return data

try:
    result = parse_answer('{"answer": "42"}')
except BadModelOutput as e:
    log.warning("retrying: %s", e)`, caption: '`raise ... from e` keeps the original error attached, so the traceback shows both causes.' },
    details: [
      'Exceptions form a hierarchy. Catching a parent such as `OSError` also catches `FileNotFoundError` and `PermissionError`.',
      'Order matters: put specific `except` clauses before general ones.',
      'Python 3.11 added `ExceptionGroup` and `except*` for handling several errors raised together, for example from concurrent tasks.',
      'Prefer "ask forgiveness" (`try` then handle) over long chains of pre-checks when the check and the action could race.',
    ],
    myths: [
      ['"Catching Exception everywhere makes code robust."', 'It makes failures invisible. Catch the errors you can actually handle and let the rest surface where they can be logged and fixed.'],
      ['"finally only runs if there was an error."', 'It runs in every case: success, handled error, unhandled error and even a `return` inside `try`.'],
    ],
    recap: ['Unhandled exceptions travel up the call stack and stop the program.', 'Catch specific exceptions where you can recover; use else for success-only work and finally for cleanup.', 'Raise custom exceptions so callers can react precisely.'],
    quiz: [
      Q('Which block runs whether or not an exception happened?', ['except', 'else', 'finally', 'raise'], 2, '`finally` always runs, which makes it the place for cleanup. `else` runs only when the `try` block finished without an exception.'),
      Q('Why is `except: pass` dangerous?', ['It is slower than other handlers', 'It hides every error, including bugs and interrupts', 'It only catches syntax errors', 'It re-raises the error twice'], 1, 'A bare except catches everything, including typos (`NameError`) and Ctrl+C (`KeyboardInterrupt`). With `pass`, the problem disappears silently instead of being reported.'),
      Q('In a traceback, where is the most useful information usually found?', ['The first line', 'The last lines: the exception type, message and the line that raised it', 'The middle of the stack', 'The file names only'], 1, 'Python prints the most recent call last. The final lines show what went wrong and where, so read tracebacks from the bottom up.'),
    ],
    refs: ['py-errors', 'py-tutorial'],
  },
  {
    id: 'p1-1-type-hints-and-static-type-checking', minutes: 13, level: 'Beginner',
    summary: 'Annotate what types your functions expect and return, then let a checker such as mypy find mistakes before the code runs.',
    keywords: ['type hints', 'annotations', 'mypy', 'pyright', 'Optional', 'list[str]', 'Union', 'static analysis'],
    goals: ['Read and write type annotations', 'Explain what a static type checker does', 'Use Optional and union types', 'Know that hints are not enforced at runtime'],
    what: '**Type hints** are annotations such as `def embed(text: str) -> list[float]` that state what types a function expects and returns. Python itself ignores them at runtime. A **static type checker** such as mypy or Pyright reads them and reports mismatches without running the program.',
    why: 'Data in AI code changes shape constantly: a list of strings becomes a list of dicts, a value becomes optional. Type hints document those shapes in the code itself, let editors autocomplete correctly, and let a checker catch a whole class of bugs during development instead of in production.',
    analogy: 'Type hints are labels on electrical plugs. The socket does not physically stop you from forcing the wrong plug in (Python does not enforce them), but the label and an inspector (the type checker) stop most mistakes before anyone flips the switch.',
    steps: [
      S('Annotate inputs and outputs', 'BASICS', 'Parameters get `name: type` and the return type follows `->`. Built-in collections take the item type in brackets: `list[str]`, `dict[str, float]`. These forms work on Python 3.9 and later.', {
        ents: { sig: card(0, 0, 'annotated function', ['def top_k(scores: dict[str, float],', '          k: int = 3) -> list[str]:', '    ranked = sorted(scores, key=scores.get,', '                    reverse=True)', '    return ranked[:k]'], { tone: 'paper' }) },
      }, { hud: [['Annotated params', 2], ['Return type', 'list[str]']] }),
      S('A checker reads code without running it', 'CHECK', 'Run `mypy app/` or let your editor run Pyright. The checker follows values through the code. Here a caller passes a list where a dict is expected, and the checker reports it before any test runs.', {
        ents: {
          sig: card(-200, -30, 'caller.py', ['scores = [0.9, 0.4]', { t: 'best = top_k(scores)', bg: 'r' }], { tone: 'paper' }),
          chk: blk(...xy(40, 0), { w: 3, d: 2.4, h: 20, color: 'purple', label: 'mypy', icon: 'search' }),
          out: card(250, 60, 'report', [{ t: 'error: Argument 1 to "top_k" has', c: 'r' }, { t: 'incompatible type "list[float]";', c: 'r' }, { t: 'expected "dict[str, float]"', c: 'r' }], { tone: 'red' }),
        },
        links: { a: ln('sig', 'chk', { label: 'reads' }), b: ln('chk', 'out') },
      }, { hud: [['Errors found', 1, 'bad'], ['Code executed', 'no']], events: [pk('a', 'source', { c: 'message' }), pk('b', '1 error', { c: 'attack' })] }),
      S('Optional and union types', 'TYPES', 'A value that might be missing is `str | None` (or `Optional[str]`). The checker then forces you to handle `None` before using it as a string, which prevents the classic "NoneType has no attribute" crash.', {
        ents: {
          sig: card(-150, 0, 'optional value', ['def find_user(uid: int) -> User | None:', '    ...', '', 'u = find_user(7)', { t: 'print(u.email)   # error: may be None', c: 'r' }, 'if u is not None:', { t: '    print(u.email)  # ok', c: 'g' }], { tone: 'paper' }),
          chk: null, out: null,
          types: { type: 'table', at: [230, 0], title: 'common hints', cols: ['hint', 'meaning'], rows: [['int | None', 'int or missing'], ['list[str]', 'list of strings'], ['dict[str, Any]', 'JSON-like object'], ['Callable[[str], int]', 'function str -> int'], ['Literal["a","b"]', 'one of two strings']] },
        },
        links: { a: null, b: null },
      }, { hud: [['None checks', 'enforced', 'good']] }),
      S('Hints are not checked at runtime', 'LIMITS', 'Python happily runs `top_k([0.9])` if you skip the checker. Hints only help if a tool reads them. When data comes from outside (an API, a model, a file), validate it at runtime with a library such as Pydantic.', {
        ents: {
          sig: card(-160, 0, 'runtime', ['>>> def f(x: int) -> int: return x * 2', '>>> f("ab")', { t: "'abab'   # no error raised", c: 'o', b: true }], { tone: 'amber' }),
          types: null,
          tip: card(200, 0, 'boundary', ['outside data -> validate (Pydantic)', 'inside code  -> type check (mypy)'], { tone: 'green' }),
        },
      }, { hud: [['Runtime enforcement', 'none', 'warn']] }),
    ],
    examples: [
      'Annotating an LLM wrapper as `def complete(messages: list[Message]) -> Completion` so every caller sees the exact shape.',
      'Running mypy in continuous integration so a refactor that changes a return type fails the build before it ships.',
      'Using `TypedDict` to describe the dict a JSON API returns when you are not ready to switch to classes.',
    ],
    code: { lang: 'python', title: 'typed helper', src: `
from typing import Literal

Role = Literal["system", "user", "assistant"]

def message(role: Role, content: str) -> dict[str, str]:
    return {"role": role, "content": content}

def last_answer(history: list[dict[str, str]]) -> str | None:
    for m in reversed(history):
        if m["role"] == "assistant":
            return m["content"]
    return None

msgs = [message("user", "Hi"), message("assistant", "Hello!")]
reply = last_answer(msgs)
if reply is not None:
    print(reply.upper())
# message("bot", "x")  -> mypy: Argument 1 has incompatible type "Literal['bot']"`, caption: 'Run `mypy file.py` to check. At runtime the code behaves the same with or without hints.' },
    details: [
      'The syntax `X | Y` for unions works in annotations from Python 3.10; older code uses `Optional[X]` and `Union[X, Y]` from `typing`.',
      '`Any` switches checking off for a value. Use it sparingly, because it silently spreads.',
      'Gradual typing means you can add hints to one module at a time; unannotated code is mostly left alone by default.',
      'mypy and Pyright are the most widely used checkers; editors like VS Code use Pyright through the Pylance extension.',
    ],
    myths: [
      ['"Type hints make Python faster."', 'Standard CPython ignores them when executing. They improve tooling and correctness, not speed.'],
      ['"If mypy passes, the data is valid."', 'mypy checks your code\'s logic, not the JSON a model or API sends at runtime. Validate external data separately.'],
    ],
    recap: ['Hints document the expected shape of data in the code itself.', 'Static checkers find type mistakes without running the program.', 'Hints are not enforced at runtime; validate external data separately.'],
    quiz: [
      Q('What happens when you call `def f(x: int)` with a string and do not run a type checker?', ['Python raises TypeError immediately', 'The call runs normally; hints are not enforced', 'Python converts the string to int', 'The program refuses to start'], 1, 'Standard Python treats annotations as metadata. Only tools like mypy or Pyright act on them; runtime validation needs a library such as Pydantic.'),
      Q('Which annotation says a function may return a string or nothing?', ['str', 'list[str]', 'str | None', 'Any'], 2, '`str | None` (or `Optional[str]`) tells readers and the checker that `None` is a possible return value, so callers must handle it.'),
    ],
    refs: ['py-typing', 'pep-484', 'mypy'],
  },
  {
    id: 'p1-1-dataclasses-and-pydantic', minutes: 14, level: 'Beginner',
    summary: 'Two ways to define structured records: dataclasses for plain internal data and Pydantic models for validated external data.',
    keywords: ['dataclass', 'pydantic', 'BaseModel', 'validation', 'field', 'model_validate', 'JSON schema', 'frozen'],
    goals: ['Define a record with @dataclass', 'Validate input with a Pydantic model', 'Explain coercion versus strict validation', 'Choose between them'],
    what: 'A **dataclass** is a class whose `__init__`, `__repr__` and comparison methods are written for you from its annotated fields. A **Pydantic model** looks similar but also **validates** and converts incoming data at runtime, and can produce a JSON Schema describing itself.',
    why: 'AI applications pass structured data everywhere: requests, tool arguments, model outputs, configuration. Dataclasses remove boilerplate for data you create yourself. Pydantic protects the boundary where untrusted data arrives, turning a malformed payload into a clear error instead of a crash three functions later.',
    analogy: 'A dataclass is a labelled form you fill in yourself. A Pydantic model is the same form handed to a strict clerk who checks every field, fixes harmless formatting (such as "42" written as text) and rejects the form if something is truly wrong.',
    steps: [
      S('A dataclass writes the boilerplate', 'DATACLASS', 'Decorating a class with `@dataclass` and listing typed fields gives you an `__init__`, a readable `__repr__` and `==` comparison for free. It does not check the types you pass in.', {
        ents: {
          src: card(-170, 0, '@dataclass', ['@dataclass', 'class Chunk:', '    doc_id: str', '    text: str', '    score: float = 0.0'], { tone: 'paper' }),
          gen: card(170, 0, 'generated for you', ['__init__(doc_id, text, score=0.0)', '__repr__ -> Chunk(doc_id=...)', '__eq__   -> compare fields'], { tone: 'green' }),
        },
        links: { g: ln('src', 'gen', { label: 'decorator' }) },
      }, { hud: [['Lines you wrote', 5], ['Validation', 'none', 'warn']] }),
      S('Untrusted data arrives', 'BOUNDARY', 'A web request or a model response delivers JSON. Some fields are the wrong type, one is missing. A dataclass would accept whatever it is given. This is where you need validation.', {
        ents: {
          src: null, gen: null,
          user: usr(...xy(-240, 10), { label: 'client', icon: 'user' }),
          api: srv(...xy(0, 0), { n: 2, label: 'your API', icon: 'server' }),
          payload: card(-120, -110, 'incoming JSON', ['{"doc_id": 17,', ' "text": "refund policy",', ' "score": "0.82"}'], { tone: 'amber' }),
        },
        links: { r: ln('user', 'api') },
      }, { hud: [['Wrong types', 2, 'warn']], events: [pk('r', 'POST /chunks', { c: 'request', lines: ['doc_id: 17', 'score: "0.82"'] })] }),
      S('Pydantic validates and converts', 'VALIDATE', 'Declare `class Chunk(BaseModel)` with the same fields. `Chunk.model_validate(data)` checks each field. In the default mode, the string `"0.82"` is converted to a float. The integer `17` for a `str` field is rejected, because Pydantic v2 does not turn numbers into strings unless you ask it to.', {
        ents: {
          user: null, payload: null,
          model: card(-180, 0, 'BaseModel', ['class Chunk(BaseModel):', '    doc_id: str', '    text: str', '    score: float = 0.0'], { tone: 'violet' }),
          api: srv(...xy(40, 0), { n: 2, label: 'validator', icon: 'shield' }),
          res: { type: 'table', at: [270, 0], title: 'result per field', cols: ['field', 'input', 'outcome'], rows: [['doc_id', '17', 'error: str expected'], ['text', '"refund policy"', 'ok'], ['score', '"0.82"', 'ok -> 0.82']], hl: { 0: 'r', 2: 'g' } },
        },
        links: { r: null, v: ln('model', 'api', { style: 'dashed' }), o: ln('api', 'res') },
      }, { hud: [['Errors', 1, 'bad'], ['Converted', 1, 'good']], events: [pk('o', 'ValidationError', { c: 'attack' })] }),
      S('Errors say exactly what is wrong', 'FEEDBACK', 'A `ValidationError` lists every failing field with its location and reason. An API can return that as a 422 response, and an LLM pipeline can send it back to the model to correct its output.', {
        ents: {
          model: null, res: null,
          err: card(-100, 0, 'ValidationError', ['1 validation error for Chunk', 'doc_id', { t: '  Input should be a valid string', c: 'r' }, "  [type=string_type, input_value=17]"], { tone: 'red' }),
          api: null,
          fix: card(230, 0, 'next steps', ['API: return 422 with this detail', 'LLM output: ask model to fix JSON', 'Logs: record field + reason'], { tone: 'green' }),
        },
        links: { v: null, o: null },
      }, { hud: [['Silent bad data', 0, 'good']] }),
      S('Which one to use', 'DESIGN', 'Use a dataclass for internal records you construct yourself and trust. Use a Pydantic model at boundaries: API requests and responses, configuration files, tool arguments and structured model outputs. Pydantic can also emit a JSON Schema with `model_json_schema()`.', {
        ents: {
          err: null, fix: null,
          cmp: { type: 'table', at: [0, 0], title: 'dataclass vs Pydantic', cols: ['', 'dataclass', 'Pydantic BaseModel'], rows: [['Standard library', 'yes', 'no (install)'], ['Runtime validation', 'no', 'yes'], ['Type conversion', 'no', 'yes (configurable)'], ['JSON Schema', 'no', 'yes'], ['Best for', 'internal data', 'external data']] },
        },
      }, { hud: [['Rule', 'validate at the edges']] }),
    ],
    examples: [
      'FastAPI uses Pydantic models to validate request bodies and to generate API documentation automatically.',
      'A tool-calling agent defines each tool\'s arguments as a Pydantic model, sends its JSON Schema to the LLM and validates the arguments the model returns.',
      'A dataclass `EvalResult(question, expected, got, passed)` collects rows in an evaluation script.',
    ],
    code: { lang: 'python', title: 'dataclass and Pydantic side by side', src: `
from dataclasses import dataclass
from pydantic import BaseModel, Field, ValidationError

@dataclass(frozen=True)          # frozen: fields cannot be reassigned
class EvalRow:
    question: str
    passed: bool

class ToolArgs(BaseModel):
    city: str
    days: int = Field(ge=1, le=7)   # must be 1..7

print(EvalRow("2+2?", True))
print(ToolArgs.model_validate({"city": "Oslo", "days": "3"}))  # days -> 3

try:
    ToolArgs.model_validate({"city": "Oslo", "days": 30})
except ValidationError as e:
    print(e.errors()[0]["msg"])   # Input should be less than or equal to 7

print(ToolArgs.model_json_schema()["properties"]["days"])`, caption: 'Pydantic v2 method names start with `model_` (`model_validate`, `model_dump`, `model_json_schema`).' },
    details: [
      'Pydantic v2 is the current major version; v1 methods such as `parse_obj` and `.dict()` were renamed to `model_validate` and `model_dump`.',
      'Pydantic has a strict mode that disables conversions, useful when "3" should not count as 3.',
      'Dataclasses support `frozen=True` (immutable), `field(default_factory=list)` for safe mutable defaults and `slots=True` for lower memory use (Python 3.10+).',
      'Validation costs time. For hot inner loops with trusted data, plain dataclasses or tuples are faster.',
    ],
    myths: [
      ['"Type hints on a dataclass validate the data."', 'Dataclasses store whatever you pass. Only a validation library such as Pydantic checks values at runtime.'],
      ['"Pydantic always rejects the wrong type."', 'By default it converts values when the conversion is safe and unambiguous, such as "3" to 3 for an int field. Use strict mode if you want no conversion.'],
    ],
    recap: ['Dataclasses remove boilerplate for trusted internal records.', 'Pydantic validates and converts external data and reports precise errors.', 'Validate at the boundaries of your system.'],
    quiz: [
      Q('An LLM returns JSON for tool arguments. What should check it before the tool runs?', ['A dataclass', 'A Pydantic model', 'A type hint on the tool function', 'Nothing; models return valid JSON'], 1, 'Model output is untrusted external data. A Pydantic model validates each field at runtime and raises a clear error that can be logged or sent back to the model.'),
      Q('In default (lax) mode, what does a Pydantic model do with `"5"` for an `int` field?', ['Rejects it', 'Converts it to 5', 'Stores the string unchanged', 'Raises a SyntaxError'], 1, 'Lax mode converts values when the conversion is unambiguous, so the string "5" becomes the integer 5. Strict mode would reject it.'),
    ],
    refs: ['py-dataclasses', 'pydantic'],
  },
  {
    id: 'p1-1-iterators-and-generators', minutes: 13, level: 'Intermediate',
    summary: 'Produce values one at a time instead of building huge lists, which keeps memory flat when processing large datasets.',
    keywords: ['iterator', 'generator', 'yield', 'lazy evaluation', '__next__', 'StopIteration', 'itertools', 'streaming'],
    goals: ['Explain the iterator protocol', 'Write a generator with yield', 'See why lazy processing saves memory', 'Chain generators into a pipeline'],
    what: 'An **iterator** is an object that hands out values one at a time through `next()` until it raises `StopIteration`. A **generator** is the easiest way to write one: a function that uses `yield` to produce each value and pauses between them.',
    why: 'Datasets for AI work are often larger than memory: millions of documents, log lines or training examples. Building a full list first can exhaust RAM. Generators produce one item when asked, so a pipeline can read, clean and embed documents with memory use that stays flat.',
    analogy: 'A list is a printed phone book: everything exists at once. A generator is a person reading the entries aloud on request. They only remember where they stopped, not every entry.',
    steps: [
      S('A for loop calls next() for you', 'PROTOCOL', '`for x in items` first calls `iter(items)` to get an iterator, then calls `next()` on it repeatedly. Each call returns the next value. When the iterator is exhausted, it raises `StopIteration` and the loop ends quietly.', {
        ents: {
          src: toks(-120, 0, [{ t: '"a"', c: 'b' }, { t: '"b"' }, { t: '"c"' }], { title: 'iterator' }),
          loop: blk(...xy(140, 0), { w: 3, d: 2.4, h: 18, color: 'blue', label: 'for x in ...', icon: 'replay' }),
        },
        links: { n: ln('loop', 'src', { label: 'next()' }) },
      }, { hud: [['Values given', 0]], events: [pk('n', '"a"', { c: 'response', back: true, quick: true }), set({ src: { items: [{ t: '"a"', o: 0.3 }, { t: '"b"', c: 'b' }, { t: '"c"' }] } }), pk('n', '"b"', { c: 'response', back: true, quick: true }), set({ src: { items: [{ t: '"a"', o: 0.3 }, { t: '"b"', o: 0.3 }, { t: '"c"', c: 'b' }] } }), pk('n', '"c"', { c: 'response', back: true, quick: true }), pk('n', 'StopIteration', { c: 'attack', back: true, quick: true })] }),
      S('yield pauses a function', 'GENERATOR', 'A function containing `yield` returns a generator object instead of running. Each `next()` runs the body until the next `yield`, hands out that value and freezes. Local variables survive between calls.', {
        ents: {
          src: card(-160, 0, 'generator function', ['def read_lines(path):', '    with open(path) as f:', '        for line in f:', { t: '            yield line.strip()', bg: 'y' }], { tone: 'paper' }),
          loop: blk(...xy(160, 0), { w: 3, d: 2.4, h: 18, color: 'purple', label: 'gen = read_lines(...)', icon: 'replay' }),
        },
        links: { n: ln('loop', 'src', { label: 'next(gen)' }) },
      }, { hud: [['State kept', 'line position']], events: [pk('n', 'line 1', { c: 'response', back: true }), note('src', 'paused at yield', { hold: 1600 })] }),
      S('Lists build everything first', 'MEMORY', 'A list comprehension over a 10 GB file creates every element before you use the first one. Memory grows with the data. With a generator, only one line exists at a time.', {
        ents: {
          src: null, loop: null,
          m: meter(0, 0, [{ l: 'list: [l for l in f]', v: 0.95, vl: '~10 GB', c: 'r' }, { l: 'generator: (l for l in f)', v: 0.04, vl: 'one line', c: 'g' }], { title: 'memory while reading a 10 GB file', w: 340 }),
        },
        links: { n: null },
      }, { hud: [['Peak memory', 'flat', 'good']] }),
      S('Chain generators into a pipeline', 'PIPELINE', 'Generators can feed generators: read lines, drop empty ones, cut them into chunks, then batch them for embedding. Nothing runs until the final consumer asks for an item, and then each item flows through every stage.', {
        ents: {
          m: null,
          r: blk(...xy(-240, 0), { w: 2.4, d: 2, h: 14, color: 'slab', label: 'read_lines', icon: 'file' }),
          f: blk(...xy(-80, 0), { w: 2.4, d: 2, h: 14, color: 'yellow', label: 'skip_empty', icon: 'search' }),
          c: blk(...xy(80, 0), { w: 2.4, d: 2, h: 14, color: 'orange', label: 'chunk', icon: 'layers' }),
          b: blk(...xy(240, 0), { w: 2.4, d: 2, h: 14, color: 'green', label: 'batch(32)', icon: 'queue' }),
        },
        links: { l1: ln('r', 'f'), l2: ln('f', 'c'), l3: ln('c', 'b') },
        flows: [{ route: ['l1', 'l2', 'l3'], kind: 'message', rate: 1.2 }],
      }, { hud: [['Items in memory', '~1 per stage', 'good']] }),
    ],
    examples: [
      'Streaming a large JSONL training file line by line and yielding parsed examples.',
      'Batching documents into groups of 64 for an embedding API with a small generator.',
      'Many SDKs return streamed LLM output as an iterator of chunks that you loop over as they arrive.',
    ],
    code: { lang: 'python', title: 'a lazy document pipeline', src: `
import json
from itertools import islice

def read_jsonl(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            if line.strip():
                yield json.loads(line)

def texts(records):
    for r in records:
        yield r["text"]

def batched(items, size):
    it = iter(items)
    while batch := list(islice(it, size)):
        yield batch

for batch in batched(texts(read_jsonl("docs.jsonl")), 64):
    vectors = embed(batch)      # one batch in memory at a time`, caption: 'Python 3.12 also ships `itertools.batched(iterable, n)`, which does the same job as the helper above.' },
    details: [
      'A generator can be consumed only once. Iterating a second time yields nothing; create a new generator instead.',
      'Generator expressions use parentheses: `(x * 2 for x in data)`.',
      '`yield from other_gen` delegates to another generator.',
      'Generators trade random access for memory: you cannot ask a generator for item 500 without producing items 0 to 499.',
    ],
    myths: [
      ['"Generators are faster than lists."', 'They mostly save memory and can start producing results sooner. Raw speed is often similar or slightly slower.'],
      ['"I can loop over a generator twice."', 'After the first full pass it is exhausted. Store the results in a list if you need them again.'],
    ],
    recap: ['Iterators hand out values one at a time through next().', 'Generators use yield to pause and resume, keeping memory flat.', 'Chained generators form lazy pipelines for large data.'],
    quiz: [
      Q('What happens the second time you loop over the same exhausted generator?', ['It restarts from the beginning', 'It yields nothing', 'It raises a TypeError', 'It yields the values in reverse'], 1, 'A generator keeps only its current position. Once it has raised StopIteration, further loops get no values. Create a new generator to iterate again.'),
      Q('Why is a generator a good fit for embedding a 20 GB corpus?', ['It makes the embedding model faster', 'Only the current item or batch needs to be in memory', 'It compresses the text automatically', 'It runs on the GPU'], 1, 'Generators produce items on demand, so memory use stays roughly constant no matter how large the corpus is.'),
    ],
    refs: ['py-functional', 'py-tutorial'],
  },
  {
    id: 'p1-1-decorators-and-context-managers', minutes: 14, level: 'Intermediate',
    summary: 'Decorators wrap functions with extra behaviour; context managers guarantee setup and cleanup around a block of code.',
    keywords: ['decorator', '@', 'functools.wraps', 'with', '__enter__', '__exit__', 'contextmanager', 'retry', 'timing'],
    goals: ['Explain what @decorator does', 'Write a timing or retry decorator', 'Use with to guarantee cleanup', 'Write a context manager with contextlib'],
    what: 'A **decorator** is a function that takes a function and returns a new function that adds behaviour before or after the original, such as timing, caching or retrying. A **context manager** is an object used with `with` that runs setup code on entry and cleanup code on exit, even if an error occurs.',
    why: 'Cross-cutting concerns like logging, retries, timing and caching would otherwise be copy-pasted into every function. Resources like files, locks, database connections and GPU memory must be released reliably. Decorators and context managers keep that logic in one place and make correct behaviour the default.',
    analogy: 'A decorator is gift wrapping: the present inside is unchanged, but everyone who receives it first goes through the wrapping. A context manager is a hotel key card: you get access on entry and the door locks behind you on exit, whether you leave calmly or in a hurry.',
    steps: [
      S('@ is shorthand for wrapping', 'DECORATOR', 'Writing `@timed` above `def ask(...)` means `ask = timed(ask)`. Every call to `ask` now goes through the wrapper first. The original function is still inside, unchanged.', {
        ents: {
          orig: blk(...xy(40, 0), { w: 2.6, d: 2.2, h: 18, color: 'blue', label: 'ask()', icon: 'brain' }),
          wrap: card(-200, 0, 'definition', ['@timed', 'def ask(prompt): ...', '', '# same as:', 'ask = timed(ask)'], { tone: 'paper' }),
        },
      }, { hud: [['Wrappers', 0]], events: [set({ orig: { color: 'purple', label: 'timed(ask())', icon: 'clock' } })] }),
      S('The wrapper runs around each call', 'CALL', 'The wrapper records the start time, calls the original with the same arguments, records the end time and logs the difference. Callers notice nothing except the log line.', {
        ents: {
          wrap: card(-210, 0, 'def timed(fn)', ['@functools.wraps(fn)', 'def wrapper(*a, **kw):', '    t0 = time.perf_counter()', '    out = fn(*a, **kw)', '    log(time.perf_counter() - t0)', '    return out', 'return wrapper'], { tone: 'paper' }),
          caller: usr(...xy(-60, -110), { label: 'caller' }),
          log: card(250, 60, 'log', ['ask took 0.84 s'], { tone: 'green', hidden: true }),
        },
        links: { c: ln('caller', 'orig', { label: 'ask("hi")' }) },
      }, { hud: [['Wrappers', 1], ['Call time', '0.84 s']], events: [pk('c', 'ask("hi")', { c: 'request', then: { set: { log: card(250, 60, 'log', ['ask took 0.84 s'], { tone: 'green' }) } } }), pk('c', 'answer', { c: 'response', back: true })] }),
      S('A retry decorator', 'PRACTICE', 'Network calls fail transiently. A `@retry(times=3)` decorator catches the error, waits and calls again. The first attempt here times out, the second succeeds, and the caller only sees the success.', {
        ents: {
          wrap: null, log: null,
          api: cld(...xy(220, -20), { label: 'model API', icon: 'cloud' }),
          orig: blk(...xy(0, 0), { w: 2.6, d: 2.2, h: 18, color: 'yellow', label: 'retry(ask())', icon: 'replay' }),
        },
        links: { c: ln('caller', 'orig'), a: ln('orig', 'api') },
      }, { hud: [['Attempts', 2], ['Result', 'success', 'good']], events: [pk('a', 'try 1', { c: 'request', lost: 0 }), pk('a', 'try 2', { c: 'request' }), pk('a', '200 OK', { c: 'response', back: true }), pk('c', 'answer', { c: 'response', back: true })] }),
      S('with guarantees cleanup', 'CONTEXT', '`with open(path) as f:` calls the file object\'s `__enter__` on entry and `__exit__` on exit. The file is closed whether the block finishes normally or raises halfway through.', {
        ents: {
          caller: null, api: null, orig: null,
          code: card(-170, 0, 'with block', ['with open("data.jsonl") as f:', '    for line in f:', '        process(line)', '# f is closed here, always'], { tone: 'paper' }),
          seq: { type: 'table', at: [190, 0], title: 'what Python calls', cols: ['moment', 'call'], rows: [['enter block', 'f.__enter__()'], ['body raises', 'f.__exit__(err...)'], ['body ends', 'f.__exit__(None...)']], hl: { 1: 'r', 2: 'g' } },
        },
        links: { c: null, a: null },
      }, { hud: [['Leaked handles', 0, 'good']] }),
      S('Write one with @contextmanager', 'CONTEXT', '`contextlib.contextmanager` turns a generator into a context manager: code before `yield` is setup, code after it (inside `finally`) is cleanup. This one times any block of code.', {
        ents: {
          code: card(-150, 0, 'contextlib', ['@contextmanager', 'def timer(name):', '    t0 = time.perf_counter()', '    try:', '        yield', '    finally:', '        log(name, time.perf_counter() - t0)'], { tone: 'paper' }),
          seq: card(190, 0, 'usage', ['with timer("retrieval"):', '    hits = index.search(q)'], { tone: 'green' }),
        },
      }, { hud: [['Setup', 'before yield'], ['Cleanup', 'after yield']] }),
    ],
    examples: [
      'The `tenacity` library offers retry decorators with exponential backoff that many LLM projects use around API calls.',
      '`functools.lru_cache` is a standard decorator that caches results of an expensive pure function.',
      '`torch.no_grad()` is a context manager that switches off gradient tracking during inference.',
    ],
    code: { lang: 'python', title: 'decorator with arguments', src: `
import functools, time

def retry(times: int = 3, delay: float = 0.5):
    def decorate(fn):
        @functools.wraps(fn)            # keep fn's name and docstring
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except TimeoutError:
                    if attempt == times:
                        raise
                    time.sleep(delay * 2 ** (attempt - 1))   # 0.5, 1, 2 s
        return wrapper
    return decorate

@retry(times=3)
def call_model(prompt: str) -> str:
    ...`, caption: 'A decorator with arguments is a function that returns a decorator, which is why there are three nested levels.' },
    details: [
      'Always use `functools.wraps` in wrappers so the decorated function keeps its name, docstring and signature for debugging and documentation tools.',
      'Several decorators stack bottom-up: the one closest to `def` wraps first.',
      'Async functions need async-aware decorators (`async def wrapper`, `await fn(...)`) and `async with` for asynchronous context managers.',
      '`contextlib.ExitStack` manages a dynamic number of context managers.',
    ],
    myths: [
      ['"Decorators change the original function\'s code."', 'They replace the name with a new function that calls the original. The original function object is untouched.'],
      ['"with is only for files."', 'Any object with `__enter__` and `__exit__` works: locks, database transactions, timers, temporary directories and more.'],
    ],
    recap: ['A decorator returns a wrapper that adds behaviour around every call.', 'Use functools.wraps to keep metadata.', 'Context managers guarantee cleanup through with, even when errors occur.'],
    quiz: [
      Q('What is `@cache` above `def f()` equivalent to?', ['f = cache', 'f = cache(f)', 'cache = f(cache)', 'f() is called once at import'], 1, 'Decorator syntax passes the function to the decorator and rebinds the name to whatever it returns.'),
      Q('When does `__exit__` of a context manager run?', ['Only when the block succeeds', 'Only when an exception is raised', 'Whenever the block is left, success or error', 'Never automatically'], 2, 'Python calls `__exit__` whenever execution leaves the `with` block, passing exception details if there was one. That is what makes cleanup reliable.'),
    ],
    refs: ['py-functools', 'py-contextlib'],
  },
  {
    id: 'p1-1-asynchronous-programming-async-await', minutes: 16, level: 'Intermediate',
    summary: 'async and await let one Python process wait on many slow network calls at the same time instead of one after another.',
    keywords: ['async', 'await', 'asyncio', 'event loop', 'coroutine', 'gather', 'TaskGroup', 'concurrency', 'I/O bound'],
    goals: ['Explain what the event loop does', 'Write and await a coroutine', 'Run calls concurrently with gather or TaskGroup', 'Know when async does not help'],
    what: '**Asynchronous programming** lets a program start a slow operation, such as an HTTP request, and do other work while it waits. In Python, `async def` defines a **coroutine**, `await` pauses it until a result is ready, and the **event loop** in `asyncio` switches between coroutines that are waiting.',
    why: 'LLM applications spend most of their time waiting: on model APIs, vector databases and web requests. Calling ten models one after another takes ten times as long as calling them together. Async lets a single server handle many users and many outbound calls without one thread per request.',
    analogy: 'A waiter does not stand at the kitchen door until one order is cooked. They take an order, hand it to the kitchen, serve another table and come back when a dish is ready. The waiter is the event loop; each table is a coroutine.',
    steps: [
      S('Sequential calls add up', 'PROBLEM', 'Three model calls that each take one second, made one after another, take three seconds. During each wait the program does nothing useful.', {
        ents: {
          app: srv(...xy(-200, 0), { n: 2, label: 'app', icon: 'server' }),
          m1: cld(...xy(120, -90), { label: 'call A' }), m2: cld(...xy(150, 0), { label: 'call B' }), m3: cld(...xy(120, 90), { label: 'call C' }),
        },
        links: { a: ln('app', 'm1'), b: ln('app', 'm2'), c: ln('app', 'm3') },
      }, { hud: [['Total time', '3.0 s', 'warn'], ['Mode', 'sequential']], events: [pk('a', 'A', { c: 'request' }), pk('b', 'B', { c: 'request' }), pk('c', 'C', { c: 'request' })] }),
      S('await hands control back to the loop', 'EVENT LOOP', 'Inside `async def`, `await client.get(url)` starts the request and pauses this coroutine. The event loop runs other ready coroutines and resumes this one when its response arrives.', {
        ents: {
          loop: blk(...xy(-200, 0), { w: 3, d: 3, h: 14, color: 'purple', label: 'event loop', icon: 'replay' }),
          app: null,
          code: card(-210, -130, 'coroutine', ['async def ask(q):', '    r = await client.post(url, json=q)', '    return r.json()'], { tone: 'paper' }),
        },
        links: { a: ln('loop', 'm1'), b: ln('loop', 'm2'), c: ln('loop', 'm3') },
      }, { hud: [['Running at once', 1], ['Waiting', 0]], events: [pk('a', 'await A', { c: 'request' }), note('loop', 'A is waiting: run something else', { hold: 1600 })] }),
      S('gather runs them concurrently', 'CONCURRENCY', '`await asyncio.gather(ask(a), ask(b), ask(c))` starts all three, then waits for all of them. Their waiting overlaps, so the total is about one second instead of three.', {}, {
        hud: [['Total time', '~1.0 s', 'good'], ['Mode', 'concurrent']],
        events: [par(pk('a', 'A', { c: 'request' }), pk('b', 'B', { c: 'request' }), pk('c', 'C', { c: 'request' })), par(pk('a', 'ok', { c: 'response', back: true }), pk('b', 'ok', { c: 'response', back: true }), pk('c', 'ok', { c: 'response', back: true }))],
      }),
      S('Timelines side by side', 'COMPARE', 'Each bar is one call. Sequentially they stack end to end; concurrently they overlap. The speed-up comes from overlapping waiting time, not from doing the computation faster.', {
        ents: {
          loop: null, m1: null, m2: null, m3: null, code: null,
          seq: { type: 'plot', at: [-150, 0], title: 'sequential (s)', w: 250, h: 150, xr: [0, 3.2], yr: [0, 4], ticks: true, gy: 1, items: { a: { k: 'line', from: [0, 3], to: [1, 3], c: 'o', w: 8 }, b: { k: 'line', from: [1, 2], to: [2, 2], c: 'b', w: 8 }, c: { k: 'line', from: [2, 1], to: [3, 1], c: 'g', w: 8 } } },
          con: { type: 'plot', at: [150, 0], title: 'concurrent (s)', w: 250, h: 150, xr: [0, 3.2], yr: [0, 4], gy: 1, items: { a: { k: 'line', from: [0, 3], to: [1, 3], c: 'o', w: 8 }, b: { k: 'line', from: [0.02, 2], to: [0.95, 2], c: 'b', w: 8 }, c: { k: 'line', from: [0.05, 1], to: [1.05, 1], c: 'g', w: 8 } } },
        },
        links: { a: null, b: null, c: null },
      }, { hud: [['Speed-up', '~3x', 'good']] }),
      S('Blocking code freezes everything', 'PITFALL', 'The event loop runs on one thread. A blocking call such as `time.sleep(2)` or a CPU-heavy loop inside a coroutine stops every other coroutine too. Use async libraries (`httpx.AsyncClient`, `asyncio.sleep`) and move heavy CPU work to a thread or process pool.', {
        ents: {
          seq: null, con: null,
          bad: card(-150, 0, 'blocks the loop', [{ t: 'time.sleep(2)', c: 'r' }, { t: 'requests.get(url)', c: 'r' }, { t: 'heavy_numpy_loop()', c: 'r' }], { tone: 'red' }),
          good: card(170, 0, 'cooperates', [{ t: 'await asyncio.sleep(2)', c: 'g' }, { t: 'await client.get(url)', c: 'g' }, { t: 'await asyncio.to_thread(work)', c: 'g' }], { tone: 'green' }),
        },
      }, { hud: [['Threads', 1], ['Blocking calls', 'avoid', 'warn']], callout: { kind: 'insight', text: 'Async helps with I/O-bound waiting. It does not make CPU-bound work faster.' } }),
    ],
    examples: [
      'An evaluation script that scores 500 test questions by calling a model with a limited number of concurrent requests (for example with `asyncio.Semaphore(10)`).',
      'A FastAPI endpoint that awaits a vector search and a user-profile lookup at the same time before calling the LLM.',
      'Streaming tokens to a browser while the model is still generating, using an async iterator.',
    ],
    code: { lang: 'python', title: 'bounded concurrency', src: `
import asyncio
import httpx

async def ask(client: httpx.AsyncClient, sem: asyncio.Semaphore, q: str) -> str:
    async with sem:                         # at most N requests in flight
        r = await client.post("https://api.example.com/v1/answer",
                              json={"q": q}, timeout=30)
        r.raise_for_status()
        return r.json()["answer"]

async def main(questions: list[str]) -> list[str]:
    sem = asyncio.Semaphore(10)
    async with httpx.AsyncClient() as client:
        async with asyncio.TaskGroup() as tg:     # Python 3.11+
            tasks = [tg.create_task(ask(client, sem, q)) for q in questions]
    return [t.result() for t in tasks]

answers = asyncio.run(main(["What is RAG?", "What is LoRA?"]))`, caption: 'The URL is illustrative. `TaskGroup` cancels the remaining tasks if one fails, which `gather` does not do by default.' },
    details: [
      'Calling an `async def` function does not run it; it returns a coroutine object that must be awaited or scheduled as a task.',
      '`asyncio.run()` starts the event loop for a script; web frameworks such as FastAPI run the loop for you.',
      'Use a semaphore or connection limits to avoid flooding a provider and hitting rate limits.',
      'Threads are another way to overlap I/O. Async is lighter for thousands of concurrent waits; threads are simpler when libraries are synchronous.',
    ],
    myths: [
      ['"async makes Python run on several cores."', 'Standard asyncio runs on one thread. It overlaps waiting; it does not parallelise computation.'],
      ['"Adding async to a function makes it non-blocking."', 'Only if the code inside awaits non-blocking operations. A blocking call inside `async def` still freezes the loop.'],
    ],
    recap: ['The event loop switches between coroutines whenever one awaits.', 'gather or TaskGroup overlap many slow I/O calls.', 'Never block the loop; use async libraries or move work to threads.'],
    quiz: [
      Q('Ten API calls each take 2 seconds. Roughly how long does `asyncio.gather` over all ten take, ignoring rate limits?', ['20 seconds', 'About 2 seconds', '0.2 seconds', 'It depends on the number of CPU cores'], 1, 'The waits overlap, so the total is close to the slowest single call. The work is I/O-bound, so core count is not the limit.'),
      Q('What does `time.sleep(5)` inside a coroutine do?', ['Pauses only that coroutine', 'Pauses the whole event loop, blocking all coroutines', 'Raises an error', 'Is automatically converted to asyncio.sleep'], 1, '`time.sleep` blocks the thread, and the event loop runs on that thread. Use `await asyncio.sleep(5)` to pause just the current coroutine.'),
    ],
    refs: ['py-asyncio'],
  },
  {
    id: 'p1-1-virtual-environments-and-dependency-management', minutes: 12, level: 'Beginner',
    summary: 'Give each project its own isolated set of packages and record exact versions so the code runs the same everywhere.',
    keywords: ['venv', 'virtual environment', 'pip', 'uv', 'requirements.txt', 'pyproject.toml', 'lock file', 'dependency conflict'],
    goals: ['Explain why projects need isolated environments', 'Create and activate a venv', 'Declare dependencies in pyproject.toml', 'Use a lock file for reproducible installs'],
    what: 'A **virtual environment** is a folder containing its own Python interpreter link and its own installed packages, separate from the system and from other projects. **Dependency management** means declaring which packages a project needs and pinning the exact versions that were tested.',
    why: 'Two projects often need different versions of the same library, for example an old and a new release of an LLM SDK. Installing everything globally makes one project break the other. Without recorded versions, the same code can work on your laptop and fail on a server a month later because a dependency released a breaking change.',
    analogy: 'A virtual environment is a separate toolbox for each job. The lock file is the packing list that says exactly which tool, which size and which brand went into that box, so a colleague can pack an identical one.',
    steps: [
      S('Global installs collide', 'PROBLEM', 'Project A needs `sdk==1.2`, project B needs `sdk==2.0`. With one shared site-packages folder only one version can be installed, so one project always breaks.', {
        ents: {
          a: doc(...xy(-200, -60), { label: 'project A', icon: 'folder' }),
          b: doc(...xy(-200, 70), { label: 'project B', icon: 'folder', color: 'blue' }),
          g: db(...xy(120, 0), { label: 'global site-packages', icon: 'db', color: 'red' }),
        },
        links: { la: ln('a', 'g', { label: 'sdk==1.2' }), lb: ln('b', 'g', { label: 'sdk==2.0', style: 'cut' }) },
      }, { hud: [['Conflicts', 1, 'bad']] }),
      S('One environment per project', 'ISOLATION', '`python -m venv .venv` creates a private environment inside the project. After activating it, `pip install` puts packages in `.venv` only. Each project gets its own versions.', {
        ents: {
          g: null,
          va: db(...xy(120, -60), { label: '.venv (A): sdk 1.2', icon: 'db', color: 'green' }),
          vb: db(...xy(120, 70), { label: '.venv (B): sdk 2.0', icon: 'db', color: 'blue' }),
        },
        links: { la: ln('a', 'va'), lb: ln('b', 'vb') },
      }, { hud: [['Conflicts', 0, 'good'], ['Environments', 2]] }),
      S('Declare what you depend on', 'DECLARE', 'List direct dependencies in `pyproject.toml` with compatible version ranges. This file describes the project: its name, Python version and the libraries it needs.', {
        ents: {
          a: null, b: null, va: null, vb: null,
          pp: card(0, 0, 'pyproject.toml', ['[project]', 'name = "support-bot"', 'requires-python = ">=3.11"', 'dependencies = [', '  "fastapi>=0.110",', '  "httpx>=0.27",', '  "pydantic>=2.6",', ']'], { tone: 'paper' }),
        },
        links: { la: null, lb: null },
      }, { hud: [['Direct deps', 3]] }),
      S('Lock the exact versions', 'REPRODUCE', 'A resolver turns those ranges into exact versions of every package, including dependencies of dependencies, and writes them to a lock file (`uv.lock`, or `requirements.txt` from `pip-compile`). Installing from the lock gives the same environment on every machine.', {
        ents: {
          pp: card(-200, 0, 'ranges', ['fastapi>=0.110', 'httpx>=0.27', 'pydantic>=2.6'], { tone: 'paper' }),
          res: blk(...xy(0, 0), { w: 3, d: 2.4, h: 18, color: 'purple', label: 'resolver', icon: 'gear' }),
          lock: card(220, 0, 'lock file (exact)', ['fastapi==0.115.6', 'starlette==0.41.3', 'httpx==0.28.1', 'pydantic==2.10.4', 'pydantic-core==2.27.2', '...'], { tone: 'green' }),
        },
        links: { r1: ln('pp', 'res'), r2: ln('res', 'lock') },
      }, { hud: [['Pinned packages', '20+'], ['Same on CI', 'yes', 'good']], events: [pk('r1', 'ranges', { c: 'message' }), pk('r2', 'exact pins', { c: 'response' })], callout: { kind: 'insight', text: 'The versions in the lock file shown here are examples of what a lock looks like, not recommendations.' } }),
      S('Same install everywhere', 'DEPLOY', 'Your laptop, CI and the Docker image all install from the same lock file. When something breaks after an update, the lock file diff shows exactly which package changed.', {
        ents: {
          pp: null, res: null,
          lock: card(-210, 0, 'uv.lock', ['exact versions', 'and hashes'], { tone: 'green' }),
          dev: laptopLike(...xy(60, -90), 'laptop'),
          ci: srv(...xy(90, 0), { n: 2, label: 'CI', icon: 'server' }),
          prod: srv(...xy(60, 90), { n: 3, label: 'Docker image', icon: 'server', color: 'dark' }),
        },
        links: { r1: null, r2: null, d1: ln('lock', 'dev'), d2: ln('lock', 'ci'), d3: ln('lock', 'prod') },
        flows: [{ route: ['d1'], kind: 'message', rate: 0.6 }, { route: ['d2'], kind: 'message', rate: 0.6 }, { route: ['d3'], kind: 'message', rate: 0.6 }],
      }, { hud: [['Environments', 3], ['Drift', 'none', 'good']] }),
    ],
    examples: [
      'Starting a new service with `uv init`, adding packages with `uv add httpx`, and committing both `pyproject.toml` and `uv.lock`.',
      'A Dockerfile that copies the lock file first and installs from it, so dependency layers are cached between builds.',
      'Upgrading one library deliberately (`uv lock --upgrade-package httpx`) and running tests before merging.',
    ],
    code: { lang: 'bash', title: 'two common workflows', src: `
# Standard library venv + pip
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt

# uv (fast resolver and installer from Astral)
uv init support-bot && cd support-bot
uv add fastapi httpx "pydantic>=2.6"   # updates pyproject.toml and uv.lock
uv run python -m app                    # runs inside the project environment
uv sync                                 # installs exactly what uv.lock says`, caption: 'Commit the lock file. Never commit the `.venv` folder itself.' },
    details: [
      '`pip freeze > requirements.txt` captures what is installed, including packages you installed by accident; tools like pip-tools or uv separate declared dependencies from the resolved lock.',
      'Pin the Python version too (for example with `requires-python` and `.python-version`), since packages ship different wheels per version.',
      'Lock files can store hashes so the installer refuses a package whose contents changed, which helps against supply-chain tampering.',
      'Conda environments also manage non-Python libraries such as CUDA toolkits, which is why some data science teams prefer them.',
    ],
    myths: [
      ['"A virtual environment is a virtual machine."', 'It only isolates Python packages. It shares the operating system, system libraries and hardware with everything else.'],
      ['"requirements.txt with loose versions is reproducible."', 'Ranges like `httpx>=0.27` resolve to whatever is newest on install day. Only exact pins (a lock) reproduce an environment.'],
    ],
    recap: ['Each project gets its own isolated environment.', 'pyproject.toml declares direct dependencies; a lock file pins every exact version.', 'Install from the lock everywhere to get identical environments.'],
    quiz: [
      Q('Why commit a lock file to the repository?', ['It makes installs faster only', 'So every machine installs the exact same versions', 'Git requires it', 'It replaces the need for tests'], 1, 'The lock file records the exact resolved versions of all packages, so CI, teammates and production reproduce the tested environment.'),
      Q('What does a Python virtual environment isolate?', ['The whole operating system', 'Installed Python packages for one project', 'GPU drivers', 'Network access'], 1, 'A venv gives a project its own site-packages directory. The OS, system libraries and drivers are shared.'),
    ],
    refs: ['py-venv', 'pyproject', 'uv', 'py-packaging'],
  },
];
function laptopLike(x, y, label) { return { type: 'laptop', x, y, label, icon: 'terminal' }; }
