import { GoogleGenAI, Type } from '@google/genai';
import type {
  FamilyFeudRound,
  FastMoneyPrompt,
  FloorCategory,
  FloorCategoryType,
  FloorPromptType,
  JeopardyCategory,
  JeopardyQuestionType,
  MillionaireQuestion,
} from '../src/types.ts';

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Please set it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithRetryAndFallback<T>(
  prompt: string,
  systemInstruction: string,
  responseSchema: Record<string, unknown>
): Promise<T> {
  const ai = getClient();
  const models = [PRIMARY_MODEL, PRIMARY_MODEL, FALLBACK_MODEL];
  let lastError: unknown = null;

  for (let attempt = 0; attempt < models.length; attempt++) {
    const model = models[attempt];
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
      const text = (response.text ?? '').trim();
      if (!text) {
        throw new Error(`Empty response returned by ${model}`);
      }
      return JSON.parse(text) as T;
    } catch (err) {
      lastError = err;
      const delayMs = 450 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  const message =
    lastError instanceof Error ? lastError.message : 'Failed to generate game content with Gemini API.';
  throw new Error(message);
}

export interface GenerateJeopardyInput {
  topic: string;
  categoryCount: number;
  difficulty: 'casual' | 'balanced' | 'challenging';
  answersInQuestionFormat: boolean;
}

export interface GeneratedJeopardyResult {
  title: string;
  description: string;
  categories: JeopardyCategory[];
}

export async function generateJeopardyGame(
  input: GenerateJeopardyInput
): Promise<GeneratedJeopardyResult> {
  const count = Math.max(3, Math.min(6, Math.round(input.categoryCount || 5)));
  const values = [200, 400, 600, 800, 1000];

  const prompt = `Create a complete Jeopardy game board on the topic: "${input.topic}".
Difficulty: ${input.difficulty}.
Generate exactly ${count} distinct categories, and for each category generate exactly 5 clues corresponding to values ${values.join(', ')} (ascending difficulty from 200 to 1000).
Mix question types across clues: "identification", "multiple_choice", "true_false", and "fill_in_the_blank".
For "multiple_choice" clues, provide 4 plausible options in the options array.
For "true_false" clues, set options to ["True", "False"].
For "identification" and "fill_in_the_blank", options can be an empty array.
${
  input.answersInQuestionFormat
    ? 'Format every answer in classic Jeopardy question style starting with "What is...", "Who is...", "Where is...", or "What are...".'
    : 'Format every answer as a concise, direct factual answer (no "What is..." phrasing).'
}
Mark 1 or 2 higher-value clues (600 or 800) across the board with isDailyDouble: true.`;

  const systemInstruction =
    'You are an expert television game show writer crafting accurate, entertaining, unambiguous trivia boards.';

  const schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      description: { type: Type.STRING },
      categories: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            clues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  value: { type: Type.INTEGER },
                  questionType: { type: Type.STRING },
                  clue: { type: Type.STRING },
                  answer: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  isDailyDouble: { type: Type.BOOLEAN },
                },
                required: ['value', 'questionType', 'clue', 'answer'],
              },
            },
          },
          required: ['title', 'clues'],
        },
      },
    },
    required: ['title', 'description', 'categories'],
  };

  interface RawJeopardy {
    title: string;
    description: string;
    categories: {
      title: string;
      clues: {
        value: number;
        questionType: string;
        clue: string;
        answer: string;
        options?: string[];
        isDailyDouble?: boolean;
      }[];
    }[];
  }

  const raw = await generateWithRetryAndFallback<RawJeopardy>(prompt, systemInstruction, schema);
  const validTypes = new Set<JeopardyQuestionType>([
    'identification',
    'multiple_choice',
    'true_false',
    'fill_in_the_blank',
  ]);

  let dailyDoublesUsed = 0;
  const categories: JeopardyCategory[] = (raw.categories || []).slice(0, count).map((cat, ci) => ({
    id: `ai_cat_${Date.now()}_${ci}`,
    title: cat.title || `Category ${ci + 1}`,
    clues: (cat.clues || []).slice(0, 5).map((cl, qi) => {
      const qType: JeopardyQuestionType = validTypes.has(cl.questionType as JeopardyQuestionType)
        ? (cl.questionType as JeopardyQuestionType)
        : 'identification';
      const isDD = Boolean(cl.isDailyDouble) && dailyDoublesUsed < 2;
      if (isDD) dailyDoublesUsed += 1;
      return {
        id: `ai_clue_${Date.now()}_${ci}_${qi}`,
        value: values[qi] ?? cl.value ?? (qi + 1) * 200,
        questionType: qType,
        clue: cl.clue,
        answer: cl.answer,
        options:
          qType === 'multiple_choice'
            ? (cl.options && cl.options.length >= 2 ? cl.options.slice(0, 4) : ['Option A', 'Option B', 'Option C', 'Option D'])
            : qType === 'true_false'
              ? ['True', 'False']
              : undefined,
        isDailyDouble: isDD,
      };
    }),
  }));

  return {
    title: raw.title || `${input.topic} Jeopardy`,
    description: raw.description || `AI-generated Jeopardy board about ${input.topic}.`,
    categories,
  };
}

