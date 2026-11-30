import { randomUUID } from 'node:crypto';

export type Message = {
  role: 'user' | 'assistant';
  content: string;
};

// What the rest of the program may ask of conversation storage.
// A database-backed version only has to implement these three methods.
export interface ConversationStore {
  create(): Promise<string>;
  history(id: string): Promise<Message[] | undefined>;
  append(id: string, messages: Message[]): Promise<void>;
}

export class MemoryStore implements ConversationStore {
  #conversations = new Map<string, Message[]>();

  async create() {
    const id = randomUUID();
    this.#conversations.set(id, []);
    return id;
  }

  async history(id: string) {
    const messages = this.#conversations.get(id);
    return messages ? [...messages] : undefined;
  }

  async append(id: string, messages: Message[]) {
    const existing = this.#conversations.get(id);
    if (!existing) throw new Error(`No conversation ${id}`);
    existing.push(...messages);
  }
}
