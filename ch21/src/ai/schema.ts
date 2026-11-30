import { z } from 'zod';

export const categories = [
  'booking',
  'availability',
  'change',
  'complaint',
  'damage_dispute',
  'other',
] as const;

export const urgencies = ['low', 'normal', 'high'] as const;

export const entitiesSchema = z.object({
  bookingRefs: z
    .array(z.string())
    .describe('Booking references as written, e.g. PPH-20931'),
  invoiceRefs: z
    .array(z.string())
    .describe('Invoice numbers as written, e.g. INV-77810'),
  equipment: z.array(z.string()).describe('Equipment named or implied'),
  dates: z
    .array(z.string())
    .describe('Dates or date ranges, worded as in the enquiry'),
  location: z
    .string()
    .nullable()
    .describe('Depot, town or site named; null if none'),
});

export const classificationSchema = z.object({
  rationale: z
    .string()
    .describe('One sentence quoting the words that decide the category'),
  category: z.enum(categories),
  urgency: z.enum(urgencies),
  entities: entitiesSchema,
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe('Your confidence that category and urgency are right'),
});

export type Category = (typeof categories)[number];
export type Entities = z.infer<typeof entitiesSchema>;
export type Classification = z.infer<typeof classificationSchema>;

// What the rest of the system receives: either a classification that
// passed every check, or a hand-off to a person with the reason why.
export type AbstainReason =
  | 'invalid_output'
  | 'failed_checks'
  | 'unclassifiable'
  | 'low_confidence';

export type TriageResult =
  | { status: 'classified'; classification: Classification }
  | {
      status: 'needs_person';
      reason: AbstainReason;
      detail: string;
      classification?: Classification;
    };
