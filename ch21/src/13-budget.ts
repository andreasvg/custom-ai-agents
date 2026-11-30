import { generateText } from 'ai';
import { pool } from './db.ts';
import { mockProvider } from './mock.ts';
import { BudgetExceededError, budgetModel } from './obs/budget.ts';
import { callContext } from './obs/context.ts';
import { meterModel } from './obs/meter.ts';

await pool.query('truncate llm_usage');
await pool.query(
  `insert into tenant_budget values ('hirewell.example', 4000)
   on conflict (tenant) do update set daily_micro_usd = 4000`,
);

function stack(primaryDown: boolean) {
  const primary = mockProvider({
    modelId: 'gpt-5.4-mini', latencyMs: 1, down: primaryDown,
  });
  const cheaper = mockProvider({ modelId: 'gpt-5.4-nano', latencyMs: 1 });
  return meterModel(
    budgetModel({
      primary: primary.model,
      cheaper: cheaper.model,
      pool,
      defaultMicroUsd: 1_000_000,
    }),
    pool,
  );
}

type Stack = ReturnType<typeof stack>;

async function ask(tenant: string, model: Stack, n: number) {
  return callContext.run({ tenant, messageId: `b-${n}` }, async () => {
    try {
      const { response } = await generateText({
        model, prompt: `Enquiry ${n}`, maxRetries: 0,
      });
      return response.modelId;
    } catch (error) {
      if (error instanceof BudgetExceededError) return 'none';
      throw error;
    }
  });
}

const healthy = stack(false);
const answers: string[] = [];
for (let n = 1; n <= 12; n++) {
  answers.push(await ask('hirewell.example', healthy, n));
}
const short = answers.map((a) => a.replace('gpt-5.4-', ''));
console.log('cap 4000:', short.join(' '));

const down = stack(true);
const one = await ask('marquee-co.example', down, 1);
console.log('primary down:', one);

const { rows } = await pool.query(
  `select tenant, model, count(*)::int as calls,
          sum(cost_micro_usd)::int as micro_usd
     from llm_usage group by 1, 2 order by 1, 2`,
);
console.table(rows);
await pool.end();
