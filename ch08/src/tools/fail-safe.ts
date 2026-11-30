/**
 * Turn an unexpected exception into a result the model can act on.
 * The detail goes to our logs; the model sees only a safe summary.
 */
export function failSafe<I, O>(
  toolName: string,
  run: (input: I) => Promise<O>,
) {
  return async (input: I) => {
    try {
      return await run(input);
    } catch (error) {
      console.error(`[${toolName}] failed: ${String(error)}`);
      return {
        error: 'temporarily_unavailable',
        message: 'No response. Offer to hand over to a person.',
      };
    }
  };
}
