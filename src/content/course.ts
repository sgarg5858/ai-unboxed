/**
 * The course manifest, in reading order and grouped into sections. Each chapter's content lives
 * in ./chapters and is loaded only when a reader opens it (see course/chapter-store.ts).
 *
 * To add a chapter: create a JSON file in ./chapters (copy an existing one; the $schema line gives
 * you autocomplete) and add an entry below with the same id and name as the file.
 * course.spec.ts checks that every entry matches its JSON. To add a topic, add a new section. A chapter marked
 * `soon: true` is a placeholder: its tab and outline entry say so. Slides refer to other chapters by id, not number, so reordering is safe.
 */
import type {
  ChapterContent,
  ChapterGroup,
  ChapterRef,
  SectionContent,
} from '../app/course/content.model';

// JSON imports are typed structurally with widened strings, so they're cast here.
const json = (file: Promise<{ default: unknown }>) => file.then((m) => m.default as ChapterContent);

/** A section whose chapters are nested in groups: `chapters` is the groups joined in order. */
const grouped = (
  id: string,
  name: string,
  groups: ChapterGroup[],
  opts: Pick<SectionContent, 'dim'> = {},
): SectionContent => ({
  id,
  name,
  groups,
  chapters: groups.flatMap((g) => g.chapters),
  ...opts,
});

