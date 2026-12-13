# Misconception Atlas

A student can pick 1/4 over 1/6 while believing that bigger denominators always mean bigger pieces. A two-tier question makes that contradiction visible. Misconception Atlas pairs a mathematical answer with a reason, lets learners test an idea in an SVG model, then checks it in a different context.

## Run locally

Use Node.js 22.12+ on the 22.x line or Node.js 24 and npm. From the project root, run these commands in a network-enabled development environment.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To run the test suite, check types, build the production bundle and serve it locally, use the following commands.

```sh
npm test
npm run build
npm run preview
```

The output is in `dist/`. No environment variables, accounts, API keys, backend or paid services are required.

## Explore

- **Diagnostic** has 18 questions. Choose an answer and then a reason. You can edit the answer before submitting. Each completed pair is saved immediately.
- **My Atlas** shows baseline statistics, priorities, a clickable and keyboard-accessible SVG map, and paired transfer results. Open a node to see its evidence, move the slider, then take the transfer re-test after at least one baseline response for that concept.
- **Teacher View** ranks nine teaching priorities by the number of hidden responses in a deterministic synthetic class of 32 learners. Each row covers 64 responses. The two dots represent the current session, excluded from class totals.
- **Judge Demo Mode** opens a fully answered synthetic session. Follow the green banner to unit fractions, transfer, comparison and the class view. Exit to recover personal results. Reloading exits demo mode.

## Interpreting evidence

| Answer | Reason | Signal |
| --- | --- | --- |
| Correct | Correct | True Mastery |
| Correct | Incorrect | Hidden Misconception (False Positive) |
| Incorrect | Correct | Procedural Slip |
| Incorrect | Incorrect | Conceptual Gap |

Accuracy counts correct answers among completed pairs. Mastery counts pairs with both tiers correct. The app's **false-positive rate** divides hidden responses by all correct answers. A dash indicates no correct answers. This educational measure differs from the statistical false-positive rate used for classifiers.

The map groups nine concepts under three topics with two baseline probes per concept. If probes disagree, the node displays the first applicable signal in this order — hidden misconception, conceptual gap, procedural slip, true mastery, unassessed. Unattempted concepts have no score. The latest transfer overrides the node color. Unresolved items with no transfer come first in the practice queue. Baseline statistics stay fixed for completed questions.

Before and after counts use one baseline signal and one latest transfer per matched concept. Completing a second baseline probe can update that concept's baseline signal. For consistent comparisons, finish the initial set before retesting. Each concept has one transfer question, so retries can reflect recall. Feedback between probes can influence later responses. A selected reason is evidence to discuss, never a definitive diagnosis.

## Privacy and storage

The application makes no analytics or learner-data requests. It stores only completed choice indices keyed by item ID in browser localStorage under `math-atlas-v1`. Unsaved choices disappear on navigation. If storage is blocked, results remain in memory for the page lifetime. The circular arrow resets the active session after confirmation. Reset personal results on shared devices. Demo results stay in memory. All class and demo records are synthetic.

## Deployment

### Vercel

1. Push the project to a Git repository and import it in Vercel.
2. Select the Vite preset, repository root, Node 22 or 24, build command `npm run build` and output directory `dist`.
3. Deploy and smoke-test Judge Demo Mode and a refresh. Views use in-page state, so no route rewrites are necessary.

### GitHub Pages

1. Run the local tests and production build. The Vite configuration uses relative asset URLs for project subpaths.
2. On a dedicated publishing branch such as `gh-pages`, publish the **contents** of `dist/` at the branch root. Include an empty `.nojekyll` file. Keep project sources on their original branch.
3. In repository Settings → Pages choose Deploy from a branch, the publishing branch and `/ (root)`. Save and open the published URL. Republish the build after changes.

## Code and licenses

- `src/engine/items.ts` contains the catalog and all 27 questions. `diagnostic.ts` contains scoring, synthetic records and persistence validation.
- `src/engine/__tests__/diagnostic.test.ts` checks independent calculations, reason keys, all choice pairings, priorities, persistence and cohort totals.
- `src/Art.tsx`, `Lab.tsx`, `Views.tsx` and `main.tsx` implement original inline SVG art, interactions and navigation.
- React 19 and React DOM render the interface. Vite and its React plugin bundle it. Tailwind CSS v4 and its Vite plugin provide utilities and base styling. Vitest runs tests with Node assertions. These libraries and the Node and React type declarations use MIT licenses. TypeScript uses Apache-2.0.

Original project code and content are distributed under the [MIT License](LICENSE). Third-party packages retain their own licenses.
