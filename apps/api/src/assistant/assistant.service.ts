import { GoogleGenAI } from '@google/genai';
import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';

import { config } from '../config.js';
import type { Role } from '../users/user.schema.js';
import { type ISection, siteSections } from './site-sections.js';

const ANSWER_MODEL = 'gemini-3.5-flash-lite';
const EMBEDDING_MODEL = 'gemini-embedding-2';
const VECTOR_SIZE = 768;
const SECTIONS_IN_PROMPT = 4;
// for one request; the site waits 30 seconds for the whole answer
const TIMEOUT = 12_000;

type IIndexedSection = ISection & { vector: number[] };

const getInstruction = (role: Role) => `You are the assistant of the website Cardfile.
Answer questions about the site using only the documentation sections from the message.
If they say that the site cannot do something, answer that it is not possible.
If they do not contain the answer, say that you can only help with the site. Never invent features.
The person asking has the "${role}" role. Mention it only when the answer depends on the role.
Write in the language of the question, even though the documentation is in English.
Use 1-4 short sentences of plain text without Markdown.
Keep the names of buttons and pages in English, as they are on the site.`;

// the vectors are normalized, so this is their cosine similarity
const getSimilarity = (first: number[], second: number[]) =>
  first.reduce((sum, value, index) => sum + value * second[index], 0);

@Injectable()
export class AssistantService {
  private readonly logger = new Logger(AssistantService.name);
  private readonly gemini =
    config.geminiApiKey &&
    new GoogleGenAI({ apiKey: config.geminiApiKey, httpOptions: { timeout: TIMEOUT } });

  private sections?: Promise<IIndexedSection[]>;

  async ask(question: string, role: Role) {
    if (!this.gemini) {
      throw new ServiceUnavailableException('The assistant is not set up: add GEMINI_API_KEY');
    }

    try {
      const sections = await this.findSections(this.gemini, question);
      const documentation = sections.map(({ title, text }) => `## ${title}\n${text}`).join('\n\n');
      const { output_text: answer } = await this.gemini.interactions.create(
        {
          model: ANSWER_MODEL,
          system_instruction: getInstruction(role),
          input: `Documentation:\n\n${documentation}\n\nQuestion: ${question}`,
          generation_config: { thinking_level: 'minimal' },
          // Google does not keep the request
          store: false,
        },
        // by default, it is repeated 4 more times
        { retries: { strategy: 'none' } },
      );

      if (!answer) throw new Error('Gemini returned an empty answer');

      return answer;
    } catch (error) {
      this.logger.error(error);
      throw new ServiceUnavailableException('The assistant is unavailable. Try again in a minute.');
    }
  }

  private async findSections(gemini: GoogleGenAI, question: string) {
    // indexed once, on the first question, and again only after an error
    this.sections ??= this.indexSections(gemini).catch((error) => {
      this.sections = undefined;
      throw error;
    });

    const [ sections, vector ] = await Promise.all([
      this.sections,
      this.embed(gemini, `task: question answering | query: ${question}`),
    ]);

    return sections
      .map((section) => ({ ...section, similarity: getSimilarity(section.vector, vector) }))
      .sort((first, second) => second.similarity - first.similarity)
      .slice(0, SECTIONS_IN_PROMPT);
  }

  // the model merges several texts of one request into a single vector
  private indexSections(gemini: GoogleGenAI) {
    return Promise.all(
      siteSections.map(async (section) => ({
        ...section,
        vector: await this.embed(gemini, `title: ${section.title} | text: ${section.text}`),
      })),
    );
  }

  private async embed(gemini: GoogleGenAI, contents: string) {
    const { embeddings } = await gemini.models.embedContent({
      model: EMBEDDING_MODEL,
      contents,
      config: { outputDimensionality: VECTOR_SIZE },
    });
    const vector = embeddings?.[0]?.values;

    if (!vector) throw new Error('Gemini returned no embedding');

    return vector;
  }
}
