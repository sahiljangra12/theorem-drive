import probability from './probability'; import inference from './inference'; import regression from './regression'; import learning from './learning'; import calculus from './calculus'; import type { Exp } from '../types';
export const experiments: Exp[] = [...probability, ...inference, ...regression, ...learning, ...calculus];
