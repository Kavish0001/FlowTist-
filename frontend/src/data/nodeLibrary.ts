import type { NodeTypeDef, FlowNodeData } from '@/types'

/** The full node catalog. Each entry drives both the library palette and the
 *  node rendering (ports, params, icon, category color). */
export const NODE_LIBRARY: NodeTypeDef[] = [
  // ---------------- INPUT ----------------
  {
    type: 'file',
    label: 'File',
    description: 'Load a file from disk or URL',
    category: 'input',
    icon: 'FileUp',
    inputs: [],
    outputs: [{ id: 'out', label: 'Content' }],
    params: [
      { key: 'path', label: 'Path / URL', type: 'text', placeholder: '/data/report.pdf' },
      { key: 'format', label: 'Format', type: 'select', options: ['auto', 'pdf', 'txt', 'md', 'docx'], default: 'auto' },
    ],
  },
  {
    type: 'text',
    label: 'Text',
    description: 'A raw text / prompt input',
    category: 'input',
    icon: 'Type',
    inputs: [],
    outputs: [{ id: 'out', label: 'Text' }],
    params: [{ key: 'value', label: 'Text', type: 'textarea', placeholder: 'Type here… use {{ variable }} for inputs' }],
    textParam: 'value',
  },
  {
    type: 'csv',
    label: 'CSV',
    description: 'Parse tabular CSV data',
    category: 'input',
    icon: 'Sheet',
    inputs: [],
    outputs: [{ id: 'rows', label: 'Rows' }],
    params: [
      { key: 'source', label: 'Source', type: 'text', placeholder: 'data.csv' },
      { key: 'delimiter', label: 'Delimiter', type: 'select', options: [',', ';', '\\t'], default: ',' },
    ],
  },
  {
    type: 'api',
    label: 'API',
    description: 'Fetch data from an HTTP endpoint',
    category: 'input',
    icon: 'Globe',
    inputs: [{ id: 'trigger', label: 'Trigger' }],
    outputs: [{ id: 'response', label: 'Response' }],
    params: [
      { key: 'url', label: 'URL', type: 'text', placeholder: 'https://api.example.com' },
      { key: 'method', label: 'Method', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE'], default: 'GET' },
    ],
  },
  {
    type: 'database',
    label: 'Database',
    description: 'Query a SQL database',
    category: 'input',
    icon: 'Database',
    inputs: [],
    outputs: [{ id: 'rows', label: 'Rows' }],
    params: [
      { key: 'connection', label: 'Connection', type: 'text', placeholder: 'postgres://…' },
      { key: 'query', label: 'Query', type: 'textarea', placeholder: 'SELECT * FROM users' },
    ],
  },

  // ---------------- AI ----------------
  {
    type: 'llm',
    label: 'LLM',
    description: 'Run a large language model',
    category: 'ai',
    icon: 'Sparkles',
    inputs: [
      { id: 'system', label: 'System' },
      { id: 'prompt', label: 'Prompt' },
    ],
    outputs: [{ id: 'completion', label: 'Completion' }],
    params: [
      { key: 'model', label: 'Model', type: 'select', options: ['claude-opus-4.8', 'claude-sonnet-5', 'claude-haiku-4.5'], default: 'claude-opus-4.8' },
      { key: 'temperature', label: 'Temperature', type: 'number', default: 0.7 },
    ],
  },
  {
    type: 'embeddings',
    label: 'Embeddings',
    description: 'Vectorize text for search',
    category: 'ai',
    icon: 'Boxes',
    inputs: [{ id: 'text', label: 'Text' }],
    outputs: [{ id: 'vector', label: 'Vector' }],
    params: [{ key: 'model', label: 'Model', type: 'select', options: ['text-embedding-3', 'voyage-3'], default: 'text-embedding-3' }],
  },
  {
    type: 'prompt',
    label: 'Prompt',
    description: 'Template a prompt with variables',
    category: 'ai',
    icon: 'MessageSquareText',
    inputs: [],
    outputs: [{ id: 'out', label: 'Prompt' }],
    params: [{ key: 'template', label: 'Template', type: 'textarea', placeholder: 'Summarize {{ input }}' }],
    textParam: 'template',
  },
  {
    type: 'agent',
    label: 'Agent',
    description: 'Autonomous tool-using agent',
    category: 'ai',
    icon: 'Bot',
    inputs: [
      { id: 'goal', label: 'Goal' },
      { id: 'tools', label: 'Tools' },
    ],
    outputs: [{ id: 'result', label: 'Result' }],
    params: [
      { key: 'maxSteps', label: 'Max steps', type: 'number', default: 8 },
      { key: 'model', label: 'Model', type: 'select', options: ['claude-opus-4.8', 'claude-sonnet-5'], default: 'claude-opus-4.8' },
    ],
  },
  {
    type: 'aiApiCall',
    label: 'API Call',
    description: 'Call an external AI service',
    category: 'ai',
    icon: 'Webhook',
    inputs: [{ id: 'in', label: 'Input' }],
    outputs: [{ id: 'out', label: 'Output' }],
    params: [{ key: 'endpoint', label: 'Endpoint', type: 'text', placeholder: 'https://…' }],
  },

  // ---------------- LOGIC ----------------
  {
    type: 'filter',
    label: 'Filter',
    description: 'Keep items matching a condition',
    category: 'logic',
    icon: 'Filter',
    inputs: [{ id: 'in', label: 'Items' }],
    outputs: [{ id: 'out', label: 'Filtered' }],
    params: [{ key: 'expr', label: 'Expression', type: 'text', placeholder: 'item.score > 0.5' }],
  },
  {
    type: 'conditional',
    label: 'Conditional',
    description: 'Branch on a boolean condition',
    category: 'logic',
    icon: 'GitBranch',
    inputs: [{ id: 'in', label: 'Value' }],
    outputs: [
      { id: 'true', label: 'True' },
      { id: 'false', label: 'False' },
    ],
    params: [{ key: 'condition', label: 'Condition', type: 'text', placeholder: 'value != null' }],
  },
  {
    type: 'merge',
    label: 'Merge',
    description: 'Combine multiple inputs',
    category: 'logic',
    icon: 'Merge',
    inputs: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ],
    outputs: [{ id: 'out', label: 'Merged' }],
    params: [{ key: 'strategy', label: 'Strategy', type: 'select', options: ['concat', 'zip', 'union'], default: 'concat' }],
  },
  {
    type: 'delay',
    label: 'Delay',
    description: 'Pause the pipeline',
    category: 'logic',
    icon: 'Timer',
    inputs: [{ id: 'in', label: 'In' }],
    outputs: [{ id: 'out', label: 'Out' }],
    params: [{ key: 'ms', label: 'Milliseconds', type: 'number', default: 1000 }],
  },
  {
    type: 'math',
    label: 'Math',
    description: 'Evaluate a math expression',
    category: 'logic',
    icon: 'Sigma',
    inputs: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ],
    outputs: [{ id: 'out', label: 'Result' }],
    params: [{ key: 'op', label: 'Operation', type: 'select', options: ['add', 'subtract', 'multiply', 'divide'], default: 'add' }],
  },
  {
    type: 'loop',
    label: 'Loop',
    description: 'Iterate over a collection',
    category: 'logic',
    icon: 'Repeat',
    inputs: [{ id: 'items', label: 'Items' }],
    outputs: [{ id: 'each', label: 'Each' }],
    params: [{ key: 'limit', label: 'Max iterations', type: 'number', default: 100 }],
  },

  // ---------------- OUTPUT ----------------
  {
    type: 'json',
    label: 'JSON',
    description: 'Serialize output as JSON',
    category: 'output',
    icon: 'Braces',
    inputs: [{ id: 'in', label: 'Data' }],
    outputs: [],
    params: [{ key: 'pretty', label: 'Pretty print', type: 'toggle', default: true }],
  },
  {
    type: 'csvOut',
    label: 'CSV',
    description: 'Write rows to a CSV file',
    category: 'output',
    icon: 'Table',
    inputs: [{ id: 'rows', label: 'Rows' }],
    outputs: [],
    params: [{ key: 'filename', label: 'Filename', type: 'text', placeholder: 'out.csv' }],
  },
  {
    type: 'dashboard',
    label: 'Dashboard',
    description: 'Render a live dashboard',
    category: 'output',
    icon: 'LayoutDashboard',
    inputs: [{ id: 'data', label: 'Data' }],
    outputs: [],
    params: [{ key: 'title', label: 'Title', type: 'text', placeholder: 'My dashboard' }],
  },
  {
    type: 'databaseOut',
    label: 'Database',
    description: 'Persist results to a database',
    category: 'output',
    icon: 'HardDrive',
    inputs: [{ id: 'rows', label: 'Rows' }],
    outputs: [],
    params: [{ key: 'table', label: 'Table', type: 'text', placeholder: 'results' }],
  },
  {
    type: 'email',
    label: 'Email',
    description: 'Send results by email',
    category: 'output',
    icon: 'Mail',
    inputs: [{ id: 'body', label: 'Body' }],
    outputs: [],
    params: [
      { key: 'to', label: 'To', type: 'text', placeholder: 'you@example.com' },
      { key: 'subject', label: 'Subject', type: 'text', placeholder: 'Pipeline results' },
    ],
  },
]

export const NODE_MAP: Record<string, NodeTypeDef> = Object.fromEntries(
  NODE_LIBRARY.map((n) => [n.type, n]),
)

/** Build the initial `data` object for a freshly-dropped node of a given type. */
export function makeNodeData(type: string): FlowNodeData {
  const def = NODE_MAP[type]
  const params: Record<string, string | number | boolean> = {}
  def.params.forEach((p) => {
    if (p.default !== undefined) params[p.key] = p.default
    else params[p.key] = p.type === 'toggle' ? false : ''
  })
  return {
    type,
    label: def.label,
    description: def.description,
    params,
    collapsed: false,
    disabled: false,
    status: 'idle',
    colorTag: def.category,
  }
}
