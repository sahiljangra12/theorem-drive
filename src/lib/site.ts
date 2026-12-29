export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Internal link that works under /theorem-drive/ and at any other base. */
export const url = (p = '/') => BASE + (p.startsWith('/') ? p : '/' + p);
export const REPO = 'https://github.com/sahiljangra12/theorem-drive';
export const primary: [string, string][] = [['Research', '/research/'], ['Mathematics', '/mathematics/'], ['Statistics', '/statistics/'], ['Laboratories', '/laboratories/'], ['Experiments', '/experiments/'], ['Publications', '/publications/'], ['Library', '/library/']];
export const groups: [string, [string, string][]][] = [
  ['Learn', [['Mathematics', '/mathematics/'], ['Linear algebra', '/linear-algebra/'], ['Calculus', '/calculus/'], ['Probability', '/probability/'], ['Statistics', '/statistics/'], ['Inference', '/inference/'], ['Regression', '/regression/'], ['Theorems', '/theorems/'], ['Derivations', '/derivations/']]],
  ['Apply', [['Causal inference', '/causal-inference/'], ['Econometrics', '/econometrics/'], ['Machine learning', '/machine-learning/'], ['Optimization', '/optimization/'], ['Computational science', '/computational-science/'], ['Simulation', '/simulation/']]],
  ['Do', [['Laboratories', '/laboratories/'], ['Experiments', '/experiments/'], ['Notebooks', '/notebooks/'], ['Datasets', '/datasets/'], ['Research questions', '/research-questions/'], ['Protocol builder', '/protocol-builder/'], ['Challenges', '/research-challenges/']]],
  ['Research', [['Research program', '/research/'], ['Publications', '/publications/'], ['Literature', '/literature/'], ['2027 calendar', '/calendar/'], ['Methods and standards', '/methods/'], ['Corrections', '/corrections/']]],
  ['Site', [['Library', '/library/'], ['Search', '/search/'], ['About', '/about/'], ['Brand', '/brand/'], ['Accessibility', '/accessibility/']]],
];
import H from '../data/heights.json';
/** Reserve the measured height of a tool so that the page does not jump when it loads. */
export const room = (k: string) => { const h = (H as Record<string, number[]>)[k]; return h ? `--hm:${h[0]}px;--hd:${h[1]}px` : undefined; };
