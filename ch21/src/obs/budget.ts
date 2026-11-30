import { APICallError, wrapLanguageModel } from 'ai';
import type { LanguageModel } from 'ai';
import type { Pool } from 'pg';
import { callContext } from './context.ts';
import { spentToday } from './cost.ts';

export class BudgetExceededError extends Error {
  tenant: string;
  constructor(tenant: string) {
    super(`Daily model budget spent for ${tenant}`);
    this.tenant = tenant;
  }
}

type V4 = Extract<LanguageModel, { specificationVersion: 'v4' }>;

// Chooses the model for each call from the tenant's spend today:
//   under `soft` of the budget  -> the primary model
//   between `soft` and the cap  -> the cheaper model
//   at the cap                  -> refuse
// The cheaper model also answers when the primary one is down.
export function budgetModel(opts: {
  primary: LanguageModel;
  cheaper: LanguageModel;
  pool: Pool;
  defaultMicroUsd: number;
  soft?: number;
}) {
  const primary = opts.primary as V4;
  const cheaper = opts.cheaper as V4;
  const soft = opts.soft ?? 0.8;

  async function limitFor(tenant: string) {
    const { rows } = await opts.pool.query(
      'select daily_micro_usd from tenant_budget where tenant = $1',
      [tenant],
    );
    return Number(rows[0]?.daily_micro_usd ?? opts.defaultMicroUsd);
  }

  return wrapLanguageModel({
    model: primary,
    middleware: {
      wrapGenerate: async ({ doGenerate, params }) => {
        const tenant = callContext.getStore()?.tenant ?? 'unknown';
        const [spent, cap] = await Promise.all([
          spentToday(opts.pool, tenant),
          limitFor(tenant),
        ]);
        if (spent >= cap) throw new BudgetExceededError(tenant);

        const useCheaper = async () => {
          const reply = await cheaper.doGenerate(params);
          // Say which model answered, so it is priced correctly.
          return {
            ...reply,
            response: { ...reply.response, modelId: cheaper.modelId },
          };
        };
        if (spent >= cap * soft) return useCheaper();
        try {
          return await doGenerate();
        } catch (error) {
          const down =
            APICallError.isInstance(error) &&
            (error.statusCode === 429 || (error.statusCode ?? 0) >= 500);
          if (down) return useCheaper();
          throw error;
        }
      },
    },
  });
}