export interface GenerateFamilyFeudInput {
  topic: string;
  roundCount: number;
  difficulty: 'casual' | 'balanced' | 'challenging';
  includeFastMoney: boolean;
}

export interface GeneratedFamilyFeudResult {
  title: string;
  description: string;
  rounds: FamilyFeudRound[];
  fastMoneyPrompts: FastMoneyPrompt[];
}

export async function generateFamilyFeudGame(
  input: GenerateFamilyFeudInput
): Promise<GeneratedFamilyFeudResult> {
  const roundsWanted = Math.max(2, Math.min(6, Math.round(input.roundCount || 4)));

  const prompt = `Create a complete Family Feud survey game centered on the theme: "${input.topic}".
Difficulty / Niche level: ${input.difficulty}.
Generate exactly ${roundsWanted} survey rounds.
For each round:
- Write an engaging "We surveyed 100 people..." style prompt (without necessarily repeating "100 people" in every single question, keep prompts natural and fun).
- Provide 6 to 8 ranked survey answers ordered from highest points to lowest points.
- The points for the answers in each round MUST sum to approximately 100 (ideally 95 to 100).
- Set round multiplier to 1 for early rounds, 2 for the second-to-last round, and 3 for the final main round.
${
  input.includeFastMoney
    ? 'Also generate exactly 5 short Fast Money rapid-fire survey prompts, each with 4 to 5 top ranked answers and realistic survey points summing ~90-100.'
    : 'Also generate 5 bonus Fast Money prompts so they are ready if enabled.'
}`;

  const systemInstruction =
    'You are a veteran Family Feud head writer creating relatable, funny, crowd-pleasing survey prompts with realistic survey point distributions.';

  const schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      description: { type: Type.STRING },
      rounds: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            prompt: { type: Type.STRING },
            multiplier: { type: Type.INTEGER },
            answers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  points: { type: Type.INTEGER },
                },
                required: ['text', 'points'],
              },
            },
          },
          required: ['prompt', 'multiplier', 'answers'],
        },
      },
      fastMoneyPrompts: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            prompt: { type: Type.STRING },
            topAnswers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  points: { type: Type.INTEGER },
                },
                required: ['text', 'points'],
              },
            },
          },
          required: ['prompt', 'topAnswers'],
        },
      },
    },
    required: ['title', 'description', 'rounds', 'fastMoneyPrompts'],
  };

  interface RawFeud {
    title: string;
    description: string;
    rounds: {
      prompt: string;
      multiplier: number;
      answers: { text: string; points: number }[];
    }[];
    fastMoneyPrompts: {
      prompt: string;
      topAnswers: { text: string; points: number }[];
    }[];
  }

  const raw = await generateWithRetryAndFallback<RawFeud>(prompt, systemInstruction, schema);

  const rounds: FamilyFeudRound[] = (raw.rounds || []).slice(0, roundsWanted).map((r, ri) => {
    const mult: 1 | 2 | 3 =
      ri === roundsWanted - 1 && roundsWanted >= 3
        ? 3
        : ri === roundsWanted - 2 && roundsWanted >= 3
          ? 2
          : 1;
    const sorted = [...(r.answers || [])]
      .slice(0, 8)
      .sort((a, b) => (b.points || 0) - (a.points || 0))
      .map((a, ai) => ({
        id: `ai_ffa_${Date.now()}_${ri}_${ai}`,
        text: a.text,
        points: Math.max(1, Math.round(a.points || 5)),
      }));
    return {
      id: `ai_ffr_${Date.now()}_${ri}`,
      prompt: r.prompt,
      multiplier: mult,
      answers: sorted,
    };
  });

  const fastMoneyPrompts: FastMoneyPrompt[] = (raw.fastMoneyPrompts || []).slice(0, 5).map((fm, fi) => ({
    id: `ai_fm_${Date.now()}_${fi}`,
    prompt: fm.prompt,
    topAnswers: [...(fm.topAnswers || [])]
      .slice(0, 5)
      .sort((a, b) => (b.points || 0) - (a.points || 0))
      .map((a) => ({
        text: a.text,
        points: Math.max(1, Math.round(a.points || 10)),
      })),
  }));

  return {
    title: raw.title || `${input.topic} Family Feud`,
    description: raw.description || `AI-generated Family Feud survey pack on ${input.topic}.`,
    rounds,
    fastMoneyPrompts,
  };
}

