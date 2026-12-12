// Phase 12, section 4: Model Context Protocol (MCP)
import { Q, S, card, ln, pk, srv, toks, tbl, xy, usr, bot, db, doc, blk, shield, lock, cld, laptop } from '../../engine/kit.js';

const MCP_SDK_NOTE = 'Tested with the MCP Python SDK (package mcp 2.3.0), which speaks protocol version 2026-07-28 by default.';

export default [
  {
    id: 'p12-4-mcp-architecture', minutes: 10, level: 'Intermediate', status: 'evolving',
    summary: 'The Model Context Protocol (MCP) is an open standard for connecting AI applications to tools and data. A host application runs one client per server; clients and servers exchange JSON-RPC 2.0 messages.',
    keywords: ['MCP', 'Model Context Protocol', 'host', 'client', 'server', 'JSON-RPC', 'protocol version'],
    goals: ['Name the three MCP roles: host, client, server', 'Describe the messages they exchange', 'Explain why each client talks to exactly one server', 'Know that the protocol is versioned by date'],
    what: '**MCP** standardises how AI applications get tools and context, so one integration works with many apps. There are three roles. The **host** is the AI application the user works in (a chat app, an IDE, an agent). Inside it, each **client** connects to exactly one **server**. A **server** offers **tools** (actions), **resources** (data) and **prompts** (templates). Messages use **JSON-RPC 2.0**: requests with an id and a method such as `tools/list` or `tools/call`, and matching results or errors. The specification is versioned by date. In version **2026-07-28** the protocol became stateless: there is no opening handshake, and every request carries its protocol version and client capabilities in a `_meta` field.',
    why: 'Before a shared protocol, every app needed its own custom integration for every tool. MCP lets a tool be built once as a server and used from any MCP host.',
    analogy: 'USB for AI tools: a laptop (host) has one port controller per device (client), and any device that speaks USB (server) can plug in.',
    steps: [
      S('Three roles', 'ROLES', 'The host is the AI app. It creates one client for each server it connects to. Here a files server runs locally and an issue tracker runs remotely.', {
        ents: {
          h: laptop(...xy(-340, 0), { label: 'host: chat app', color: 'blue' }),
          c1: blk(...xy(-80, -120), { label: 'client: files', color: 'orange' }),
          c2: blk(...xy(-80, 120), { label: 'client: issues', color: 'orange' }),
          s1: srv(...xy(240, -120), { label: 'files server (stdio)', color: 'dark' }),
          s2: cld(...xy(240, 120), { label: 'issues server (HTTP)', color: 'blue' }),
        },
        links: { hc1: ln('h', 'c1'), hc2: ln('h', 'c2'), c1s1: ln('c1', 's1'), c2s2: ln('c2', 's2') },
      }, { hud: [['Clients', '2'], ['Servers', '2']] }),
      S('JSON-RPC messages', 'MESSAGES', 'A client sends a request with an id and a method. The server answers with a result that has the same id.', {
        ents: {},
        links: {},
      }, { hud: [['Format', 'JSON-RPC 2.0']], events: [pk('c2s2', 'tools/call search (id 7)', { c: 'request' }), pk('c2s2', 'result (id 7)', { c: 'message' })] }),
      S('Every request is self-contained', 'STATELESS', 'In version 2026-07-28 there is no opening handshake. Each request carries the protocol version and client capabilities in _meta, so any server instance can handle it.', {
        ents: {
          h: null, c1: null, c2: null, s1: null, s2: null,
          t: tbl(0, 0, ['_meta key', 'value'], [['io.modelcontextprotocol/protocolVersion', '2026-07-28'], ['io.modelcontextprotocol/clientCapabilities', '{...}'], ['io.modelcontextprotocol/clientInfo', 'name and version']], { title: 'on every request' }),
        },
      }, { hud: [['Sessions', 'none']] }),
      S('Host merges tools', 'MERGE', 'Both servers offer a tool called search. The host keeps track of which client each tool came from, for example by prefixing names, before showing tools to the model.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: 'files.read_file', c: 'b' }, { t: 'files.search', c: 'b' }, { t: 'issues.search', c: 'o' }, { t: 'issues.create_issue', c: 'o' }], { title: 'tools shown to the model', maxW: 1 }),
        },
      }, { hud: [['Clash', 'search']] }),
    ],
    examples: [
      'An IDE connecting to a local Git server and a remote documentation server at the same time.',
      'A chat app using a company-built MCP server for its internal ticket system.',
      'An agent built with an SDK that loads tools from several MCP servers.',
    ],
    code: { lang: 'python', title: 'roles, merged tools and a request shape', src: `
# MCP architecture: one host, one client per server, JSON-RPC messages. Built by hand to show the shapes.
import json

host = {"name": "chat app", "clients": {
    "files":  {"server": "local files server (stdio)", "tools": ["read_file", "search"]},
    "issues": {"server": "issue tracker server (Streamable HTTP)", "tools": ["search", "create_issue"]},
}}
for cid, c in host["clients"].items():
    print(f"client '{cid}' -> {c['server']}: {c['tools']}")

# The host merges tools for the model, prefixing by client to avoid clashes (both servers have "search").
merged = [f"{cid}.{t}" for cid, c in host["clients"].items() for t in c["tools"]]
print("tools shown to the model:", merged)

# A tools/call request in protocol version 2026-07-28: each request carries version and capabilities in _meta.
request = {"jsonrpc": "2.0", "id": 7, "method": "tools/call",
           "params": {"name": "search", "arguments": {"query": "login bug"},
                      "_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28",
                                "io.modelcontextprotocol/clientCapabilities": {}}}}
print(json.dumps(request["params"]["_meta"]))
print("method:", request["method"], "| id:", request["id"], "| name:", request["params"]["name"])`, caption: 'Output: two clients and their tools, the merged tool list, and the _meta block a 2026-07-28 request carries. Plain Python dictionaries show the message shapes; no network is used.' },
    details: [
      'MCP servers run locally (usually over stdio, as a child process) or remotely (over Streamable HTTP).',
      'The host, not the server, holds the full conversation. Servers see only the requests sent to them.',
      'Earlier versions (up to 2025-11-25) began each connection with an initialize handshake; check which versions your SDKs support.',
      'MCP is evolving quickly; this lesson reflects the 2026-07-28 specification.',
    ],
    myths: [
      ['"MCP is a model or an AI service."', 'It is a protocol: a set of message formats and rules. Any model can be used by the host.'],
      ['"One client can talk to many servers."', 'Each client has a 1:1 connection with one server; the host runs many clients.'],
    ],
    recap: ['Host, clients, servers.', 'One client per server.', 'JSON-RPC 2.0 requests, versioned by date.'],
    quiz: [
      Q('Which role is the AI application the user works in?', ['Server', 'Host', 'Resource', 'Tool'], 1, 'The host is the application; it creates clients that connect to servers.'),
      Q('How many servers does one MCP client talk to?', ['Exactly one', 'Up to ten', 'All servers on the network', 'None'], 0, 'Each client keeps a one-to-one connection with a single server.'),
      Q('In version 2026-07-28, where does a request carry its protocol version?', ['In an initialize handshake', 'In the _meta field of every request', 'In a cookie', 'Nowhere'], 1, 'The handshake was removed; each request carries its version and capabilities in _meta.'),
    ],
    refs: ['mcp-architecture', 'mcp-intro', 'mcp-changelog', 'json-rpc'],
  },
  {
    id: 'p12-4-mcp-clients-and-servers', minutes: 9, level: 'Intermediate', status: 'evolving',
    summary: 'An MCP server exposes tools, resources and prompts; an MCP client connects to it, discovers what it offers and makes requests. SDKs let you build both in a few lines and test them in one process.',
    keywords: ['MCP server', 'MCP client', 'Python SDK', 'MCPServer', 'stdio', 'Streamable HTTP', 'capabilities'],
    goals: ['Build a minimal MCP server with the Python SDK', 'Connect a client and call a tool', 'Read server capabilities and info', 'Choose between stdio and Streamable HTTP'],
    what: 'An **MCP server** is a program that registers features and answers requests. With the official Python SDK (version 2), you create `MCPServer("name")` and register functions with `@server.tool()`, `@server.resource(...)` and `@server.prompt()`; the SDK builds schemas from type hints and docstrings. An **MCP client** connects with `Client(...)`, given a server URL, a command to start a local server, or, in tests, the server object itself. The client can read the server\'s **capabilities** (which features it offers) and **instructions**, then list and call features. Two standard **transports** carry messages: **stdio** (the host starts the server as a child process) and **Streamable HTTP** (a remote server at a URL).',
    why: 'Most teams both consume MCP servers and build small ones for internal systems. Knowing both sides lets you expose your own data to any MCP host and test it without a network.',
    analogy: 'A server is a shop with a sign listing what it sells. A client walks in, reads the sign, and asks for one item.',
    steps: [
      S('A small server', 'SERVER', 'MCPServer("shop") with one tool, get_order_status. The function name, type hints and docstring become the tool\'s name, input schema and description.', {
        ents: {
          f: doc(...xy(-280, 0), { label: 'get_order_status(order_id: str)', color: 'blue' }),
          s: srv(...xy(150, 0), { label: 'MCPServer "shop"', color: 'dark' }),
        },
        links: { fs: ln('f', 's') },
      }, { hud: [['Tools', '1']], events: [pk('fs', '@server.tool()', { c: 'request' })] }),
      S('Connect a client', 'CONNECT', 'A Client connects. In this test it receives the server object directly; in production it would use a URL or a stdio command.', {
        ents: {
          f: null,
          c: blk(...xy(-280, 0), { label: 'Client', color: 'orange' }),
        },
        links: { fs: null, cs: ln('c', 's') },
      }, { hud: [['Protocol', '2026-07-28']], events: [pk('cs', 'tools/call', { c: 'request' }), pk('cs', 'shipped', { c: 'message' })] }),
      S('Capabilities', 'CAPS', 'The client reads which features the server offers and its instructions, before deciding what to use.', {
        ents: {
          c: null, s: null,
          t: tbl(0, 0, ['field', 'value in the demo'], [['protocol version', '2026-07-28'], ['server name', 'shop'], ['instructions', 'Order tools for a demo shop.'], ['tools capability', 'present']], { title: 'what the client learns' }),
        },
      }, { hud: [['Discover', 'first']] }),
      S('Transports', 'TRANSPORT', 'The same server code can run over stdio for local use or Streamable HTTP for remote use. Only the connection setup changes.', {
        ents: {
          t: tbl(0, 0, ['transport', 'how it runs', 'typical use'], [['stdio', 'host starts server as a child process', 'local tools, files, dev'], ['Streamable HTTP', 'server listens at a URL', 'shared, remote, multi-user']], { title: 'two standard transports' }),
        },
      }, { hud: [['Transports', '2']] }),
    ],
    examples: [
      'Wrapping an internal orders API as an MCP server for the support team\'s chat app.',
      'Testing a server in CI by connecting a client to the server object in memory.',
      'Running the same server locally over stdio and remotely behind HTTPS.',
    ],
    code: { lang: 'python', title: 'a server and a client in one script', src: `
# MCP client and server in one script: a real MCPServer and an in-memory Client (MCP Python SDK v2).
import anyio
from mcp import Client
from mcp.server import MCPServer

server = MCPServer("shop", instructions="Order tools for a demo shop.")

@server.tool()
def get_order_status(order_id: str) -> str:
    """Look up the status of one order by id, for example A1001."""
    return {"A1001": "shipped", "A1002": "processing"}.get(order_id, "not found")

async def main():
    async with Client(server) as client:              # in a real app: Client("https://.../mcp") or a stdio command
        print("protocol version:", client.protocol_version)
        print("server:", client.server_info.name, "|", client.instructions)
        caps = client.server_capabilities
        print("server offers tools:", caps.tools is not None, "| prompts:", caps.prompts is not None)
        result = await client.call_tool("get_order_status", {"order_id": "A1001"})
        print("tools/call ->", result.content[0].text)

anyio.run(main)`, caption: `Output: the negotiated protocol version, the server name and instructions, its capabilities and the tool result "shipped". ${MCP_SDK_NOTE}` },
    details: [
      'In MCP Python SDK version 2, the high-level server class is MCPServer; version 1 called it FastMCP. Check which version your code targets.',
      'stdio servers must write only protocol messages to stdout; logs go to stderr.',
      'Remote servers should use HTTPS and, when they hold private data, the MCP authorization flow.',
    ],
    myths: [
      ['"Building an MCP server is a big project."', 'A useful server can be a few decorated functions.'],
      ['"Remote and local servers need different code."', 'The features are the same; only the transport setup differs.'],
    ],
    recap: ['Server: register tools, resources, prompts.', 'Client: connect, discover, call.', 'stdio for local, Streamable HTTP for remote.'],
    quiz: [
      Q('Where does the Python SDK get a tool\'s input schema from?', ['A separate YAML file', 'The function\'s type hints', 'The model', 'The client'], 1, 'The SDK builds the JSON Schema from the parameter type hints.'),
      Q('Which transport starts the server as a child process of the host?', ['Streamable HTTP', 'stdio', 'WebSocket', 'SMTP'], 1, 'With stdio, the host launches the server and talks to it over standard input and output.'),
    ],
    refs: ['mcp-python-sdk-docs', 'mcp-python-sdk', 'mcp-transports', 'mcp-lifecycle'],
  },
  {
    id: 'p12-4-mcp-tools', minutes: 10, level: 'Intermediate', status: 'evolving',
    summary: 'MCP tools are functions a server exposes for the model to call. Each has a name, description and input schema, may declare an output schema, and reports failures as error results the model can read and fix.',
    keywords: ['MCP tools', 'tools/list', 'tools/call', 'outputSchema', 'structuredContent', 'isError'],
    goals: ['Describe the fields of an MCP tool definition', 'Return structured output with an output schema', 'Report tool execution errors correctly', 'Know the human-in-the-loop guidance for tools'],
    what: 'A **tool** is an action the model may choose to run. A tool definition has a **name**, a **description**, an **inputSchema** (JSON Schema for the arguments) and optionally an **outputSchema** and **annotations**. Clients find tools with `tools/list` and run one with `tools/call`. A result holds **content** (text, images, links) and, when an output schema exists, **structuredContent** that matches it. Problems the model could fix, such as a bad argument value or an API failure, come back as a normal result with **isError: true**, so the model can read the message and try again. Tools are **model-controlled**, and the specification recommends that a person can always deny a tool call.',
    why: 'Tools are how agents act on the world. Clear definitions, typed outputs and readable errors decide whether the model uses a tool correctly and recovers when it fails.',
    analogy: 'A form at a service counter: the form fields are the input schema, the receipt is the structured output, and a rejected form comes back with a note saying what to fix.',
    steps: [
      S('Definition', 'DEFINE', 'get_forecast takes a city and declares an output with city, temp_c and conditions. The model sees the name, description and schemas.', {
        ents: {
          t: tbl(0, 0, ['field', 'value'], [['name', 'get_forecast'], ['description', 'Get today\'s forecast for a city.'], ['inputSchema', 'city: string (required)'], ['outputSchema', 'city, temp_c, conditions']], { title: 'tool definition' }),
        },
      }, { hud: [['Controlled by', 'model']] }),
      S('Structured result', 'RESULT', 'Calling it for Oslo returns structuredContent that matches the output schema, plus a text copy for clients that only read text.', {
        ents: {
          t: null,
          c: blk(...xy(-280, 0), { label: 'client', color: 'orange' }),
          s: srv(...xy(220, 0), { label: 'weather server', color: 'dark' }),
        },
        links: { cs: ln('c', 's') },
      }, { hud: [['isError', 'false']], events: [pk('cs', 'tools/call get_forecast', { c: 'request' }), pk('cs', '{city, temp_c: 18.5, conditions}', { c: 'message' })] }),
      S('Error result', 'ERROR', 'For "Atlantis" the tool raises a ToolError. The client gets a normal result with isError true and a message the model can act on.', {
        ents: {
          c: null, s: null,
          k: card(0, 0, 'result: isError true', ['No forecast for \'Atlantis\'.', 'Try a real city name.'], { tone: 'red' }),
        },
      }, { hud: [['isError', 'true']] }),
      S('Safety guidance', 'SAFETY', 'The specification says servers must validate inputs, apply access control and rate limits; clients should confirm sensitive operations, show inputs, use timeouts and log tool use.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['side', 'should'], [['server', 'validate inputs, access control, rate limits'], ['client', 'confirm sensitive calls, show inputs'], ['client', 'timeouts and audit logs'], ['both', 'treat annotations from unknown servers as untrusted']], { title: 'tool safety' }),
        },
      }, { hud: [['Person', 'can deny']] }),
    ],
    examples: [
      'A create_ticket tool that returns the new ticket id as structured content.',
      'A query tool that returns rows as structured content and a short text summary.',
      'A payment tool whose calls always require the user to confirm.',
    ],
    code: { lang: 'python', title: 'structured output and an error result', src: `
# MCP tools: typed inputs, structured output with an output schema, and tool execution errors.
import anyio, logging
from pydantic import BaseModel
from mcp import Client
from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
logging.disable(logging.CRITICAL)                    # the server logs failed calls to stderr; hide for a clean demo

server = MCPServer("weather")

class Forecast(BaseModel):
    city: str
    temp_c: float
    conditions: str

@server.tool()
def get_forecast(city: str) -> Forecast:
    """Get today's forecast for a city."""
    if city == "Atlantis":
        raise ToolError("No forecast for 'Atlantis'. Try a real city name.")   # becomes isError: true
    return Forecast(city=city, temp_c=18.5, conditions="partly cloudy")

async def main():
    async with Client(server) as client:
        tool = (await client.list_tools()).tools[0]
        print("output schema fields:", list(tool.output_schema["properties"]))
        ok = await client.call_tool("get_forecast", {"city": "Oslo"})
        print("structured:", ok.structured_content, "| is_error:", ok.is_error)
        bad = await client.call_tool("get_forecast", {"city": "Atlantis"})
        print("error result:", bad.is_error, "|", bad.content[0].text)

anyio.run(main)`, caption: `Output: the output schema fields, a structured forecast, and an error result for Atlantis. ${MCP_SDK_NOTE}` },
    details: [
      'In the SDK, a function\'s return type (here a Pydantic model) becomes the outputSchema automatically.',
      'Tool names should use letters, digits, underscore, hyphen and dot, and be unique within a server.',
      'Unknown tools and malformed requests are protocol errors; validation and business errors are tool execution errors with isError.',
      'Servers that need state across calls return an explicit handle (for example a basket id) that later calls pass back.',
    ],
    myths: [
      ['"A failed tool should crash the request."', 'Errors the model can fix should come back as isError results with a clear message.'],
      ['"Tool annotations prove a tool is safe."', 'The specification says to treat annotations as untrusted unless the server is trusted.'],
    ],
    recap: ['Name, description, input and output schemas.', 'structuredContent for typed results.', 'isError results for fixable failures.'],
    quiz: [
      Q('A tool call fails because the date is in the past. How should the server report it?', ['As a JSON-RPC protocol error', 'As a result with isError true and a clear message', 'By closing the connection', 'By returning an empty result'], 1, 'Business and validation errors are tool execution errors, so the model can read them and retry.'),
      Q('What must structuredContent match when an output schema is declared?', ['The input schema', 'The output schema', 'The tool name', 'Nothing'], 1, 'Servers must return structured results that conform to the declared output schema.'),
    ],
    refs: ['mcp-tools-spec', 'mcp-python-sdk-docs', 'anthropic-writing-tools'],
  },
  {
    id: 'p12-4-mcp-resources', minutes: 9, level: 'Intermediate', status: 'evolving',
    summary: 'MCP resources are read-only data a server shares, each identified by a URI. Fixed resources are listed directly; parameterised ones are described by URI templates. The host application decides how to use them.',
    keywords: ['MCP resources', 'URI', 'resource templates', 'resources/read', 'application-driven', 'context'],
    goals: ['Explain how resources differ from tools', 'Expose fixed and templated resources', 'Read a resource by URI', 'Apply resource security rules'],
    what: 'A **resource** is data a server makes available as context: a file, a database schema, a policy document. Each has a **URI**, such as `config://shop` or `file:///project/README.md`. Clients discover fixed resources with `resources/list` and parameterised ones with `resources/templates/list`, which returns **URI templates** like `policy://{name}`. `resources/read` returns the **contents**, as text or base64 binary. Resources are **application-driven**: the host decides when to include them, for example through a picker the user chooses from, rather than the model calling them like tools. Servers can also let clients subscribe to changes.',
    why: 'Not everything an agent needs is an action. Resources give the host a clean, read-only way to pull in documents and data, under the application\'s control instead of the model\'s.',
    analogy: 'A library catalogue: each book has a shelf code (URI), some codes follow a pattern you can fill in, and the librarian (host) decides which books to bring to your desk.',
    steps: [
      S('List and templates', 'LIST', 'The docs server lists one fixed resource and one template. The template stands for many policy documents.', {
        ents: {
          t: tbl(0, 0, ['kind', 'URI'], [['resource', 'config://shop'], ['template', 'policy://{name}']], { title: 'discovered' }),
        },
      }, { hud: [['Fixed', '1'], ['Templates', '1']] }),
      S('Read by URI', 'READ', 'The client fills in the template with "refunds" and reads policy://refunds. The server returns the text.', {
        ents: {
          t: null,
          c: blk(...xy(-280, 0), { label: 'client', color: 'orange' }),
          s: srv(...xy(220, 0), { label: 'docs server', color: 'dark' }),
        },
        links: { cs: ln('c', 's') },
      }, { hud: [['Method', 'resources/read']], events: [pk('cs', 'policy://refunds', { c: 'request' }), pk('cs', 'Refunds within 30 days...', { c: 'message' })] }),
      S('Who decides', 'CONTROL', 'Tools are chosen by the model. Resources are chosen by the application: the host decides which ones to put into context.', {
        ents: {
          c: null, s: null,
          t: tbl(0, 0, ['feature', 'controlled by', 'purpose'], [['tools', 'model', 'take actions'], ['resources', 'application', 'provide data as context'], ['prompts', 'user', 'start a chosen task']], { title: 'who decides' }),
        },
      }, { hud: [['Resources', 'application']] }),
      S('Security', 'RULES', 'Servers must validate URIs and prevent directory traversal for file resources. Access control decides who may read sensitive data.', {
        ents: {
          t: null,
          k: card(0, 0, 'Resource rules', ['validate every URI', 'block ../ path traversal', 'check permissions before reading', 'missing resource: error, never empty contents'], { tone: 'amber' }),
        },
      }, { hud: [['Read-only', 'yes']] }),
    ],
    examples: [
      'Exposing a database schema as a resource so the host can add it before SQL questions.',
      'Project files offered through a file:// template that the user picks from.',
      'Company policies at policy://{name} that a support app attaches to the context.',
    ],
    code: { lang: 'python', title: 'fixed resources, templates and reads', src: `
# MCP resources: read-only data identified by URIs, either fixed or from a URI template.
import anyio
from mcp import Client
from mcp.server import MCPServer

server = MCPServer("docs")
POLICIES = {"refunds": "Refunds within 30 days with receipt.", "shipping": "Ships in 2 working days."}

@server.resource("config://shop")
def shop_config() -> str:
    """Shop-wide settings."""
    return "currency=EUR; timezone=Europe/Berlin"

@server.resource("policy://{name}")
def policy(name: str) -> str:
    """One policy document by name."""
    return POLICIES[name]

async def main():
    async with Client(server) as client:
        fixed = (await client.list_resources()).resources
        print("resources:", [str(r.uri) for r in fixed])
        templates = (await client.list_resource_templates()).resource_templates
        print("templates:", [t.uri_template for t in templates])
        for uri in ["config://shop", "policy://refunds"]:
            res = await client.read_resource(uri)
            print(f"read {uri} ->", res.contents[0].text)

anyio.run(main)`, caption: `Output: the resource and template lists, then the text of config://shop and policy://refunds. ${MCP_SDK_NOTE}` },
    details: [
      'Results for list and read include cache hints in 2026-07-28 (ttlMs and cacheScope) so clients can avoid re-fetching.',
      'A missing resource returns JSON-RPC error -32602 in 2026-07-28; earlier versions used -32002.',
      'Use https:// URIs only when the client can fetch the resource from the web itself.',
    ],
    myths: [
      ['"Resources are just tools that read data."', 'They are controlled by the application and fetched by URI, not chosen by the model as actions.'],
      ['"Resource text is safe to trust."', 'Resource content can contain injected instructions; treat it as untrusted input.'],
    ],
    recap: ['Read-only data with URIs.', 'Templates for parameterised data.', 'The application decides what to include.'],
    quiz: [
      Q('Who usually decides which resources go into context?', ['The model', 'The host application', 'The server', 'The network'], 1, 'Resources are application-driven; the host chooses how to use them.'),
      Q('What is policy://{name}?', ['A tool', 'A URI template for many resources', 'A prompt', 'An error code'], 1, 'Templates describe a family of resources; the client fills in the parameter.'),
    ],
    refs: ['mcp-resources-spec', 'mcp-python-sdk-docs', 'owasp-llm-top10'],
  },
  {
    id: 'p12-4-mcp-prompts', minutes: 8, level: 'Beginner', status: 'evolving',
    summary: 'MCP prompts are reusable message templates a server offers, with named arguments. They are designed to be chosen by the user, for example as slash commands, and render into messages for the model.',
    keywords: ['MCP prompts', 'prompts/list', 'prompts/get', 'templates', 'slash commands', 'user-controlled'],
    goals: ['Explain what MCP prompts are for', 'Define a prompt with arguments', 'List and render a prompt from a client', 'Know how prompts differ from tools and resources'],
    what: 'A **prompt** in MCP is a ready-made **template** for a common task, such as "draft an apology email" or "review this code". Each prompt has a **name**, a **description** and named **arguments**. Clients find them with `prompts/list` and render one with `prompts/get`, passing argument values (always strings); the server returns a list of **messages** with roles. Prompts are designed to be **user-controlled**: a host typically shows them as menu items or slash commands the user picks, and the rendered messages then go to the model.',
    why: 'Teams often repeat the same well-written instructions. Prompts let a server ship tested instructions next to its tools, so every host gets the same high-quality starting point.',
    analogy: 'Email templates in a support desk: an agent picks "late delivery apology", fills in the name, and gets a consistent starting draft.',
    steps: [
      S('A prompt', 'DEFINE', 'The support server defines apology_email with two arguments: customer and issue.', {
        ents: {
          t: tbl(0, 0, ['field', 'value'], [['name', 'apology_email'], ['description', 'Draft a short apology email for a support issue.'], ['arguments', 'customer, issue']], { title: 'prompt definition' }),
        },
      }, { hud: [['Arguments', '2']] }),
      S('User picks it', 'PICK', 'In the host, the user chooses the prompt from a menu and fills in Pat and late delivery.', {
        ents: {
          t: null,
          u: usr(...xy(-320, 0), { label: 'user', color: 'blue' }),
          h: laptop(...xy(-40, 0), { label: 'host menu: /apology_email', color: 'blue' }),
          s: srv(...xy(280, 0), { label: 'support server', color: 'dark' }),
        },
        links: { uh: ln('u', 'h'), hs: ln('h', 's') },
      }, { hud: [['Chosen by', 'user']], events: [pk('uh', 'Pat, late delivery', { c: 'request' }), pk('hs', 'prompts/get', { c: 'request' })] }),
      S('Rendered messages', 'RENDER', 'The server returns a user message built from the template. The host sends it to the model.', {
        ents: {
          u: null, h: null, s: null,
          k: card(0, 0, 'user message', ['Write a short, sincere apology email to Pat', 'about: late delivery. Offer one concrete next', 'step. Do not promise refunds.'], { tone: 'paper' }),
        },
      }, { hud: [['Messages', '1']] }),
      S('Three features', 'COMPARE', 'Tools act, resources inform, prompts start a task. Many servers offer all three.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['feature', 'chosen by', 'example'], [['prompt', 'user', '/apology_email'], ['resource', 'application', 'policy://refunds'], ['tool', 'model', 'get_order_status']], { title: 'MCP server features' }),
        },
      }, { hud: [['Prompts', 'user-controlled']] }),
    ],
    examples: [
      'A code review server offering /review_diff with a focus argument.',
      'A data server offering /explain_table that includes the table schema.',
      'A writing server offering /summarise_meeting for pasted notes.',
    ],
    code: { lang: 'python', title: 'defining, listing and rendering a prompt', src: `
# MCP prompts: reusable, user-chosen message templates with arguments.
import anyio
from mcp import Client
from mcp.server import MCPServer

server = MCPServer("support")

@server.prompt()
def apology_email(customer: str, issue: str) -> str:
    """Draft a short apology email for a support issue."""
    return (f"Write a short, sincere apology email to {customer} about: {issue}. "
            "Offer one concrete next step. Do not promise refunds.")

async def main():
    async with Client(server) as client:
        prompts = (await client.list_prompts()).prompts
        for p in prompts:
            print(p.name, "| args:", [a.name for a in p.arguments], "|", p.description)
        rendered = await client.get_prompt("apology_email", {"customer": "Pat", "issue": "late delivery"})
        for m in rendered.messages:
            print(m.role, "->", m.content.text)

anyio.run(main)`, caption: `Output: the prompt with its arguments and description, then the rendered user message. ${MCP_SDK_NOTE}` },
    details: [
      'Prompt arguments are strings; validate them on the server like any input.',
      'Prompts can embed resources, so a rendered prompt can include a document as context.',
      'Version prompts like code: a changed prompt changes behaviour in every host that uses it.',
    ],
    myths: [
      ['"MCP prompts are system prompts."', 'They are templates the user chooses; the host decides how the messages are used.'],
      ['"The model picks prompts like tools."', 'Prompts are designed for users to choose explicitly.'],
    ],
    recap: ['Reusable templates with arguments.', 'Listed and rendered by clients.', 'Chosen by the user.'],
    quiz: [
      Q('Who is meant to choose an MCP prompt?', ['The model', 'The user', 'The server', 'The transport'], 1, 'Prompts are user-controlled, often shown as slash commands.'),
      Q('What does prompts/get return?', ['A tool result', 'A list of messages built from the template', 'A file', 'A token'], 1, 'Rendering a prompt returns messages with roles and content.'),
    ],
    refs: ['mcp-prompts-spec', 'mcp-python-sdk-docs', 'claude-prompt-best'],
  },
  {
    id: 'p12-4-tool-discovery', minutes: 9, level: 'Intermediate', status: 'evolving',
    summary: 'Tool discovery is how a host learns which tools its servers offer, using tools/list, and turns them into one catalogue for the model: handling name clashes, keeping a stable order, and refreshing when lists change.',
    keywords: ['tool discovery', 'tools/list', 'catalogue', 'name collision', 'listChanged', 'caching'],
    goals: ['Collect tools from several servers', 'Resolve tool name clashes', 'Keep a stable, cacheable order', 'Refresh the catalogue when a server\'s tools change'],
    what: 'Before the model can use tools, the host must **discover** them. Each client calls `tools/list` on its server (paging through results if needed) and the host builds one **catalogue**. Names only have to be unique within one server, so two servers may both offer `search`; the specification suggests the host **disambiguates**, for example by prefixing with a server identifier it controls. Servers should return tools in a **deterministic order**, which lets clients cache the list and improves prompt caching. When a server\'s tools change, it can send a `notifications/tools/list_changed` message to clients that subscribed, and the host lists tools again. Results also carry cache hints (`ttlMs`).',
    why: 'A messy catalogue confuses the model: duplicate names, shifting order and stale tools all cause wrong calls. Discovery is where the host keeps the model\'s menu clean.',
    analogy: 'A food court with several kitchens: the screen above the counters lists every dish once, labelled by kitchen, in the same order every day, and updates when a kitchen changes its menu.',
    steps: [
      S('List from each server', 'LIST', 'The host asks both servers for their tools. Files offers search and read_file; issues offers search and search_issues.', {
        ents: {
          h: laptop(...xy(-320, 0), { label: 'host', color: 'blue' }),
          a: srv(...xy(160, -140), { label: 'files server', color: 'dark' }),
          b: srv(...xy(160, 140), { label: 'issues server', color: 'dark' }),
        },
        links: { ha: ln('h', 'a'), hb: ln('h', 'b') },
      }, { hud: [['Servers', '2']], events: [pk('ha', 'tools/list', { c: 'request' }), pk('hb', 'tools/list', { c: 'request' })] }),
      S('Name clash', 'CLASH', 'Both servers have a tool named search. Sent to the model as-is, the two would be ambiguous.', {
        ents: {
          h: null, a: null, b: null,
          k: toks(0, 0, [{ t: 'search', c: 'r' }, { t: 'read_file', c: 'b' }, { t: 'search', c: 'r' }, { t: 'search_issues', c: 'o' }], { title: 'raw names' }),
        },
      }, { hud: [['Clashes', '1']] }),
      S('Prefixed catalogue', 'CATALOGUE', 'The host prefixes each tool with a server id it controls and sorts the list so it is the same on every turn.', {
        ents: {
          k: toks(0, 0, [{ t: 'files__read_file', c: 'b' }, { t: 'files__search', c: 'b' }, { t: 'issues__search', c: 'o' }, { t: 'issues__search_issues', c: 'o' }], { title: 'catalogue (sorted)', maxW: 1 }),
        },
      }, { hud: [['Order', 'stable']] }),
      S('Keep it fresh', 'REFRESH', 'When a server adds or removes tools it can notify subscribed clients; the host lists again. Cache hints say how long a list stays fresh.', {
        ents: {
          k: null,
          t: tbl(0, 0, ['signal', 'host action'], [['notifications/tools/list_changed', 'call tools/list again'], ['ttlMs expired', 'refresh the cached list'], ['server disconnected', 'remove its tools']], { title: 'refresh rules' }),
        },
      }, { hud: [['Stale tools', 'removed']] }),
    ],
    examples: [
      'A coding assistant merging tools from Git, issue tracker and docs servers.',
      'Showing users which server each tool comes from before enabling it.',
      'Limiting the catalogue to tools the user enabled, to keep the model\'s list short.',
    ],
    code: { lang: 'python', title: 'discovering tools from two servers', src: `
# Tool discovery: a host lists tools from two servers, keeps a stable order, and resolves name clashes.
import anyio
from mcp import Client
from mcp.server import MCPServer

files, issues = MCPServer("files"), MCPServer("issues")

@files.tool()
def search(query: str) -> str:
    """Search file names in the project."""
    return f"files matching {query!r}"

@files.tool()
def read_file(path: str) -> str:
    """Read one text file from the project."""
    return "..."

@issues.tool()
def search_issues(query: str) -> str:
    """Search open issues by keyword."""
    return f"issues matching {query!r}"

@issues.tool(name="search")
def search_dup(query: str) -> str:
    """Search everything in the tracker."""
    return "..."

async def main():
    catalog = {}
    for prefix, server in [("files", files), ("issues", issues)]:
        async with Client(server) as client:
            for t in (await client.list_tools()).tools:
                catalog[f"{prefix}__{t.name}"] = t.description      # prefix by server to avoid clashes
    names = [n.split("__")[1] for n in catalog]
    print("clashing names:", sorted({n for n in names if names.count(n) > 1}))
    for name in sorted(catalog):                                 # deterministic order helps caching
        print(f"{name:<22} {catalog[name]}")

anyio.run(main)`, caption: `Output: the clashing name and the sorted, prefixed catalogue with descriptions. ${MCP_SDK_NOTE}` },
    details: [
      'Do not rely on a server\'s self-reported name for prefixes; use an id the host assigns.',
      'Long tool lists cost tokens and lower selection accuracy; expose only what the task needs.',
      'In 2026-07-28, list-change notifications arrive on a subscriptions/listen stream the client opens.',
    ],
    myths: [
      ['"Tool names are globally unique."', 'They only need to be unique within one server; hosts must handle clashes.'],
      ['"Discover once at startup and forget."', 'Servers can change their tools; listen for changes or refresh using cache hints.'],
    ],
    recap: ['tools/list on each server.', 'Prefix with a host-assigned id to avoid clashes.', 'Stable order, refresh on change.'],
    quiz: [
      Q('Two servers both offer "search". What should the host do?', ['Drop one at random', 'Disambiguate, for example by prefixing with a server id', 'Merge them into one tool', 'Ask the model to guess'], 1, 'Prefixing keeps both tools and makes it clear which server handles each call.'),
      Q('Why should tool lists have a deterministic order?', ['It looks nicer', 'It enables caching and better prompt cache hits', 'JSON requires it', 'To hide tools'], 1, 'A stable order lets clients cache the list and keeps the prompt prefix identical.'),
    ],
    refs: ['mcp-tools-spec', 'mcp-changelog', 'claude-define-tools'],
  },
  {
    id: 'p12-4-tool-execution', minutes: 9, level: 'Intermediate', status: 'evolving',
    summary: 'Tool execution is the client-side path from the model\'s tool choice to a result: check permission or ask the user, call tools/call with a timeout, and return either the result or a clear error to the model.',
    keywords: ['tool execution', 'tools/call', 'consent', 'timeout', 'error handling', 'audit'],
    goals: ['Trace a tool call from model to server and back', 'Gate risky tools behind user consent', 'Apply timeouts to every call', 'Return errors to the model so it can recover'],
    what: 'When the model asks for a tool, the **host** runs a small pipeline. First, **permission**: is this tool allowed, and does it need the user\'s **consent**? Destructive tools should ask, showing the exact arguments. Second, the **call**: send `tools/call` with the arguments and a **timeout**, so a slow server cannot block the agent. Third, the **result**: pass content back to the model; if the result has `isError`, pass the message too, so the model can fix its arguments or try another approach. Fourth, **log** the call for audit. If a server needs more input mid-call, version 2026-07-28 lets it reply with an `input_required` result, and the client retries the same call with the answers.',
    why: 'Most of the safety and reliability of an MCP-based agent lives in this client-side path, not in the model: consent, timeouts and error handling are code you control.',
    analogy: 'A bank teller: checks the request is allowed, asks a manager for large withdrawals, does not wait forever on a frozen system, and records every transaction.',
    steps: [
      S('Pipeline', 'PIPELINE', 'Every call passes the same steps: permission, call with timeout, handle result, log.', {
        ents: {
          m: bot(...xy(-380, 0), { label: 'model picks tool', color: 'purple' }),
          p: shield(...xy(-130, 0), { label: 'permission / consent', color: 'green' }),
          c: blk(...xy(110, 0), { label: 'tools/call + timeout', color: 'orange' }),
          s: srv(...xy(350, 0), { label: 'server', color: 'dark' }),
        },
        links: { mp: ln('m', 'p'), pc: ln('p', 'c'), cs: ln('c', 's') },
      }, { hud: [['Steps', '4']], events: [pk('mp', 'get_order A1001', { c: 'request' }), pk('pc', 'allowed', { c: 'request' }), pk('cs', 'tools/call', { c: 'request' })] }),
      S('Errors go back', 'ERROR', 'The model passes "1001". The server returns isError with "order_id must look like A1001", and the client hands that text back so the model can retry correctly.', {
        ents: {},
      }, { hud: [['isError', 'true']], events: [pk('cs', 'order_id must look like A1001', { c: 'message' })] }),
      S('Timeout and consent', 'LIMITS', 'slow_report takes 2 seconds and hits the 0.5 second timeout. cancel_order needs consent; the user says no, so it never reaches the server.', {
        ents: {
          m: null, p: null, c: null, s: null,
          t: tbl(0, 0, ['call', 'outcome'], [['get_order A1001', 'A1001: shipped'], ['get_order 1001', 'tool error sent back to model'], ['slow_report', 'timeout'], ['cancel_order A1001', 'denied by user'], ['get_order A1002', 'A1002: shipped (client still works)']], { title: 'five calls', hl: { r: 3 } }),
        },
      }, { hud: [['Calls', '5']] }),
      S('Input required', 'MRTR', 'In 2026-07-28 a server that needs more information replies with resultType input_required. The client gathers the answers and retries the same call with a new request id.', {
        ents: {
          t: null,
          k: toks(0, 0, [{ t: '1. tools/call', c: 'b' }, { t: '2. input_required', c: 'y' }, { t: '3. ask user', c: 'p' }, { t: '4. retry with inputResponses', c: 'b' }, { t: '5. complete', c: 'g' }], { title: 'multi round-trip request', maxW: 1 }),
        },
      }, { hud: [['Pattern', 'MRTR']] }),
    ],
    examples: [
      'An IDE asking before an MCP tool writes to a file outside the project.',
      'A chat app with a 30-second limit on every remote tool call.',
      'An audit log entry per tool call with user, tool, arguments and result status.',
    ],
    code: { lang: 'python', title: 'consent, timeout and error handling on the client', src: `
# Tool execution on the client side: consent for risky tools, a timeout, and handling error results.
import anyio, logging
from mcp import Client
from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
logging.disable(logging.CRITICAL)                    # hide the server's stderr log lines in this demo

server = MCPServer("shop")

@server.tool()
def get_order(order_id: str) -> str:
    """Read one order."""
    if not order_id.startswith("A"): raise ToolError("order_id must look like A1001")
    return f"{order_id}: shipped"

@server.tool()
async def slow_report() -> str:
    """Build a large report (slow)."""
    await anyio.sleep(2)
    return "report"

@server.tool()
def cancel_order(order_id: str) -> str:
    """Cancel an order. Cannot be undone."""
    return f"{order_id}: cancelled"

NEEDS_CONSENT = {"cancel_order"}

async def execute(client, name, args, user_says_yes):
    if name in NEEDS_CONSENT and not user_says_yes(name, args):
        return "denied by user"
    try:
        with anyio.fail_after(0.5):                  # client-side timeout for every call
            result = await client.call_tool(name, args)
    except TimeoutError:
        return "timeout: tell the model the tool was too slow"
    text = result.content[0].text
    return f"tool error (send back to model): {text}" if result.is_error else text

async def main():
    async with Client(server) as client:
        for name, args in [("get_order", {"order_id": "A1001"}), ("get_order", {"order_id": "1001"}),
                           ("slow_report", {}), ("cancel_order", {"order_id": "A1001"}), ("get_order", {"order_id": "A1002"})]:
            print(f"{name:<12} -> {await execute(client, name, args, lambda n, a: False)}")

anyio.run(main)`, caption: `Output: one success, one tool error passed back to the model, one timeout, one call denied by the user, and a final success showing the client still works. The user is simulated as always saying no. ${MCP_SDK_NOTE}` },
    details: [
      'Show the user the exact arguments before a sensitive call; hidden arguments can carry exfiltrated data.',
      'A timed-out call may still finish on the server, so destructive tools should be idempotent or check state.',
      'The MCP Python SDK handles input_required rounds for you up to a configurable limit.',
    ],
    myths: [
      ['"The server is responsible for asking the user."', 'The host owns the user interface and should gate sensitive calls itself.'],
      ['"Hide errors from the model to keep it on track."', 'Clear tool errors are how the model learns to correct its next call.'],
    ],
    recap: ['Permission, call with timeout, result, log.', 'Return tool errors to the model.', 'input_required means retry with answers.'],
    quiz: [
      Q('Where should consent for a destructive tool be enforced?', ['In the tool description', 'In the host before tools/call is sent', 'In the model', 'Nowhere'], 1, 'The host can block the call before it reaches the server.'),
      Q('A server returns resultType "input_required". What does the client do?', ['Give up', 'Collect the requested input and retry the call with inputResponses', 'Call a different tool', 'Restart the server'], 1, 'This is the multi round-trip pattern: answer the requests and retry the same call.'),
    ],
    refs: ['mcp-tools-spec', 'mcp-mrtr', 'mcp-python-sdk-docs', 'agent-sdk-permissions'],
  },
  {
    id: 'p12-4-input-schemas', minutes: 9, level: 'Intermediate', status: 'evolving',
    summary: 'Every MCP tool declares an input schema in JSON Schema. Precise types, patterns, ranges, enums and descriptions help the model call the tool correctly and let the server reject bad input before running.',
    keywords: ['input schema', 'JSON Schema', 'validation', 'enum', 'pattern', 'Pydantic', 'type hints'],
    goals: ['Read a tool\'s input schema', 'Add constraints with types, patterns, ranges and enums', 'Generate schemas from Python type hints', 'See how invalid input is rejected'],
    what: 'A tool\'s **inputSchema** is a **JSON Schema** object that describes its arguments: property **types**, which are **required**, and **constraints** such as `pattern` (a regular expression), `minimum` and `maximum`, and `enum` (a fixed list of values). Each property can have a **description** that tells the model what to pass. In 2026-07-28 schemas default to JSON Schema 2020-12. The Python SDK builds the schema from type hints: `Annotated[int, Field(ge=1, le=9)]` becomes minimum 1 and maximum 9, and `Literal["economy", "business"]` becomes an enum. When a call breaks the schema, the server rejects it with an error result naming the field, before the function runs.',
    why: 'The schema is both documentation for the model and a guard for your code. Tight schemas reduce wrong calls and stop bad values from reaching real systems.',
    analogy: 'A booking form with a drop-down for cabin class, a number box limited to 1 to 9 passengers and a three-letter airport code field: most mistakes cannot even be entered.',
    steps: [
      S('From type hints', 'HINTS', 'search_flights uses Annotated, Field and Literal. The SDK turns them into JSON Schema rules.', {
        ents: {
          t: tbl(0, 0, ['argument', 'schema rules'], [['origin', 'string, pattern ^[A-Z]{3}$'], ['destination', 'string, pattern ^[A-Z]{3}$'], ['passengers', 'integer, 1 to 9, default 1'], ['cabin', 'enum economy | business']], { title: 'generated inputSchema' }),
        },
      }, { hud: [['Required', 'origin, destination']] }),
      S('Valid call', 'VALID', 'OSL to LHR for 2 passengers matches every rule, so the function runs.', {
        ents: {
          t: null,
          c: blk(...xy(-280, 0), { label: 'client', color: 'orange' }),
          g: shield(...xy(0, 0), { label: 'schema check', color: 'green' }),
          s: srv(...xy(280, 0), { label: 'search_flights', color: 'dark' }),
        },
        links: { cg: ln('c', 'g'), gs: ln('g', 's') },
      }, { hud: [['Result', 'ok']], events: [pk('cg', 'OSL, LHR, 2', { c: 'request' }), pk('gs', 'valid', { c: 'request' })] }),
      S('Invalid calls', 'INVALID', '"Oslo" breaks the airport code pattern and 12 passengers breaks the maximum. Both are rejected with the field name, and the function never runs.', {
        ents: {
          c: null, g: null, s: null,
          t: tbl(0, 0, ['input', 'rejected because'], [['origin "Oslo"', 'origin: should match ^[A-Z]{3}$'], ['passengers 12', 'passengers: should be at most 9']], { title: 'validation errors', hl: { r: 0 } }),
        },
      }, { hud: [['Rejected', '2']] }),
      S('Schema tips', 'TIPS', 'Good schemas are specific and well described. They are also the first line of defence, but servers should still check permissions and business rules.', {
        ents: {
          t: null,
          k: card(0, 0, 'Writing input schemas', ['use enums for fixed choices', 'patterns for ids and codes', 'ranges for numbers', 'a description on every property', 'no-argument tools: additionalProperties false'], { tone: 'green' }),
        },
      }, { hud: [['Default', 'JSON Schema 2020-12']] }),
    ],
    examples: [
      'An enum for report formats so the model cannot invent "excel2".',
      'A pattern for order ids so typos are caught before a database query.',
      'A maximum on page size so a tool cannot be asked for a million rows.',
    ],
    code: { lang: 'python', title: 'constraints from type hints, and rejected input', src: `
# Input schemas: Python type hints and constraints become the tool's JSON Schema, and bad input is rejected.
import anyio, json, logging
from typing import Annotated, Literal
from pydantic import Field
from mcp import Client
from mcp.server import MCPServer
logging.disable(logging.CRITICAL)                    # hide the server's stderr log lines in this demo

server = MCPServer("travel")

@server.tool()
def search_flights(
    origin: Annotated[str, Field(pattern=r"^[A-Z]{3}$", description="3-letter airport code, e.g. OSL")],
    destination: Annotated[str, Field(pattern=r"^[A-Z]{3}$", description="3-letter airport code")],
    passengers: Annotated[int, Field(ge=1, le=9)] = 1,
    cabin: Literal["economy", "business"] = "economy",
) -> str:
    """Search flights between two airports."""
    return f"3 flights {origin}->{destination} for {passengers} in {cabin}"

async def main():
    async with Client(server) as client:
        schema = (await client.list_tools()).tools[0].input_schema
        for name, prop in schema["properties"].items():
            rules = {k: v for k, v in prop.items() if k in ("type", "pattern", "minimum", "maximum", "enum", "default")}
            print(f"{name:<12} {json.dumps(rules)}")
        print("required:", schema["required"])
        for args in [{"origin": "OSL", "destination": "LHR", "passengers": 2},
                     {"origin": "Oslo", "destination": "LHR"},
                     {"origin": "OSL", "destination": "LHR", "passengers": 12}]:
            r = await client.call_tool("search_flights", args)
            lines = r.content[0].text.splitlines()
            detail = f"{lines[1]}: {lines[2].strip().split(' [')[0]}" if r.is_error else lines[0]
            print("rejected" if r.is_error else "ok      ", args, "->", detail)

anyio.run(main)`, caption: `Output: the generated rules for each argument, the required list, one accepted call and two rejections naming the field. ${MCP_SDK_NOTE} The SDK validates arguments with Pydantic.` },
    details: [
      'Schema validation checks shape, not meaning: a valid airport code can still be one the user may not book.',
      'Descriptions in the schema are read by the model; keep them short, exact and free of instructions to ignore rules.',
      'Clients should also validate structured results against a tool\'s outputSchema.',
    ],
    myths: [
      ['"The model always sends valid arguments."', 'Models sometimes send wrong types or invented values; the schema check catches them.'],
      ['"Schema validation is enough security."', 'It checks format only. Authorization and business rules still need code.'],
    ],
    recap: ['inputSchema is JSON Schema.', 'Types, patterns, ranges, enums, descriptions.', 'Invalid calls are rejected before the function runs.'],
    quiz: [
      Q('Which JSON Schema keyword limits a value to a fixed list?', ['pattern', 'enum', 'maximum', 'required'], 1, 'enum lists the only allowed values; anything else is rejected.'),
      Q('What does Field(ge=1, le=9) become in the schema?', ['minimum 1 and maximum 9', 'an enum of 1 and 9', 'a pattern', 'a description'], 0, 'ge and le map to the JSON Schema keywords minimum and maximum.'),
    ],
    refs: ['mcp-tools-spec', 'json-schema', 'pydantic', 'python-jsonschema'],
  },
  {
    id: 'p12-4-authentication-and-authorization', minutes: 11, level: 'Advanced', status: 'evolving',
    summary: 'Remote MCP servers use OAuth 2.1: the server is a resource server that only accepts access tokens issued for it, with the right scopes. Local stdio servers get credentials from their environment instead.',
    keywords: ['MCP authorization', 'OAuth 2.1', 'access token', 'audience', 'scopes', 'protected resource metadata', 'PKCE'],
    goals: ['Know when MCP authorization applies', 'Trace the OAuth flow at a high level', 'Validate token audience and scopes on the server', 'Explain why token passthrough is forbidden'],
    what: '**Authentication** proves who is calling; **authorization** decides what they may do. For MCP over HTTP, the specification uses **OAuth 2.1**. The MCP server is a **resource server**. When a client calls without a token, the server answers **401** with a `WWW-Authenticate` header pointing to its **Protected Resource Metadata**, which names the **authorization server**. The client registers (preferably with a Client ID Metadata Document), sends the user to log in with **PKCE**, includes a **resource** parameter naming the MCP server, and receives an **access token**. Every request then carries `Authorization: Bearer <token>`. The server must check the token was issued **for itself** (its **audience**) and has the needed **scopes**, answering 403 `insufficient_scope` when more are needed. Servers must never accept or pass through tokens meant for other services. For **stdio** servers, the specification says to take credentials from the environment instead.',
    why: 'Remote MCP servers often reach private data. Without strict token checks, a token stolen from one service, or meant for another, could be replayed to read or change data.',
    analogy: 'A concert wristband: you get it at the box office (authorization server) for one specific venue (audience) and areas (scopes). Security at a different venue must not accept it.',
    steps: [
      S('Ask without a token', '401', 'The client calls the server with no token. The server answers 401 and points to its protected resource metadata and the scope it needs.', {
        ents: {
          c: blk(...xy(-300, 0), { label: 'MCP client', color: 'orange' }),
          s: srv(...xy(250, 0), { label: 'MCP server (resource server)', color: 'dark' }),
        },
        links: { cs: ln('c', 's') },
      }, { hud: [['Status', '401']], events: [pk('cs', 'list_files (no token)', { c: 'request' }), pk('cs', '401 + resource_metadata', { c: 'message' })] }),
      S('Get a token', 'OAUTH', 'The client finds the authorization server, the user logs in, and the client receives a token for this server (resource) with the scope files:read. PKCE protects the exchange.', {
        ents: {
          a: lock(...xy(0, -190), { label: 'authorization server', color: 'green' }),
          u: usr(...xy(-300, -190), { label: 'user logs in', color: 'blue' }),
        },
        links: { ca: ln('c', 'a'), ua: ln('u', 'a') },
      }, { hud: [['Flow', 'OAuth 2.1 + PKCE']], events: [pk('ua', 'consent', { c: 'request' }), pk('ca', 'access token (aud = this server)', { c: 'message' })] }),
      S('Server checks', 'CHECKS', 'Each request is checked: a read token can list files, but delete needs files:write (403). A token issued for another server is rejected even if it has every scope (401).', {
        ents: {
          c: null, s: null, a: null, u: null,
          t: tbl(0, 0, ['token', 'tool', 'status'], [['none', 'list_files', '401 with resource_metadata'], ['read token', 'list_files', '200'], ['read token', 'delete_file', '403 insufficient_scope'], ['token for other server', 'list_files', '401 invalid_token']], { title: 'audience and scope checks', hl: { r: 3 } }),
        },
      }, { hud: [['Audience', 'must match']] }),
      S('Rules', 'RULES', 'Short list of rules from the specification and its security guidance.', {
        ents: {
          t: null,
          k: card(0, 0, 'MCP authorization rules', ['HTTP: OAuth 2.1; stdio: credentials from environment', 'token in Authorization header, never in the URL', 'validate audience on every request', 'no token passthrough to other APIs', 'request minimal scopes, step up when needed'], { tone: 'blue' }),
        },
      }, { hud: [['Least', 'privilege']] }),
    ],
    examples: [
      'A company MCP server for HR data that only accepts tokens from the company identity provider.',
      'A server that grants read scopes at first and asks for write scope only when a write tool is used.',
      'A local stdio server that reads an API key from an environment variable.',
    ],
    code: { lang: 'python', title: 'audience and scope checks (simulated)', src: `
# Authorization for a remote MCP server (simulated): check the token's audience and scopes on every request.
SERVER = "https://mcp.example.com/mcp"                 # this server's canonical URI
METADATA = "https://mcp.example.com/.well-known/oauth-protected-resource"
TOOL_SCOPES = {"list_files": {"files:read"}, "delete_file": {"files:write"}}

def handle(token, tool):
    if token is None:
        return 401, f'Bearer resource_metadata="{METADATA}", scope="files:read"'
    if token["aud"] != SERVER:                          # token was issued for a different server: reject it
        return 401, 'Bearer error="invalid_token"'
    missing = TOOL_SCOPES[tool] - token["scopes"]
    if missing:
        return 403, f'Bearer error="insufficient_scope", scope="{" ".join(sorted(missing))}"'
    return 200, f"{tool} ok"

read_token = {"aud": SERVER, "scopes": {"files:read"}}
other_token = {"aud": "https://other.example.com", "scopes": {"files:read", "files:write"}}
for label, token, tool in [("no token", None, "list_files"), ("read token", read_token, "list_files"),
                           ("read token", read_token, "delete_file"), ("token for other server", other_token, "list_files")]:
    status, detail = handle(token, tool)
    print(f"{label:<23} {tool:<12} {status}  {detail}")`, caption: 'Output: four requests with their HTTP status and WWW-Authenticate detail. Tokens are plain dictionaries here; a real server validates signed tokens with a library and the authorization server\'s keys.' },
    details: [
      'In 2026-07-28, Dynamic Client Registration is deprecated in favour of Client ID Metadata Documents, and clients must check the iss parameter in authorization responses.',
      'Clients must send the resource parameter naming the MCP server in both authorization and token requests.',
      'Use an established OAuth library; do not write token validation from scratch.',
      'Authorization is optional in MCP, but any remote server holding private data needs it.',
    ],
    myths: [
      ['"Any valid token from our identity provider should work."', 'Tokens must be issued for this specific server (audience), not just be valid somewhere.'],
      ['"The MCP server can forward the user\'s token to other APIs."', 'Token passthrough is forbidden; the server needs its own credentials for downstream APIs.'],
    ],
    recap: ['HTTP servers: OAuth 2.1 resource servers.', 'Check audience and scopes on every request.', 'No token passthrough; stdio uses environment credentials.'],
    quiz: [
      Q('A token is valid but was issued for a different service. What should the MCP server do?', ['Accept it', 'Reject it with 401', 'Forward it', 'Ask the model'], 1, 'Servers must only accept tokens issued for themselves as the audience.'),
      Q('Which status signals that the token lacks a needed scope?', ['200', '401', '403 with insufficient_scope', '500'], 2, 'A 403 with error="insufficient_scope" tells the client which scopes to request.'),
      Q('How should a local stdio server get credentials?', ['OAuth flow', 'From its environment', 'From the model', 'From the tool description'], 1, 'The specification says stdio implementations should take credentials from the environment.'),
    ],
    refs: ['mcp-authorization', 'mcp-auth-security', 'mcp-security', 'owasp-authz-cheatsheet'],
  },
  {
    id: 'p12-4-mcp-security', minutes: 11, level: 'Advanced', status: 'evolving',
    summary: 'MCP security covers both sides: servers must validate inputs, restrict what they can touch and protect state handles; hosts must vet servers, get consent, show tool calls and treat everything a server returns as untrusted.',
    keywords: ['MCP security', 'path traversal', 'tool poisoning', 'confused deputy', 'SSRF', 'local server', 'sandbox'],
    goals: ['List the main MCP security risks', 'Lock a server tool to an allowed scope', 'Apply host-side protections', 'Know where the official guidance lives'],
    what: 'MCP connects models to real systems, so mistakes have real effects. **Server-side** risks: tools that reach too far (a file tool that follows `../` out of its folder), missing input validation, guessable **state handles** that let one user act on another\'s data, and **token passthrough**. **Host-side** risks: installing a **malicious local server** (it runs with your privileges), **tool poisoning** (instructions hidden in descriptions or results), **SSRF** when following URLs a server supplies, and unsafe handling of authorization URLs. Defences: **least privilege** and **sandboxing** for servers, strict validation and limits in tools, binding handles to the authenticated user, explicit **consent** before running a new local server or a sensitive tool, showing inputs to the user, and treating all server output as **untrusted** content.',
    why: 'An MCP server is code you run or a service you trust with data. A single over-broad tool or unvetted server can expose files, credentials or other users\' data.',
    analogy: 'Hiring a contractor: you check who they are, give them a key to one room only, watch what they carry out, and never let a note they leave on the table change your security rules.',
    steps: [
      S('Locked to one folder', 'SCOPE', 'read_text resolves every path and refuses anything outside its project folder, so ../../etc/passwd and /etc/hostname are blocked.', {
        ents: {
          c: blk(...xy(-320, 0), { label: 'client', color: 'orange' }),
          g: shield(...xy(-40, 0), { label: 'path check', color: 'green' }),
          f: db(...xy(240, 0), { label: 'project folder only', color: 'store' }),
        },
        links: { cg: ln('c', 'g'), gf: ln('g', 'f') },
      }, { hud: [['Allowed root', '1 folder']], events: [pk('cg', '../../etc/passwd', { c: 'request' })] }),
      S('Limits and safe errors', 'LIMITS', 'A 50,000 byte file is refused with a clear message. Unexpected crashes return a generic message; details stay in server logs.', {
        ents: {
          c: null, g: null, f: null,
          t: tbl(0, 0, ['path', 'result'], [['notes.txt', 'ok: Release on Friday.'], ['../../etc/passwd', 'blocked: outside the project folder'], ['/etc/hostname', 'blocked: outside the project folder'], ['big.log', 'blocked: larger than 10000 bytes']], { title: 'four reads', hl: { r: 1 } }),
        },
      }, { hud: [['Blocked', '3']] }),
      S('Host-side risks', 'HOST', 'The host decides which servers run and what reaches the model. These are the main risks named in MCP security guidance.', {
        ents: {
          t: tbl(0, 0, ['risk', 'defence'], [['malicious local server', 'show full command, consent, sandbox'], ['tool poisoning', 'review and pin definitions, treat output as untrusted'], ['SSRF via server URLs', 'HTTPS only, block private IP ranges'], ['state handle hijacking', 'random handles bound to the user'], ['token passthrough', 'audience checks, own downstream credentials']], { title: 'risks and defences' }),
        },
      }, { hud: [['Trust', 'verify']] }),
      S('Checklist', 'CHECKLIST', 'A short checklist covers most deployments. The official security best practices page has the full detail.', {
        ents: {
          t: null,
          k: card(0, 0, 'MCP security checklist', ['install servers only from trusted sources', 'least privilege and sandboxing', 'validate every input, cap every output', 'consent for new servers and risky tools', 'log tool calls; treat results as untrusted'], { tone: 'red' }),
        },
      }, { hud: [['Status', 'evolving']] }),
    ],
    examples: [
      'Running each local MCP server in a container with only the project folder mounted.',
      'A server that keys shopping baskets by user id and random handle, rejecting handles from other users.',
      'A host that shows a diff and asks again when a server\'s tool descriptions change.',
    ],
    code: { lang: 'python', title: 'a file tool locked to one folder', src: `
# MCP server security: a file tool locked to one folder, with size limits and safe errors.
import anyio, logging, os, tempfile
from pathlib import Path
from mcp import Client
from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
logging.disable(logging.CRITICAL)                    # hide the server's stderr log lines in this demo

ROOT = Path(tempfile.mkdtemp()).resolve()            # the only folder this server may read
(ROOT / "notes.txt").write_text("Release on Friday.")
(ROOT / "big.log").write_text("x" * 50_000)
MAX_BYTES = 10_000

server = MCPServer("project-files")

@server.tool()
def read_text(path: str) -> str:
    """Read a text file inside the project folder."""
    target = (ROOT / path).resolve()
    if not target.is_relative_to(ROOT):                  # blocks ../ and absolute paths outside ROOT
        raise ToolError("path is outside the project folder")
    if not target.is_file():
        raise ToolError("file not found")
    if target.stat().st_size > MAX_BYTES:
        raise ToolError(f"file is larger than {MAX_BYTES} bytes; ask for a smaller file")
    return target.read_text()

async def main():
    async with Client(server) as client:
        for p in ["notes.txt", "../../etc/passwd", "/etc/hostname", "big.log"]:
            r = await client.call_tool("read_text", {"path": p})
            print(f"{p:<18} {'BLOCKED' if r.is_error else 'ok     '} {r.content[0].text.replace('Error executing tool read_text: ', '')}")

anyio.run(main)`, caption: `Output: one allowed read and three blocked requests (two path escapes and one oversized file). The folder is a temporary directory created by the script. ${MCP_SDK_NOTE}` },
    details: [
      'Path.resolve() follows symbolic links before the check, so a link pointing outside the folder is also caught.',
      'The Python SDK keeps unexpected exception text on the server and sends a generic error, which avoids leaking internals.',
      'Phase 11 covers prompt injection, supply chain attacks and agent permissions in more depth.',
      'MCP security guidance is updated with each protocol version; review it when you upgrade.',
    ],
    myths: [
      ['"Local servers are safe because they are local."', 'They run with your privileges and can read your files; vet and sandbox them.'],
      ['"Only the server needs to be secure."', 'Hosts control consent, what the model sees and which servers run; both sides matter.'],
    ],
    recap: ['Servers: least privilege, validation, limits.', 'Hosts: vet, consent, sandbox, treat output as untrusted.', 'Follow the official best practices.'],
    quiz: [
      Q('A file tool receives "../../etc/passwd". What should it do?', ['Read it', 'Resolve the path and refuse because it is outside the allowed folder', 'Ask the model', 'Return an empty string'], 1, 'Resolving and checking against the allowed root blocks directory traversal.'),
      Q('Why should hosts treat MCP tool results as untrusted?', ['They are slow', 'They can contain injected instructions or wrong data', 'They are encrypted', 'They are always small'], 1, 'Tool output enters the model\'s context and can carry prompt injection.'),
      Q('What protects against state handle hijacking?', ['Short tool names', 'Random handles bound server-side to the authenticated user', 'Longer prompts', 'More tools'], 1, 'Handles must not be guessable and must be checked against the caller.'),
    ],
    refs: ['mcp-security', 'mcp-local-security', 'mcp-tools-spec', 'owasp-llm-top10'],
  },
];
