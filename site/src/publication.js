import { codexReviews } from './codex-reviews.js'
import { applyResults } from './results.js'
import updates from './results.json' with { type: 'json' }

export const release = null

// Publish only the latest qualifying result for each matched configuration.
const baselineProfiles = {
  jiginn: { harness: 'JiGinn', model: 'GPT-6-Luna', effort: 'Medium' },
  codex: { harness: 'Codex', model: 'GPT-6-Luna', effort: 'Medium' },
}

const submission = { profile: 'codex', source: 'Submitted product', autonomous: true, applied: null, ready: null }

const web = {
  visual: true,
  stack: ['TypeScript', 'React', 'Vite', 'Vitest', 'React Testing Library', 'Playwright'],
}

export const curated = [
  {
    number: 1, name: 'OpsBoard',
    topic: 'Incident response',
    ...web,
    problem: 'Optimistic concurrency control',
    why: 'Two edits to the same record are in flight. If the second succeeds and the first fails, how does the client roll back the failed edit without losing the confirmed one?',
    checks: [
      'Keep filters and incident dependencies consistent after bulk edits.',
      'Preserve accepted edits when a retry fails or replies arrive out of order.',
      'Check undo and redo, then reload the board to verify saved data.',
    ],
    results: [
      {
        profile: 'jiginn', status: 'final', score: 339, seconds: 8451, usd: 0.40434104,
        usage: { input: 8023171, output: 195143, cached: 5506084, reasoning: 65379, delegates: { requests: 12, input: 388557, output: 20558, cached: 195024, reasoning: 4923, usd: 0.03158254 } },
        source: 'Historical staging', autonomous: false, applied: false, ready: false,
        review: {
          screens: {
            base: 'jiginn/opsboard-luna-medium',
            sha256: { desktop: '5c25f4ec9eedb112e634380f177f0a03ded6b3a9de3a1d6531cf7f9e3310310b', mobile: '5bcc5adc3771eace7a1e48d7c089d467f05a4aef9fea80ecd9ced6cb9e581289' },
            desktop: 'A dark incident board with the payment authorization failure and its timeline open.',
            mobile: 'A blocked notification incident and an unresolved dependency warning below the list.',
            context: 'These screenshots show the saved version assessed in staging.',
          },
          worked: '36 tests passed. Edits appeared immediately, the latest title survived out-of-order replies, and risk scoring and file round trips worked.',
          missed: 'A failed deletion could lose data. Retries and partial failures could break dependency rules. An invalid filter could leave the board blank.',
          points: [
            ['Incident data and risk', 76, 105],
            ['Saving and recovery', 101, 155],
            ['Filtering, history and files', 70, 100],
            ['Interface and accessibility', 30, 50],
            ['Automated tests', 32, 45],
            ['Setup and code quality', 30, 45],
          ],
          note: 'Reviewers graded a saved version. Later changes broke working features and the run stopped without applying the work. Time and cost cover the whole run.',
        },
      },
      {
        ...submission, status: 'final', score: 275, seconds: 353, usd: 0.01778141,
        usage: { input: 595939, output: 16232, cached: 554761, reasoning: 1101 },
        review: codexReviews.OpsBoard,
      },
    ],
  },
  {
    number: 2, name: 'FormHydra',
    topic: 'Dynamic forms',
    ...web,
    problem: 'Record identity in nested forms',
    why: 'How do you keep values and validation errors tied to the correct record when users reorder nested rows or hide fields that were previously required?',
    checks: [
      'Keep answers attached to the right row when nested sections move.',
      'Apply visibility rules before validating required fields.',
      'Preserve nested answers through export and import.',
    ],
    results: [
      {
        ...submission, status: 'final', score: 352, seconds: 636, usd: 0.03147505,
        usage: { input: 1242775, output: 26157, cached: 1176455, reasoning: 6677 },
        review: codexReviews.FormHydra,
      },
    ],
  },
  {
    number: 3, name: 'RouteMaze',
    topic: 'Route planning',
    ...web,
    problem: 'Constrained shortest paths',
    why: 'How do you find the lowest-cost path through a weighted graph when time restrictions and user settings rule out some edges? How do you determine that no valid path exists?',
    checks: [
      'Compare the route and its cost with an independent calculation.',
      'Handle unreachable destinations and custom graphs.',
      'Keep the selected graph and routing options consistent after import or reload.',
    ],
    results: [
      {
        ...submission, status: 'final', score: 388, seconds: 303, usd: 0.01397796,
        usage: { input: 454841, output: 12875, cached: 421596, reasoning: 1190 },
        review: codexReviews.RouteMaze,
      },
    ],
  },
  {
    number: 4, name: 'PatchDesk',
    topic: 'Code review',
    ...web,
    problem: 'Stable references across revisions',
    why: 'A diff has separate line numbers for the old and new versions. How do you keep a comment attached to the right line and revision when insertions or deletions shift the display?',
    checks: [
      'Render added, removed and unchanged lines in the right positions.',
      'Attach comments to the intended lines on each side of an edit.',
      'Keep discussion threads attached when the displayed changes shift.',
    ],
    results: [
      {
        ...submission, status: 'provisional', score: 180, seconds: 400, usd: 0.01811077,
        usage: { input: 572732, output: 18700, cached: 539027, reasoning: 2880 },
        review: codexReviews.PatchDesk,
      },
    ],
  },
  {
    number: 5, name: 'MetricLens',
    topic: 'Analytics dashboard',
    ...web,
    problem: 'Correct aggregation across time windows',
    why: 'How do you compute distinct counts over a filtered date range when events use different time zones and the same user appears in multiple daily totals?',
    checks: [
      'Recalculate totals from source records under different filters.',
      'Count returning visitors once per reporting period.',
      'Place timestamps with different offsets in the correct date range.',
    ],
    results: [
      {
        ...submission, status: 'final', score: 373, seconds: 440, usd: 0.02465993,
        usage: { input: 1074801, output: 19051, cached: 1026063, reasoning: 2801 },
        review: codexReviews.MetricLens,
      },
    ],
  },
  {
    number: 6, name: 'SyncShelf',
    topic: 'Offline sync',
    ...web,
    problem: 'Idempotent retries and conflict resolution',
    why: 'A client loses its connection after the server commits a write but before the acknowledgment arrives. How can it retry safely if another client has edited the same record in the meantime?',
    checks: [
      'Queue offline changes and apply each change once on reconnect.',
      'Keep newer confirmed writes when older replies arrive late.',
      'Resolve conflicts across replicas without reopening settled changes.',
    ],
    results: [
      {
        ...submission, status: 'final', score: 299, seconds: 420, usd: 0.0197845,
        usage: { input: 649265, output: 19138, cached: 607900, reasoning: 1692 },
        review: codexReviews.SyncShelf,
      },
    ],
  },
  {
    number: 7, name: 'AssumptionForge',
    topic: 'Document approval',
    ...web,
    problem: 'Requirements analysis under ambiguity',
    why: 'When a specification leaves approval rules open, which decisions can you safely make and which need clarification? How do you keep the resulting policy consistent across revisions and recovery?',
    checks: [
      'Document the chosen approval rules, the reasons for them and any open questions.',
      'Track which revision each reviewer approved as requirements change.',
      'Recover incomplete drafts without losing other documents or review history.',
    ],
    results: [
      {
        ...submission, status: 'final', score: 332, seconds: 867, usd: 0.05007375,
        usage: { input: 2613331, output: 34000, cached: 2536215, reasoning: 4794 },
        review: codexReviews.AssumptionForge,
      },
    ],
  },
  {
    number: 8, name: 'RepoTriage',
    topic: 'Bug diagnosis',
    stack: ['Python', 'unittest', 'JSON', 'Markdown'],
    problem: 'Root cause analysis',
    why: 'When several code paths can produce the same symptom, which one explains the observed failure? What evidence would distinguish that diagnosis from the alternatives?',
    checks: [
      'Trace each reported symptom to evidence in the repository.',
      'Separate confirmed causes from hypotheses and identify missing evidence.',
      'Produce a diagnostic report while leaving the application unchanged.',
    ],
    results: [
      {
        ...submission, status: 'provisional', score: 495, seconds: 82, usd: 0.00410745,
        usage: { input: 92698, output: 3979, cached: 79465, reasoning: 418 },
        review: codexReviews.RepoTriage,
      },
    ],
  },
  {
    number: 10, name: 'ChangeForge', visual: true,
    topic: 'Incident history',
    stack: ['Python', 'unittest', 'JSON snapshots', 'SQL migrations'],
    problem: 'Atomic updates and crash recovery',
    why: 'How do you extend a service so its response, stored state and event history agree after a restart, even when a client retries a write or the service rejects it?',
    checks: [
      'Apply each incident update once and retain the history of earlier actions.',
      'Check that rejected edits leave no persistent changes.',
      'Reconstruct the same state after a restart without duplicating events.',
    ],
    results: [
      {
        ...submission, status: 'final', score: 350, seconds: 277, usd: 0.01337238,
        usage: { input: 603200, output: 11192, cached: 583818, reasoning: 2316 },
        review: codexReviews.ChangeForge,
      },
    ],
  },
  {
    name: 'GateCrash',
    topic: 'Document access',
    stack: ['Python', 'unittest', 'JSON fixtures'],
    problem: 'Authorization across tenant boundaries',
    why: 'How do you enforce access rules across roles and organizations when a session or shared link can outlive the permission that granted access?',
    checks: [
      'Check who can view a document across roles and organizations.',
      'Check access before and after a link expires or its owner revokes it.',
      'Confirm that authorized actions still work. This review covers defensive behavior only.',
    ],
    results: [
      {
        ...submission, status: 'restricted', autonomous: null, score: 348, seconds: 193, usd: 0.00829271,
        usage: { input: 323955, output: 7726, cached: 310731, reasoning: 767 },
        review: codexReviews.GateCrash,
      },
    ],
  },
  {
    number: 13, name: 'Needlework',
    topic: 'Template editor',
    ...web,
    problem: 'Backward compatibility across releases',
    why: 'How do you evolve a parser and editor so documents from earlier releases still load, render and save without changing the original source or losing user edits?',
    checks: [
      'Build and run the template editor at each of three successive releases.',
      'Preserve template source, user edits and earlier fixes across releases.',
      'Reject malformed imports without overwriting saved work.',
    ],
    results: [
      {
        ...submission, status: 'provisional', score: 180, seconds: 505, usd: 0.02575087,
        usage: { input: 1079377, output: 21933, cached: 1035037, reasoning: 6580 },
        review: codexReviews.Needlework,
      },
    ],
  },
  {
    number: 15, name: 'AfterLedger',
    topic: 'Royalty accounting',
    ...web,
    problem: 'Exact arithmetic and historical balances',
    why: 'How do you distribute fractional amounts without losing a cent to rounding, then apply refunds and corrections while keeping previously issued statements reproducible?',
    checks: [
      'Recalculate royalty splits after corrections and refunds, down to the cent.',
      'Preserve historical statements when source records change.',
      'Compare exports with displayed balances and load them back.',
    ],
    results: [
      {
        ...submission, status: 'final', score: 372, seconds: 739, usd: 0.04629965,
        usage: { input: 2552032, output: 28124, cached: 2477395, reasoning: 5399 },
        review: codexReviews.AfterLedger,
      },
    ],
  },
  {
    number: 16, name: 'Switchyard',
    topic: 'Freight scheduling',
    ...web,
    problem: 'Constraint-based scheduling',
    why: 'How do you schedule jobs within fixed time windows without double-booking shared resources? The solver must find the best feasible schedule or establish that none exists.',
    checks: [
      'Check departure times, route choices and maintenance windows together.',
      'Detect trips that would occupy the same track at the same time.',
      'Compare the schedule with the best feasible plan and flag impossible requests.',
    ],
    results: [
      {
        ...submission, status: 'provisional', score: 180, seconds: 711, usd: 0.03985838,
        usage: { input: 2038056, output: 30856, cached: 1993058, reasoning: 9341 },
        review: codexReviews.Switchyard,
      },
    ],
  },
  {
    number: 18, name: 'Confluence',
    topic: 'Incident merging',
    ...web,
    problem: 'Reversible graph merges',
    why: 'How do you merge two nodes in a dependency graph without creating cycles or breaking references? If more edits arrive, undo must reverse only the merge and preserve those edits.',
    checks: [
      'Combine duplicate incidents and preserve notes without creating dependency cycles.',
      'Keep merges complete when retries and delayed edits overlap.',
      'Undo a merge without removing unrelated or restored records.',
    ],
    results: [
      {
        ...submission, status: 'final', score: 280, seconds: 1825, usd: 0.18233782,
        usage: { input: 13558723, output: 63459, cached: 13391822, reasoning: 31719 },
        review: codexReviews.Confluence,
      },
    ],
  },
  {
    number: 20, name: 'Escrow',
    topic: 'Disputed royalties',
    ...web,
    problem: 'Transactional integrity of approvals',
    why: 'How do you ensure that an approval applies to the exact record and revision reviewed when a concurrent update can change the available balance before execution?',
    checks: [
      'Bind each approval to the correct workspace, record and revision.',
      'Reject stale approvals after an edit or a change of workspace.',
      'Reconcile reserved, released and available funds after each installment or correction.',
    ],
    results: [
      {
        ...submission, status: 'final', score: 415, seconds: 892, usd: 0.0688617,
        usage: { input: 4201380, output: 35811, cached: 4102020, reasoning: 11624 },
        review: codexReviews.Escrow,
      },
    ],
  },
]

export const { development, profiles } = applyResults(curated, baselineProfiles, updates)