export interface GenerateMillionaireInput {
  topic: string;
  difficulty: 'casual' | 'balanced' | 'challenging';
}

export interface GeneratedMillionaireResult {
  title: string;
  description: string;
  questions: MillionaireQuestion[];
}

export async function generateMillionaireGame(
  input: GenerateMillionaireInput
): Promise<GeneratedMillionaireResult> {
  const prompt = `Create a complete 15-question "Who Wants to Be a Millionaire" game on the topic: "${input.topic}".
Difficulty profile: ${input.difficulty}.
Generate exactly 15 multiple-choice questions ordered strictly from easiest (Question 1, ₱1,000) to hardest (Question 15, ₱1,000,000).
- Questions 1–5: Accessible warm-up questions leading to Safe Haven 1 (₱10,000).
- Questions 6–10: Medium-hard questions leading to Safe Haven 2 (₱150,000).
- Questions 11–15: Challenging trivia escalating to the ₱1,000,000 finale.
Each question must have:
- "question": unambiguous trivia question
- "options": array of exactly 4 plausible distinct choices
- "correctIndex": integer 0, 1, 2, or 3 indicating the single correct option
- "explanation": concise 1-sentence host note explaining why the answer is correct.`;

  const systemInstruction =
    'You are the head question writer for Who Wants to Be a Millionaire, writing crisp, factual, progressively harder 4-option multiple choice questions with zero ambiguity.';

  const schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      description: { type: Type.STRING },
      questions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            correctIndex: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
          },
          required: ['question', 'options', 'correctIndex', 'explanation'],
        },
      },
    },
    required: ['title', 'description', 'questions'],
  };

  interface RawMillionaire {
    title: string;
    description: string;
    questions: {
      question: string;
      options: string[];
      correctIndex: number;
      explanation?: string;
    }[];
  }

  const raw = await generateWithRetryAndFallback<RawMillionaire>(prompt, systemInstruction, schema);

  const questions: MillionaireQuestion[] = (raw.questions || []).slice(0, 15).map((q, idx) => {
    const opts = (q.options || []).slice(0, 4);
    while (opts.length < 4) opts.push(`Option ${opts.length + 1}`);
    const safeIdx = Math.max(0, Math.min(3, Math.round(q.correctIndex ?? 0))) as 0 | 1 | 2 | 3;
    return {
      id: `ai_mq_${Date.now()}_${idx}`,
      question: q.question || `Question ${idx + 1}`,
      options: [opts[0], opts[1], opts[2], opts[3]],
      correctIndex: safeIdx,
      explanation: q.explanation || '',
    };
  });

  return {
    title: raw.title || `${input.topic} Millionaire`,
    description: raw.description || `15-question Who Wants to Be a Millionaire challenge on ${input.topic}.`,
    questions,
  };
}

export interface GenerateTheFloorInput {
  topic: string;
  categoryCount: number;
  categoryType?: FloorCategoryType;
  difficulty: 'casual' | 'balanced' | 'challenging';
}

export interface GeneratedTheFloorResult {
  title: string;
  description: string;
  categories: FloorCategory[];
}

const VALID_FLOOR_TYPES = new Set<FloorCategoryType>([
  'flags',
  'landmarks',
  'food',
  'fruits_veggies',
  'animals',
  'sea_creatures',
  'brands',
  'music',
  'science',
  'sports',
  'vehicles',
  'movies',
  'philippines',
  'objects',
  'mythology',
  'nature',
  'clothing',
  'dinosaurs',
  'ph_politics',
  'opm',
  'celebrities',
  'travel',
  'anime',
  'kpop_kdrama',
  'gaming',
  'ph_agriculture',
  'custom',
]);

