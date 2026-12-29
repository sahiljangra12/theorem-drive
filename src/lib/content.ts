import { sections } from './render'; import nb from '../data/notebooks.json'; import ds from '../data/datasets.json'; import papers from '../data/papers.json'; import snippets from '../data/snippets.json'; import { experiments } from '../labs/experiments'; import { distributions } from '../engine/distributions';
const load = (g: Record<string, unknown>) => Object.entries(g).map(([p, s]) => { const { meta, sections: sec } = sections(s as string); return { id: p.split('/').pop()!.replace('.md', ''), meta: meta as Record<string, string>, sec }; });
const order = ['Core mathematics', 'Linear algebra', 'Applied mathematics', 'Probability', 'Statistics', 'Causal inference'];
export const concepts = load(import.meta.glob('../../mathematics/definitions/*.md', { query: '?raw', import: 'default', eager: true })).sort((a, b) => order.indexOf(a.meta.area) - order.indexOf(b.meta.area));
export const theorems = load(import.meta.glob('../../mathematics/theorems/*.md', { query: '?raw', import: 'default', eager: true })).sort((a, b) => a.meta.title.localeCompare(b.meta.title));
export const notebooks = nb as any[], datasets = ds as any[], works = papers as any[], snippetOut = snippets as Record<string, string>; export { experiments, distributions };
const modOf: Record<string, string> = {}; import P from '../labs/experiments/probability'; import I from '../labs/experiments/inference'; import R from '../labs/experiments/regression'; import L from '../labs/experiments/learning'; import C from '../labs/experiments/calculus'; P.forEach((e) => (modOf[e.id] = 'p')); I.forEach((e) => (modOf[e.id] = 'i')); R.forEach((e) => (modOf[e.id] = 'r')); L.forEach((e) => (modOf[e.id] = 'l')); C.forEach((e) => (modOf[e.id] = 'c')); export const mod = (id: string) => modOf[id];
export const exp = (id: string) => { const e = experiments.find((x) => x.id === id); if (!e) throw new Error(`No experiment ${id}`); return e; }; export const concept = (id: string) => { const c = concepts.find((x) => x.id === id); if (!c) throw new Error(`No concept ${id}`); return c; }; export const theorem = (id: string) => { const c = theorems.find((x) => x.id === id); if (!c) throw new Error(`No theorem ${id}`); return c; };
concepts.forEach((c) => exp(c.meta.exp)); theorems.forEach((c) => exp(c.meta.exp));
export interface Lab { id: string; title: string; blurb: string; parts: { h: string; p: string; tool?: string; part?: string; exps?: string[]; calcs?: boolean }[]; notes: string[]; }
export const labs: Lab[] = [
  { id: 'linear-algebra', title: 'Linear algebra laboratory', blurb: 'Move vectors, apply matrices and see projections, eigenvectors and singular values respond.', parts: [{ h: 'Vectors in the plane', p: 'Add, subtract, project and measure angles.', tool: 'linalg', part: 'vectors' }, { h: 'Matrix transformations', p: 'Choose or type a matrix and watch the plane move. Green lines mark real eigenvector directions.', tool: 'linalg', part: 'transform' }, { h: 'Least squares and principal components', p: 'Two different ideas of the best line through the same points.', tool: 'linalg', part: 'lsq' }, { h: 'Vectors in three dimensions', p: 'Cross products, projections and a view you can turn.', tool: 'linalg', part: 'space' }, { h: 'Matrix multiplication', p: 'Sizes are checked before anything is computed.', tool: 'linalg', part: 'multiply' }], notes: ['Rank uses singular values above 10⁻¹⁰ of the largest. A nearly singular matrix can sit on either side of that line.', 'Least squares uses Householder QR with column pivoting. No tool here inverts XᵀX.', 'Eigenvectors and singular vectors are defined only up to sign.'] },
  { id: 'calculus-optimization', title: 'Calculus and optimization laboratory', blurb: 'Type a function, inspect its slope and area, then watch five optimizers move across real surfaces.', parts: [{ h: 'Function explorer', p: 'Tangent, integral and Taylor polynomial for a function you type.', tool: 'calculus', part: 'explore' }, { h: 'Optimization workspace', p: 'Pick a surface, a method and a learning rate. Compare convergence, zig-zagging and divergence.', tool: 'calculus', part: 'optimise' }, { h: 'More experiments', p: 'Limits, integration, series and step sizes.', exps: ['secant-to-tangent', 'riemann-sums', 'taylor-polynomials', 'series-convergence', 'learning-rate', 'stochastic-gradient', 'finite-difference-error', 'euler-method'] }], notes: ['Expressions go through our own parser. Nothing you type is executed as code.', 'Derivatives use central differences with one Richardson step. At kinks we compare both sides and report that no derivative was found.', 'Only convex objectives come with a global guarantee, and only for suitable step sizes.'] },
  { id: 'probability', title: 'Probability laboratory', blurb: 'Twelve experiments that place exact theory next to seeded simulation.', parts: [{ h: 'Experiments', p: 'Each has parameter controls, a seed, single steps and a results file.', exps: ['coin-tossing', 'dice-sums', 'with-or-without-replacement', 'conditional-tree', 'bayesian-updating', 'base-rates', 'random-walk', 'monte-carlo-pi', 'joint-normal', 'expected-value-game', 'sampling-distribution', 'averages-that-never-settle'] }], notes: ['Agreement between a simulation and a formula is a check, not a proof.', 'Random numbers come from the xoshiro128** generator. They are suitable for simulation and not for security.'] },
  { id: 'distributions', title: 'Probability distribution explorer', blurb: 'Nineteen distributions with exact probabilities, quantiles, samples and comparisons.', parts: [{ h: 'Explorer', p: 'The gold area is the probability you asked for.', tool: 'distributions' }], notes: ['All 19 laws are checked against SciPy in the body and in the tails, and eight of them against R as well.', 'The height of a density is not a probability. It can exceed 1.', 'Undefined and infinite moments are reported as such.'] },
  { id: 'inference', title: 'Statistical inference laboratory', blurb: 'Fifteen calculators that state their assumptions, show their working and suggest alternatives.', parts: [{ h: 'Calculators', p: 'Choose by research question. The tool never picks a test for you.', calcs: true }, { h: 'Ideas behind the calculators', p: '', exps: ['interval-coverage', 'proportion-coverage', 'p-values-under-the-null', 'power-curve', 'multiple-testing', 'bootstrap-means', 'optional-stopping'] }], notes: ['Failing to reject a hypothesis is not evidence for it. Use the equivalence test to argue that a difference is small.', 'Your data stay in your browser.'] },
  { id: 'regression', title: 'Regression workspace', blurb: 'Fit linear, logistic, Poisson and penalised models, and read the diagnostics before the coefficients.', parts: [{ h: 'Workspace', p: 'Add or remove points, or load a dataset.', tool: 'regression' }, { h: 'Demonstrations', p: 'Seven ways a regression can mislead.', exps: ['simpsons-paradox', 'collinearity', 'omitted-variable', 'extrapolation', 'regression-to-the-mean', 'ridge-path', 'lasso-path'] }], notes: ['Coefficients that cannot be estimated are named and left blank, as in R.', 'Rows with missing values are counted and reported, never dropped silently.', 'A coefficient is an association unless a design makes it more.'] },
  { id: 'causal-inference', title: 'Causal inference laboratory', blurb: 'Draw a causal graph, find what must be adjusted for, and test designs where the true effect is known.', parts: [{ h: 'Causal graph editor', p: 'You supply the arrows. The tool applies the back-door criterion to them.', tool: 'causal' }, { h: 'Designs and failures', p: 'Every simulation knows its true effect, so you can see the bias.', exps: ['omitted-variable', 'collider-bias', 'bias-amplification', 'parallel-trends', 'weak-instruments', 'discontinuity-bandwidth'] }], notes: ['The editor never infers arrows from data. Correlations alone cannot reveal them.', 'The answers are only as good as the graph.', 'The back-door criterion is sufficient, not necessary: other identification strategies exist.'] },
  { id: 'statistical-learning', title: 'Statistical learning laboratory', blurb: 'See why complex models can predict worse, and how evaluation goes wrong.', parts: [{ h: 'Experiments', p: 'All models are fitted in your browser.', exps: ['bias-variance', 'polynomial-overfitting', 'cross-validation', 'ridge-path', 'lasso-path', 'tree-depth', 'nearest-neighbours', 'logistic-boundary', 'pca-directions', 'neural-approximation', 'evaluation-leakage'] }], notes: ['Test sets here are drawn from the known process and are never used to choose a model.', 'Scaling and feature selection happen inside each training fold, except where the leakage experiment breaks that rule on purpose.'] },
  { id: 'bayesian', title: 'Bayesian statistics laboratory', blurb: 'Combine a prior with data, compare priors and read the result in both Bayesian and frequentist terms.', parts: [{ h: 'Conjugate models', p: 'Exact posteriors for proportions, means and rates.', tool: 'bayes' }, { h: 'Watch a belief change', p: '', exps: ['bayesian-updating', 'base-rates'] }], notes: ['The likelihood is not a probability distribution for the parameter. It is drawn scaled to area 1 so that shapes can be compared.', 'A credible interval depends on the prior. A confidence interval describes a procedure.'] },
  { id: 'monte-carlo', title: 'Monte Carlo engine', blurb: 'Compare estimators against a known truth, with bias, coverage and Monte Carlo error reported together.', parts: [{ h: 'Engine', p: 'Runs in a background thread. Progress counts finished replicates, and you can cancel at any time.', tool: 'montecarlo' }, { h: 'Related experiments', p: '', exps: ['monte-carlo-pi', 'bootstrap-means', 'interval-coverage'] }], notes: ['Runs stop after 60 seconds to protect your device.', 'A result holds for the settings you ran. It does not prove a general statement.'] },
  { id: 'experimental-design', title: 'Experimental design simulator', blurb: 'Plan a randomised experiment, repeat it a thousand times and see what the design can detect.', parts: [{ h: 'Simulator', p: 'Set the effect, sample, blocks, noncompliance, attrition and measurement error.', tool: 'design' }, { h: 'Planning experiments', p: '', exps: ['power-curve', 'optional-stopping', 'regression-to-the-mean'] }], notes: ['Everything here is simulated. No people take part.', 'Attrition is random in this model. In real trials people often leave for reasons tied to the outcome, which causes bias.', 'Research with people needs ethical review first.'] },
];
export interface Topic { id: string; title: string; blurb: string; areas: string[]; labs: string[]; exps: string[]; ths: string[]; nbs: string[]; body?: string; }
const eA = (...a: string[]) => experiments.filter((e) => a.includes(e.area)).map((e) => e.id);
export const topics: Topic[] = [
  { id: 'linear-algebra', title: 'Linear algebra', blurb: 'Vectors, matrices and the geometry that regression and data analysis are built on.', areas: ['Linear algebra'], labs: ['linear-algebra'], exps: ['pca-directions', 'collinearity'], ths: ['linear-transformations', 'orthogonal-projection-theorem', 'cauchy-schwarz', 'pca-optimality'], nbs: ['03-longley-regression'] },
  { id: 'calculus', title: 'Calculus', blurb: 'Limits, slopes, areas and approximations, with the errors shown.', areas: ['Core mathematics'], labs: ['calculus-optimization'], exps: eA('Calculus'), ths: ['convex-local-global'], nbs: [] },
  { id: 'probability', title: 'Probability', blurb: 'How to reason about uncertain outcomes, from coin tosses to limit theorems.', areas: ['Probability'], labs: ['probability', 'distributions'], exps: eA('Probability'), ths: ['bayes-rule', 'law-of-total-expectation', 'law-of-total-variance', 'markovs-inequality', 'chebyshevs-inequality', 'jensens-inequality', 'weak-law-of-large-numbers', 'central-limit-theorem'], nbs: ['01-sampling-means'] },
  { id: 'statistics', title: 'Statistics', blurb: 'Learning about a population from a sample, and saying how sure you are.', areas: ['Statistics'], labs: ['inference', 'regression', 'bayesian', 'experimental-design'], exps: eA('Inference', 'Bayesian'), ths: ['unbiased-sample-variance', 'maximum-likelihood', 'gauss-markov', 'normal-equations'], nbs: ['02-interval-coverage', '08-bayes-quality', '09-tutoring-trial'] },
  { id: 'inference', title: 'Statistical inference', blurb: 'Estimation, intervals, tests, power and their usual misreadings.', areas: ['Statistics'], labs: ['inference', 'monte-carlo'], exps: eA('Inference'), ths: ['unbiased-sample-variance', 'maximum-likelihood', 'central-limit-theorem'], nbs: ['02-interval-coverage', '09-tutoring-trial'], body: `## Distinctions worth keeping

| These differ | How |
|---|---|
| Standard deviation and standard error | The first describes individuals. The second describes an estimate, and shrinks with $n$. |
| Confidence and prediction intervals | The first is for a mean or parameter. The second is for one new observation, and is wider. |
| Statistical and practical significance | A tiny effect can have a tiny p-value in a large sample. Read the interval. |
| Not rejecting and showing equivalence | Little data rejects nothing. Equivalence needs a margin set in advance. |
| Paired and independent samples | Pairs share something. Ignoring that wastes precision or gives wrong errors. |
| One-sided and two-sided tests | The direction must be chosen before seeing the data. |

## Properties of estimators

- **Bias**: the average error over repeated samples.
- **Consistency**: the estimate approaches the truth as $n$ grows. A biased estimator can be consistent, and an unbiased one inconsistent.
- **Efficiency**: a smaller variance than competitors under stated conditions.
- **Robustness**: little change when assumptions fail slightly.` },
  { id: 'regression', title: 'Regression', blurb: 'Describing how an outcome varies with predictors, and knowing when to stop trusting the line.', areas: ['Statistics'], labs: ['regression'], exps: eA('Regression'), ths: ['normal-equations', 'gauss-markov', 'omitted-variable-bias'], nbs: ['03-longley-regression', '04-penguins-simpson'], body: `## The same regression in five programs

All five fit bill depth on bill length and species in the penguins file. The Python and R versions were executed and agree; see [notebook 04](/notebooks/04-penguins-simpson/). The Stata, SPSS and Excel versions were **not executed here**, because those programs need their own licenses.

\`\`\`
# Python (executed)
smf.ols("bill_depth_mm ~ bill_length_mm + C(species)", d).fit().summary()

# R (executed)
summary(lm(bill_depth_mm ~ bill_length_mm + species, data = d))

* Stata (not executed; requires a Stata license)
encode species, generate(sp)
regress bill_depth_mm bill_length_mm i.sp, vce(hc3)

* SPSS (not executed; requires an SPSS license)
UNIANOVA bill_depth_mm BY species WITH bill_length_mm
  /PRINT=PARAMETER /DESIGN=bill_length_mm species.

Excel (not executed; requires Excel): put bill length and two 0/1 species columns in B:D, depth in A
=LINEST(A2:A343, B2:D343, TRUE, TRUE)
\`\`\`

## Reading diagnostics

- **Residuals against fitted**: a curve suggests a missing term; a funnel suggests unequal variance.
- **Q–Q plot**: heavy tails matter most for prediction intervals and small samples.
- **Leverage and Cook's distance**: high values mark points that pull the line. Check them; do not delete them by rule.
- **Variance inflation**: large values mean the data cannot separate two effects. Dropping a variable changes the question.` },
  { id: 'causal-inference', title: 'Causal inference', blurb: 'What would have happened otherwise, and which assumptions let data speak to it.', areas: ['Causal inference'], labs: ['causal-inference', 'experimental-design'], exps: eA('Causal inference'), ths: ['omitted-variable-bias', 'bias-amplification-formula'], nbs: ['05-training-confounding', '06-difference-in-differences', '12-regression-discontinuity', '09-tutoring-trial'], body: `## Designs, and what each one asks you to believe

| Design | Key assumption | What breaks it | Reading |
|---|---|---|---|
| Randomised experiment | Assignment is random and kept | Differential dropout, interference between units | [Rubin 1974](https://doi.org/10.1037/h0037350) |
| Regression adjustment, matching, weighting | No unmeasured confounding, and overlap | A hidden common cause; groups with no counterparts | [Rosenbaum and Rubin 1983](https://doi.org/10.1093/biomet/70.1.41) |
| Difference-in-differences | Parallel trends without treatment | Shocks or trends that differ by group | [Roth 2022](https://doi.org/10.1257/aeri.20210236) |
| Regression discontinuity | Everything else is smooth at the cutoff | People control their exact score | [Imbens and Lemieux 2008](https://doi.org/10.1016/j.jeconom.2007.05.001) |
| Instrumental variables | The instrument acts only through the exposure | A direct effect; a weak first stage | [Angrist, Imbens and Rubin 1996](https://doi.org/10.1080/01621459.1996.10476902) |
| Fixed effects | Unmeasured causes are constant over time | Confounders that change over time | Notebook 10 |
| Synthetic control | A weighted mix of others tracks the treated unit | Poor pre-treatment fit; spillovers | [Abadie, Diamond and Hainmueller 2010](https://doi.org/10.1198/jasa.2009.ap08746) |
| Interrupted time series | The old trend would have continued | Another change at the same time | |

## Which variables to adjust for

- **Common causes** of exposure and outcome: adjust.
- **Mediators**, on the path from exposure to outcome: do not adjust when you want the total effect.
- **Colliders**, common effects: do not adjust, and do not select the sample on them.
- **Causes of exposure only**: adjusting can amplify bias from hidden confounders.

## Staggered adoption

When groups adopt at different times and effects change over time, a two-way fixed-effects regression compares late adopters with groups already treated. Some comparisons can then enter with the wrong sign ([Goodman-Bacon 2021](https://doi.org/10.1016/j.jeconom.2021.03.014)). Estimators that use only not-yet-treated or never-treated groups avoid this ([Callaway and Sant'Anna 2021](https://doi.org/10.1016/j.jeconom.2020.12.001)).

## A flat pre-trend is not proof

Tests before treatment have limited power, and conditioning on passing them can make bias worse ([Roth 2022](https://doi.org/10.1257/aeri.20210236)). Try it in the parallel trends experiment below.` },
  { id: 'econometrics', title: 'Econometrics', blurb: 'Statistical methods for economic questions, where experiments are rare and data are tangled.', areas: [], labs: ['regression', 'causal-inference'], exps: ['parallel-trends', 'weak-instruments', 'discontinuity-bandwidth', 'omitted-variable'], ths: ['omitted-variable-bias', 'gauss-markov'], nbs: ['10-energy-panel', '06-difference-in-differences', '11-sql-gdp', '03-longley-regression', '12-regression-discontinuity'], body: `## Case study: energy use and income

A complete, reproducible study using public data. Run it in [notebook 10](/notebooks/10-energy-panel/).

| Item | What we did |
|---|---|
| Economic theory | Energy is an input to production and a consumer good, so demand should rise with income. Its share can fall as economies shift to services. |
| Research question | Is the relationship between energy use and income the same between countries and within them? |
| Outcome | Log primary energy per person |
| Explanatory variable | Log GDP per person |
| Identification | None for a causal effect. The aim is to compare two associations. |
| Specification | $\\log E_{it}=\\beta\\log G_{it}+\\alpha_i+\\gamma_t+\\varepsilon_{it}$ |
| Standard errors | Clustered by country: 162 clusters |
| Main result | Pooled 1.29 (SE 0.03). Within countries 0.60 (SE 0.08). |
| Robustness | A 2012–2022 change model gives 0.52 |
| Threats to validity | Prices, climate and industry move with income. Countries with gaps in the data are excluded. GDP is a reconstructed series. |
| What it does not show | What would happen to energy use if a policy raised income |

## Choosing a method

| Data | First choice | Watch for |
|---|---|---|
| One period, many units | Regression with robust errors | Omitted variables |
| Many units over time | Fixed effects, errors clustered by unit | Reverse causality and changing confounders |
| Policy adopted by some units | Difference-in-differences | Parallel trends; staggered timing |
| Time series | Model the dependence, then test forecasts on later data | Two trending series look related even when they are not |
| Binary or count outcome | Logistic or Poisson regression | Coefficients are not marginal effects |
| Units near each other | Check residuals for spatial correlation | Neighbours are not independent |

## Fixed or random effects?

Random effects assume that unit differences are unrelated to the predictors. If they are related, the estimate is biased and fixed effects are safer. Fixed effects use only variation within units, so they cannot estimate anything that never changes.` },
  { id: 'machine-learning', title: 'Machine learning', blurb: 'Prediction seen through mathematics: error, complexity and honest evaluation.', areas: [], labs: ['statistical-learning'], exps: eA('Machine learning'), ths: ['bias-variance-decomposition', 'pca-optimality', 'gradient-descent-rate'], nbs: ['07-ridge-lasso'], body: `## Four kinds of error

- **Training error**: on the data used to fit. Always optimistic.
- **Test error**: on new data from the same source. The quantity of interest.
- **Irreducible error**: the noise that no model removes.
- **Generalisation gap**: test error minus training error.

## Why a more complex model can do worse

More flexibility lowers bias and raises variance. Beyond some point the second effect is larger. Regularisation, averaging and more data all reduce variance.

## An evaluation routine that does not leak

1. Set aside a test set and do not look at it.
2. Put every step that learns from data inside the cross-validation folds: scaling, imputation, feature selection and tuning.
3. Choose the model by cross-validation.
4. Use the test set once.

Choosing features on all the data first is a documented source of false success ([Ambroise and McLachlan 2002](https://doi.org/10.1073/pnas.102102699)). So is reporting the tuning error as performance ([Varma and Simon 2006](https://doi.org/10.1186/1471-2105-7-91)).

TensorIgnition is Sahil Lab's division for AI and computing. TheoremDrive works without it.` },
  { id: 'optimization', title: 'Optimization', blurb: 'Finding the best value of a function, and knowing whether you really have.', areas: ['Applied mathematics'], labs: ['calculus-optimization'], exps: eA('Optimization'), ths: ['gradient-descent-rate', 'convex-local-global', 'jensens-inequality'], nbs: ['07-ridge-lasso'] },
  { id: 'computational-science', title: 'Computational science', blurb: 'How computers represent numbers, where they lose them and how to notice.', areas: ['Applied mathematics'], labs: ['monte-carlo', 'calculus-optimization'], exps: [...eA('Computational science'), 'riemann-sums', 'monte-carlo-pi'], ths: ['normal-equations'], nbs: ['03-longley-regression'], body: `## Habits that prevent wrong numbers

- Compare floating-point numbers with a tolerance, never with exact equality.
- Compute a small tail probability directly and not as one minus a large one.
- Solve linear systems by factorisation. Do not form an inverse.
- Record seeds, versions and hardware. The last digits can differ between machines.
- Check one answer you can work out by hand before trusting a thousand you cannot.

Working paper [TD-2026-03](/research/td-2026-03/) measures how many digits four least-squares algorithms keep.` },
  { id: 'simulation', title: 'Simulation', blurb: 'Learning how a method behaves by using it where the truth is known.', areas: [], labs: ['monte-carlo', 'experimental-design'], exps: [...eA('Simulation'), 'sampling-distribution', 'bootstrap-means', 'bias-variance', 'omitted-variable'], ths: ['weak-law-of-large-numbers'], nbs: ['01-sampling-means'], body: `## What a simulation report must contain

Aim, data-generating process, estimand, methods, performance measures, number of replicates, seed and Monte Carlo error. This follows the structure recommended by [Morris, White and Crowther (2019)](https://doi.org/10.1002/sim.8086).

## How many replicates?

For a rate near $p$, the Monte Carlo standard error is $\\sqrt{p(1-p)/R}$. To know a 5% error rate to within about ±0.4 percentage points (95% limits), you need roughly $R=11{,}400$.

## What a simulation cannot do

It shows behaviour at the settings you tried. It cannot prove a theorem, and it says nothing about real data that do not resemble the simulated process.` },
];
