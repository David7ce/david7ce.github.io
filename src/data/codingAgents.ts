import type { Localized } from './i18n'

// Coding agents (harnesses) compared. The top 3 lists are an assessment from the sources
// below, not a measurement of our own.
export const reviewed: Localized = { en: '29 December 2026', es: '29 de diciembre de 2026' }

export const meta = {
  title: { en: 'Which coding agent suits you?', es: '¿Qué agente de código te conviene?' },
  description: {
    en: 'Claude Code, Codex, OpenCode, Pi and others: a top 3 by what matters to you, and cost, score and time with the same model.',
    es: 'Claude Code, Codex, OpenCode, Pi y otros: un top 3 según lo que te importe, y coste, nota y tiempo con el mismo modelo.'
  }
}

export const names: Record<string, string> = {
  claude: 'Claude Code',
  codex: 'Codex',
  opencode: 'OpenCode',
  pi: 'Pi',
  goose: 'Goose',
  hermes: 'Hermes',
  antigravity: 'Antigravity',
  deepseek: 'DeepSeek Harness'
}

export interface Use {
  title: Localized
  top: [string, Localized][]
  why: Localized
}

export const uses: Use[] = [
  {
    title: { en: 'Everything built in', es: 'Tenerlo todo integrado' },
    top: [
      [
        'claude',
        {
          en: 'Plugins, subagents, editor, web and mobile',
          es: 'Plugins, subagentes, editor, web y móvil'
        }
      ],
      [
        'codex',
        { en: 'Terminal, editor, desktop and cloud', es: 'Terminal, editor, escritorio y nube' }
      ],
      [
        'opencode',
        { en: 'Terminal, desktop, web and editor', es: 'Terminal, escritorio, web y editor' }
      ]
    ],
    why: { en: 'By the features each one publishes.', es: 'Por funciones publicadas por cada uno.' }
  },
  {
    title: { en: 'Spend little', es: 'Gastar poco' },
    top: [
      [
        'pi',
        {
          en: 'Cheapest with two of the three models tested',
          es: 'El más barato con dos de los tres modelos probados'
        }
      ],
      [
        'codex',
        { en: 'Almost as cheap with GPT models', es: 'Casi igual de barato con modelos GPT' }
      ],
      [
        'opencode',
        { en: 'With open models and its $10 plan', es: 'Con modelos abiertos y su plan de 10 $' }
      ]
    ],
    why: { en: 'Vals AI and HarnessTax.', es: 'Vals AI y HarnessTax.' }
  },
  {
    title: { en: 'Speed', es: 'Velocidad' },
    top: [
      [
        'pi',
        { en: '17 min 37 s per task with GPT-6.2 Sol', es: '17 min 37 s por tarea con GPT-6.2 Sol' }
      ],
      ['codex', { en: '17 min 51 s: a tie in practice', es: '17 min 51 s: empate en la práctica' }],
      ['opencode', { en: '25 min 49 s with the same model', es: '25 min 49 s con el mismo modelo' }]
    ],
    why: {
      en: 'With GPT-6.2 Sol only. With Opus 5.5 the fastest was Claude Code.',
      es: 'Solo con GPT-6.2 Sol. Con Opus 5.5 el más rápido fue Claude Code.'
    }
  },
  {
    title: { en: 'Switching models', es: 'Cambiar de modelo' },
    top: [
      ['opencode', { en: 'More than 75 providers', es: 'Más de 75 proveedores' }],
      ['pi', { en: 'Any model, local ones too', es: 'Cualquier modelo, también locales' }],
      [
        'goose',
        {
          en: 'Any model, with desktop and terminal',
          es: 'Cualquier modelo, con escritorio y terminal'
        }
      ]
    ],
    why: { en: 'By supported providers.', es: 'Por proveedores admitidos.' }
  },
  {
    title: { en: 'Local models', es: 'Modelos locales' },
    top: [
      [
        'hermes',
        {
          en: '6 of 9 tasks; the only one that coped with a 9B model',
          es: '6 de 9 tareas; el único que pudo con un modelo de 9B'
        }
      ],
      ['codex', { en: '5 of 9 tasks', es: '5 de 9 tareas' }],
      [
        'pi',
        {
          en: 'Promising for its short prompt, but not tested',
          es: 'Prometedor por su prompt corto, pero sin probar'
        }
      ]
    ],
    why: {
      en: 'XDA test, one run per case. It did not include Pi.',
      es: 'Prueba de XDA, una ejecución por caso. No incluyó Pi.'
    }
  },
  {
    title: { en: 'Safe by default', es: 'Seguridad de serie' },
    top: [
      [
        'codex',
        {
          en: 'Operating-system sandbox on by default',
          es: 'Sandbox del sistema activado de serie'
        }
      ],
      [
        'claude',
        {
          en: 'Asks for permission; the sandbox has to be turned on',
          es: 'Pide permisos; el sandbox hay que activarlo'
        }
      ],
      [
        'opencode',
        {
          en: 'Permission rules, but links can leave the project',
          es: 'Reglas de permisos, pero deja salir del proyecto'
        }
      ]
    ],
    why: {
      en: 'Pi has no permission system: use it in a container.',
      es: 'Pi no tiene sistema de permisos: úsalo en un contenedor.'
    }
  }
]

