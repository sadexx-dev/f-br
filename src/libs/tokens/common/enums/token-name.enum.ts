import { ValuesOf } from 'src/common/types';

export const ETokenName = {
  ACCESS_TOKEN: 'accessToken',
} as const;

export type ETokenName = ValuesOf<typeof ETokenName>;