function sanitizeFloorSvgToDataUrl(rawSvg?: string): string | undefined {
  if (!rawSvg) return undefined;
  const match = rawSvg.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return undefined;
  let svg = match[0]
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<text[\s\S]*?>[\s\S]*?<\/text>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
  if (!/viewBox=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg viewBox="0 0 300 200"');
  }
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export async function generateTheFloorGame(
  input: GenerateTheFloorInput
): Promise<GeneratedTheFloorResult> {
  const count = Math.max(4, Math.min(18, Math.round(input.categoryCount || 8)));
  const focusHint =
    input.categoryType && input.categoryType !== 'custom'
      ? `Prioritize or align heavily with the "${input.categoryType}" category style while keeping ${count} distinct picture categories.`
      : `Create ${count} varied, punchy picture categories suitable for instant visual identification.`;

  const prompt = `Create a complete "The Floor" head-to-head rapid-fire PICTURE duel game centered on: "${input.topic}".
Difficulty: ${input.difficulty}.
${focusHint}
Generate exactly ${count} categories, and inside EACH category generate 14 distinct rapid-fire PICTURE items.
Contestants will ONLY look at the picture and say what it is aloud—no sentences or reading clues are shown!
Rules for every item:
- "answer": Crisp, unambiguous 1–3 word target answer (what the contestant says aloud when seeing the picture).
- "categoryType": One of "flags", "landmarks", "food", "fruits_veggies", "animals", "sea_creatures", "brands", "music", "science", "sports", "vehicles", "movies", "philippines", "objects", "mythology", "nature", "clothing", "dinosaurs", "custom".
- "promptType": Use "image" (default, paired with a crisp custom SVG illustration in "svg") OR "flag" ONLY for countries using a 2-letter ISO code in "visualCode".
- "svg": A clean, colorful, recognizable <svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg">...</svg> picture depicting the item clearly using geometric shapes/paths/gradients. CRITICAL: Do NOT include ANY <text>, letters, words, or labels inside the SVG!
- "prompt": Short 2–4 word accessible image alt label (e.g., "Coffee mug picture").`;

  const systemInstruction =
    'You are the visual puzzle designer for The Floor TV game show. Contestants identify pure text-free pictures as fast as possible on a 45-second clock.';

  const schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      description: { type: Type.STRING },
      categories: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            categoryType: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  promptType: { type: Type.STRING },
                  visualCode: { type: Type.STRING },
                  svg: { type: Type.STRING },
                  prompt: { type: Type.STRING },
                  answer: { type: Type.STRING },
                },
                required: ['answer'],
              },
            },
          },
          required: ['title', 'categoryType', 'items'],
        },
      },
    },
    required: ['title', 'description', 'categories'],
  };

  interface RawFloor {
    title: string;
    description: string;
    categories: {
      title: string;
      categoryType: string;
      items: {
        promptType?: string;
        visualCode?: string;
        svg?: string;
        prompt?: string;
        answer: string;
      }[];
    }[];
  }

  const raw = await generateWithRetryAndFallback<RawFloor>(prompt, systemInstruction, schema);

  const categories: FloorCategory[] = (raw.categories || []).slice(0, count).map((cat, ci) => {
    const cType: FloorCategoryType = VALID_FLOOR_TYPES.has(cat.categoryType as FloorCategoryType)
      ? (cat.categoryType as FloorCategoryType)
      : input.categoryType || 'custom';
    return {
      id: `ai_flcat_${Date.now()}_${ci}`,
      title: cat.title || `Category ${ci + 1}`,
      categoryType: cType,
      items: (cat.items || []).slice(0, 18).map((it, ii) => {
        const svgUrl = sanitizeFloorSvgToDataUrl(it.svg);
        const isFlag =
          it.promptType === 'flag' &&
          typeof it.visualCode === 'string' &&
          /^[A-Za-z]{2}$/.test(it.visualCode.trim());
        const pType: FloorPromptType = isFlag
          ? 'flag'
          : svgUrl
            ? 'image'
            : 'visual_card';
        return {
          id: `ai_flit_${Date.now()}_${ci}_${ii}`,
          promptType: pType,
          visualCode: isFlag
            ? it.visualCode!.trim().toUpperCase()
            : it.visualCode || cType,
          imageUrl: svgUrl,
          prompt: (it.prompt || '').trim() || 'Picture prompt',
          hint: '',
          answer: it.answer || 'Answer',
        };
      }),
    };
  });

  return {
    title: raw.title || `${input.topic} — The Floor`,
    description:
      raw.description ||
      `AI-generated ${count}-category picture duel board on ${input.topic}.`,
    categories,
  };
}

export async function generateTheFloorSingleCategory(input: {
  topic: string;
  categoryType?: FloorCategoryType;
  itemCount?: number;
}): Promise<FloorCategory> {
  const res = await generateTheFloorGame({
    topic: input.topic,
    categoryCount: 4,
    categoryType: input.categoryType,
    difficulty: 'balanced',
  });
  const first = res.categories[0];
  if (first) {
    return {
      ...first,
      title: input.topic.trim(),
      categoryType: input.categoryType || first.categoryType,
      items: first.items.slice(0, input.itemCount || 16),
    };
  }
  return {
    id: `ai_flcat_${Date.now()}`,
    title: input.topic.trim(),
    categoryType: input.categoryType || 'custom',
    items: [],
  };
}