/** Vals AI, 155 tasks: [cost in USD, score %, minutes] per agent with the same model. */
export const runs: Record<string, Record<string, [number, number, number]>> = {
  'GPT-6.2 Sol': {
    pi: [1.33, 58.29, 17.6],
    codex: [1.61, 59.28, 17.9],
    opencode: [3.18, 60.62, 25.8]
  },
  'Opus 5.5': {
    pi: [19.95, 63.6, 63],
    opencode: [24.48, 60.75, 56.5],
    claude: [26.29, 58.63, 50.6]
  },
  'Gemini 4 Neon': {
    opencode: [4.73, 53.64, 22.1],
    pi: [5.08, 53.01, 37.1],
    antigravity: [7.12, 54.87, 43]
  }
}

/** Benchgen, index from 0 to 100 (Artificial Analysis data, 7 December 2026), default settings. */
export const index: Record<string, [string, number][]> = {
  'GLM-5.3-Flash': [
    ['claude', 38.9],
    ['opencode', 38.5],
    ['deepseek', 37.4],
    ['pi', 29.8],
    ['codex', 27.8]
  ],
  'GPT-6 Luna': [
    ['codex', 25.9],
    ['opencode', 22.9],
    ['claude', 22.2],
    ['deepseek', 21.9],
    ['pi', 21.2]
  ]
}

export const cards: {
  agent: string
  good: Localized
  bad: Localized
  license: Localized | string
}[] = [
  {
    agent: 'claude',
    good: {
      en: 'The most complete and best integrated',
      es: 'El más completo y el mejor integrado'
    },
    bad: {
      en: 'It uses more tokens and is built for Claude',
      es: 'Gasta más tokens y está pensado para Claude'
    },
    license: { en: 'Proprietary', es: 'Propietario' }
  },
  {
    agent: 'codex',
    good: {
      en: 'Fast with GPT, written in Rust, sandbox by default',
      es: 'Rápido con GPT, en Rust y con sandbox de serie'
    },
    bad: {
      en: 'Weak with models that are not from OpenAI',
      es: 'Con modelos que no son de OpenAI, flojea'
    },
    license: 'Apache 2.0'
  },
  {
    agent: 'opencode',
    good: { en: 'Works with almost any model', es: 'Funciona con casi cualquier modelo' },
    bad: {
      en: 'With GPT it took longer and cost more than Codex and Pi',
      es: 'Con GPT tardó y costó más que Codex y Pi'
    },
    license: 'MIT'
  },
  {
    agent: 'pi',
    good: {
      en: 'Minimal: 4 tools and very low cost',
      es: 'Mínimo: 4 herramientas y muy bajo coste'
    },
    bad: {
      en: 'No permissions; subagents and planning are up to you',
      es: 'Sin permisos; subagentes y plan, por tu cuenta'
    },
    license: 'MIT'
  },
  {
    agent: 'deepseek',
    good: {
      en: 'With GLM it ties with Claude Code and OpenCode on score; everything is a plugin',
      es: 'Con GLM empata en nota con Claude Code y OpenCode; todo es un plugin'
    },
    bad: { en: 'Still a preview: only in a sandbox', es: 'Aún en vista previa: solo en sandbox' },
    license: { en: 'Open source', es: 'Código abierto' }
  }
]

export const others: [string, Localized][] = [
  [
    'Hermes Agent',
    {
      en: 'Its own memory and good results with local models. Many moving parts.',
      es: 'Memoria propia y buen resultado con modelos locales. Muchas piezas.'
    }
  ],
  [
    'Goose',
    {
      en: 'Desktop and terminal, any model. Kept by a foundation.',
      es: 'Escritorio y terminal, cualquier modelo. Lo mantiene una fundación.'
    }
  ],
  [
    'mini-swe-agent',
    {
      en: 'Very simple and very consistent. A good baseline for the others.',
      es: 'Muy simple y muy constante. Buena referencia para medir a los demás.'
    }
  ]
]

export const sources: [Localized | string, string][] = [
  ['HarnessTax, UC Berkeley', 'https://arxiv.org/html/2612.05657'],
  ['Vals AI, Harness Benchmark', 'https://www.vals.ai/benchmarks/harness-benchmark'],
  [
    { en: 'Benchgen, 14 agents', es: 'Benchgen, 14 agentes' },
    'https://benchgen.com/blog/coding-agent-harness-benchmark-2026'
  ],
  [
    { en: 'XDA, local models', es: 'XDA, modelos locales' },
    'https://www.xda-developers.com/which-agent-harness-actually-survives-local-models-claude-code-codex-opencode-and-hermes-compared/'
  ],
  [
    { en: 'Graham Miranda, features and licences', es: 'Graham Miranda, funciones y licencias' },
    'https://tech.grahammiranda.com/ai-coding-harness-comparison/'
  ]
]