export const SECTIONS: readonly SectionContent[] = [
  {
    id: 'roadmap',
    name: 'Roadmap',
    chapters: [
      {
        id: 'roadmap',
        name: 'Course roadmap',
        load: () => json(import('./chapters/23-roadmap.json')),
      },
    ],
  },
  {
    id: 'assistant',
    name: 'Assistant architecture',
    chapters: [
      {
        id: 'assistant',
        name: 'Assistant architecture',
        load: () => json(import('./chapters/01-assistant-architecture.json')),
      },
    ],
  },
  grouped('llm', 'LLM architecture', [
    {
      name: 'Building blocks',
      chapters: [
        {
          id: 'tokens',
          name: 'Tokens',
          load: () => json(import('./chapters/03-tokens.json')),
        },
        {
          id: 'embeddings',
          name: 'Embeddings',
          load: () => json(import('./chapters/04-embeddings.json')),
        },
        {
          id: 'transformer',
          name: 'Transformer architecture',
          load: () => json(import('./chapters/12-transformer-architecture.json')),
        },
        {
          id: 'attention',
          name: 'Attention',
          load: () => json(import('./chapters/05-attention.json')),
        },
        {
          id: 'mlp',
          name: 'The MLP layer',
          load: () => json(import('./chapters/22-mlp.json')),
        },
        {
          id: 'block',
          name: 'Parameters, depth and experts',
          load: () => json(import('./chapters/06-transformer-block.json')),
        },
        {
          id: 'walkthrough',
          name: 'One transformer layer in action',
          load: () => json(import('./chapters/14-end-to-end.json')),
        },
        {
          id: 'output',
          name: 'Choosing the next token',
          load: () => json(import('./chapters/07-output-inference.json')),
        },
      ],
    },
    {
      // In reading order: picking the next word, running it on GPUs (one GPU, then production),
      // and building with it (context, then caching).
      name: 'Inference',
      chapters: [
        {
          id: 'map',
          name: 'How an LLM runs on one GPU',
          load: () => json(import('./chapters/02-big-picture.json')),
        },
        {
          id: 'serving',
          name: 'Inference engineering: serving many users',
          load: () => json(import('./chapters/24-serving.json')),
          important: true,
        },
        {
          id: 'context-window',
          name: 'Context windows and prompt caching',
          load: () => json(import('./chapters/26-context-window.json')),
        },
      ],
    },
    {
      // The stages of training a model: pre-training builds the base model; post-training turns it
      // into an assistant (fine-tuning, reasoning); reinforcement learning makes it answer the way
      // people want (RLHF).
      name: 'Pre-training',
      parent: 'LLM training',
      chapters: [
        {
          id: 'training',
          name: 'Pre-training',
          load: () => json(import('./chapters/08-training.json')),
        },
      ],
    },
    {
      name: 'Post-training',
      parent: 'LLM training',
      chapters: [
        {
          id: 'post-training',
          name: 'From base model to assistant',
          load: () => json(import('./chapters/48-post-training.json')),
        },
        {
          id: 'fine-tuning',
          name: 'Fine-tuning and open models',
          load: () => json(import('./chapters/36-fine-tuning.json')),
        },
        {
          id: 'beyond-sft',
          name: 'Preference tuning, RL and distillation',
          load: () => json(import('./chapters/50-beyond-sft.json')),
        },
        {
          id: 'reasoning',
          name: 'Reasoning models',
          load: () => json(import('./chapters/09-reasoning-models.json')),
        },
      ],
    },
    {
      name: 'Reinforcement learning',
      parent: 'LLM training',
      chapters: [
        {
          id: 'rl',
          name: 'Reinforcement learning',
          load: () => json(import('./chapters/38-rl.json')),
        },
      ],
    },
    {
      name: 'Behaviour',
      parent: 'LLM training',
      chapters: [
        {
          id: 'hallucination',
          name: 'Why LLMs hallucinate',
          load: () => json(import('./chapters/10-why-llms-hallucinate.json')),
        },
      ],
    },
    {
      name: 'Multimodal LLMs',
      chapters: [
        {
          id: 'multimodal',
          name: 'Multimodal LLMs',
          load: () => json(import('./chapters/37-multimodal.json')),
        },
      ],
    },
  ]),
  // Follows the syllabus of Stanford's CS146S, "The Modern Software Developer" (Fall 2026): one
  // chapter per week.
  grouped('modern-dev', 'Modern software dev', [
    {
      name: 'How coding agents work',
      chapters: [
        {
          id: 'coding-agents',
          name: 'The internals of coding agents',
          load: () => json(import('./chapters/27-coding-agents.json')),
        },
        {
          id: 'advanced-context',
          name: 'Advanced context engineering',
          load: () => json(import('./chapters/28-advanced-context.json')),
        },
      ],
    },
    {
      name: 'Setting up your agent',
      chapters: [
        {
          id: 'agent-skills-cli',
          name: 'Agent skills and the CLI',
          load: () => json(import('./chapters/29-agent-skills-cli.json')),
        },
        {
          id: 'customising-agents',
          name: 'Customising your agent and repository',
          load: () => json(import('./chapters/30-customising-agents.json')),
        },
        {
          id: 'agent-ready',
          name: 'Agent-ready codebases',
          load: () => json(import('./chapters/20-agent-ready.json')),
        },
      ],
    },
    {
      name: 'Reviewing and securing',
      chapters: [
        {
          id: 'agentic-review',
          name: 'Agentic code review',
          load: () => json(import('./chapters/31-agentic-review.json')),
        },
        {
          id: 'agent-security',
          name: 'Security for coding agents',
          load: () => json(import('./chapters/32-agent-security.json')),
        },
      ],
    },
    {
      name: 'Scaling up',
      chapters: [
        {
          id: 'background-agents',
          name: 'Background agents',
          load: () => json(import('./chapters/33-background-agents.json')),
        },
        {
          id: 'software-factory',
          name: 'The software factory',
          load: () => json(import('./chapters/34-software-factory.json')),
        },
        {
          id: 'ai-native-team',
          name: 'The AI-native team and the future',
          load: () => json(import('./chapters/35-ai-native-team.json')),
        },
        {
          id: 'agent-habits',
          name: "Twelve habits from Claude Code's creator",
          load: () => json(import('./chapters/52-agent-habits.json')),
        },
      ],
    },
    {
      name: 'Building AI products',
      chapters: [
        {
          id: 'intelligent-ui',
          name: 'Intelligent UI: when the model builds the interface',
          load: () => json(import('./chapters/49-intelligent-ui.json')),
        },
      ],
    },
  ]),
  // Agents end to end: the loop and its context, the tools it calls, then how to test, secure and
  // watch it in production.
  grouped('agents', 'AI agents', [
    {
      name: 'Agents',
      chapters: [
        {
          id: 'agents',
          name: 'AI agents: models that act',
          load: () => json(import('./chapters/16-agents.json')),
        },
        {
          id: 'context',
          name: 'Context engineering',
          load: () => json(import('./chapters/17-context-engineering.json')),
        },
        {
          id: 'multi-agent',
          name: 'Multi-agent systems and orchestration',
          load: () => json(import('./chapters/53-multi-agent.json')),
        },
      ],
    },
    {
      name: 'Tools & MCP',
      chapters: [
        {
          id: 'tool-calling',
          name: 'Tool calling: how models use tools',
          load: () => json(import('./chapters/21-tool-calling.json')),
        },
        {
          id: 'mcp',
          name: 'MCP: connecting AI to tools and data',
          load: () => json(import('./chapters/15-mcp.json')),
          soon: true,
        },
      ],
    },
    {
      name: 'Evals',
      chapters: [
        {
          id: 'evals',
          name: 'Evals: measuring AI quality',
          load: () => json(import('./chapters/18-evals.json')),
        },
      ],
    },
    {
      name: 'Security',
      chapters: [
        {
          id: 'security',
          name: 'AI security: attacks and defences',
          load: () => json(import('./chapters/19-ai-security.json')),
        },
      ],
    },
    {
      name: 'Agents in production',
      chapters: [
        {
          id: 'observability',
          name: 'Agents in production: shipping and observability',
          load: () => json(import('./chapters/51-observability.json')),
        },
      ],
    },
    {
      name: 'Building agents in practice',
      chapters: [
        {
          id: 'building-agents',
          name: 'Building agents in practice',
          load: () => json(import('./chapters/54-building-agents.json')),
        },
      ],
    },
  ]),
  {
    id: 'rag',
    name: 'RAG',
    chapters: [
      {
        id: 'rag',
        name: 'Retrieval-augmented generation',
        load: () => json(import('./chapters/11-rag.json')),
      },
    ],
  },
  // World models: AI that predicts how the world changes, not just the next word.
  grouped(
    'world-models',
    'World models',
    [
      {
        name: 'Foundations',
        chapters: [
          {
            id: 'world-models-intro',
            name: 'What is a world model?',
            load: () => json(import('./chapters/39-world-models-intro.json')),
          },
          {
            id: 'model-based-rl',
            name: 'Learning in imagination',
            load: () => json(import('./chapters/40-model-based-rl.json')),
            soon: true,
          },
        ],
      },
      {
        name: 'Kinds of world models',
        chapters: [
          {
            id: 'video-world-models',
            name: 'Video models as world simulators',
            load: () => json(import('./chapters/41-video-world-models.json')),
            soon: true,
          },
          {
            id: 'interactive-worlds',
            name: 'Playable worlds',
            load: () => json(import('./chapters/42-interactive-worlds.json')),
            soon: true,
          },
          {
            id: 'jepa',
            name: 'Predicting in latent space: JEPA',
            load: () => json(import('./chapters/43-jepa.json')),
            soon: true,
          },
          {
            id: 'spatial-world-models',
            name: '3D and spatial world models',
            load: () => json(import('./chapters/44-spatial-world-models.json')),
            soon: true,
          },
        ],
      },
      {
        name: 'Using world models',
        chapters: [
          {
            id: 'world-models-robots',
            name: 'Robots and self-driving cars',
            load: () => json(import('./chapters/45-world-models-robots.json')),
            soon: true,
          },
          {
            id: 'world-models-agents',
            name: 'Training agents in simulated worlds',
            load: () => json(import('./chapters/46-world-models-agents.json')),
            soon: true,
          },
          {
            id: 'world-models-limits',
            name: 'Limits and open problems',
            load: () => json(import('./chapters/47-world-models-limits.json')),
            soon: true,
          },
        ],
      },
    ],
    { dim: true },
  ),
];

/**
 * Where a new reader lands (the bare URL, and unknown chapter ids): the Roadmap, opened in
 * Combined mode.
 */
export const START_CHAPTER = 'roadmap';

/** Every chapter in reading order. URLs and navigation use this flat list. */
export const CHAPTERS: readonly ChapterRef[] = SECTIONS.flatMap((s) => s.chapters);
