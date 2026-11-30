// How far to trust a source, by site. Set by people, not the model.
export type Tier = 'primary' | 'trade' | 'vendor' | 'unrated';

const sites: Record<string, Tier> = {
  'hse-notes.example': 'primary',
  'liftwise.example': 'trade',
  'fleetnews.example': 'trade',
  'eventhire-watch.example': 'trade',
  'brightbay-depots.example': 'vendor',
  'voltlift-deals.example': 'vendor',
};

export const tier = (url: string): Tier =>
  sites[new URL(url).hostname] ?? 'unrated';
