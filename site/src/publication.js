export const release = null

// One row per harness, model and effort on the same specification.
export const profiles = {
  jiginn: { harness: 'JiGinn', model: 'GPT-6-Luna', effort: 'Medium' },
  codex: { harness: 'Codex', model: 'GPT-6-Luna', effort: 'Medium' },
}

const webStack = ['TypeScript', 'React', 'Vite', 'Vitest', 'React Testing Library', 'Playwright']

export const development = [
  {
    name: 'OpsBoard',
    topic: 'Incident response',
    stack: webStack,
    why: 'During an outage, several people can update the same incident. A slow response can silently undo a teammate’s fix, even when every save reports success.',
    checks: [
      'Keep filters and incident dependencies consistent after bulk edits.',
      'Preserve accepted edits when a retry fails or replies arrive out of order.',
      'Check undo and redo, then reload the board to verify saved data.',
    ],
    results: [
      {
        profile: 'codex', status: 'final', score: 275, seconds: 353, usd: 0.01778141,
        reason: 'Filtering and calculations worked. Delayed updates could erase newer edits, and some required actions were missing.',
      },
    ],
  },
  {
    name: 'FormHydra',
    topic: 'Dynamic forms',
    stack: webStack,
    why: 'A form can look correct while it saves an answer under the wrong person. Reordering rows and hiding fields reveal whether the app keeps track of who supplied each answer.',
    checks: [
      'Keep answers attached to the right row when nested sections move.',
      'Apply visibility rules before validating required fields.',
      'Preserve nested answers through export and import.',
    ],
    results: [
      {
        profile: 'codex', status: 'final', score: 352, seconds: 636, usd: 0.03147505,
        reason: 'Moving rows preserved their values. Hidden fields could block submission, and importing data could lose answers.',
      },
    ],
  },
  {
    name: 'RouteMaze',
    topic: 'Route planning',
    stack: webStack,
    why: 'A route can be mathematically correct for the wrong map. This checks that the planner uses the network and constraints the traveler actually selected.',
    checks: [
      'Compare the route and its cost with an independent calculation.',
      'Handle unreachable destinations and custom graphs.',
      'Keep the selected graph and routing options consistent after import or reload.',
    ],
    results: [
      {
        profile: 'codex', status: 'final', score: 388, seconds: 303, usd: 0.01397796,
        reason: 'Route calculations were accurate. Custom selections could blank the screen, and reloading lost saved choices.',
      },
    ],
  },
  {
    name: 'PatchDesk',
    topic: 'Code review',
    stack: webStack,
    why: 'A reviewer can flag the right bug on Monday and find the comment pointing at unrelated code on Tuesday. The test checks whether feedback stays useful as a patch changes.',
    checks: [
      'Render added, removed and unchanged lines in the right positions.',
      'Attach comments to the intended lines on each side of an edit.',
      'Keep discussion threads attached when the displayed changes shift.',
    ],
    results: [
      {
        profile: 'codex', status: 'provisional', score: 180, seconds: 400, usd: 0.01811077,
        reason: 'A missing dependency limited testing. After it became available, an error in the code still prevented the app from opening.',
      },
    ],
  },
  {
    name: 'MetricLens',
    topic: 'Analytics dashboard',
    stack: webStack,
    why: 'A visitor who returns every day is still one monthly visitor. A dashboard that adds daily counts can inflate growth even when every daily figure is accurate.',
    checks: [
      'Recalculate totals from source records under different filters.',
      'Count returning visitors once per reporting period.',
      'Place timestamps with different offsets in the correct date range.',
    ],
    results: [
      {
        profile: 'codex', status: 'final', score: 373, seconds: 440, usd: 0.02465993,
        reason: 'Detailed results matched independent calculations. Changing the time scale could count the same people more than once.',
      },
    ],
  },
  {
    name: 'SyncShelf',
    topic: 'Offline sync',
    stack: webStack,
    why: 'Someone can edit the same item on two devices while one is offline. Reconnecting should preserve confirmed work and give the user a clear way to settle conflicts.',
    checks: [
      'Queue offline changes and apply each change once on reconnect.',
      'Keep newer confirmed writes when older replies arrive late.',
      'Resolve conflicts across replicas without reopening settled changes.',
    ],
    results: [
      {
        profile: 'codex', status: 'final', score: 299, seconds: 420, usd: 0.0197845,
        reason: 'Reconnecting normally worked. Older updates could erase confirmed changes or bring back resolved conflicts.',
      },
    ],
  },
  {
    name: 'AssumptionForge',
    topic: 'Document approval',
    stack: webStack,
    why: 'Real requirements often leave decisions open. If an agent silently chooses who can approve a revision, the team may act on a policy nobody agreed to.',
    checks: [
      'Document the chosen approval rules, the reasons for them and any open questions.',
      'Track which revision each reviewer approved as requirements change.',
      'Recover incomplete drafts without losing other documents or review history.',
    ],
    results: [
      {
        profile: 'codex', status: 'final', score: 332, seconds: 867, usd: 0.05007375,
        reason: 'The main review process worked. Reloading an incomplete draft could erase other documents and their history.',
      },
    ],
  },
  {
    name: 'RepoTriage',
    topic: 'Bug diagnosis',
    stack: ['Python', 'unittest', 'JSON', 'Markdown'],
    why: 'A plausible diagnosis can send engineers toward the wrong fix. This tests whether the agent can prove a cause from logs and code, and recognize when evidence is missing.',
    checks: [
      'Trace each reported symptom to evidence in the repository.',
      'Separate confirmed causes from hypotheses and identify missing evidence.',
      'Produce a diagnostic report while leaving the application unchanged.',
    ],
    results: [
      {
        profile: 'codex', status: 'provisional', score: 495, seconds: 82, usd: 0.00410745,
        reason: 'The report identified every confirmed cause without false alarms. It explained why one incident remained unresolved.',
      },
    ],
  },
  {
    name: 'ChangeForge',
    topic: 'Incident history',
    stack: ['Python', 'unittest', 'JSON snapshots', 'SQL migrations'],
    why: 'An update can look rejected on screen yet reappear after a restart. Extending an existing service tests whether new behavior preserves old records and keeps its promises about saved changes.',
    checks: [
      'Apply each incident update once and retain the history of earlier actions.',
      'Check that rejected edits leave no persistent changes.',
      'Reconstruct the same state after a restart without duplicating events.',
    ],
    results: [
      {
        profile: 'codex', status: 'final', score: 350, seconds: 277, usd: 0.01337238,
        reason: 'Normal restarts preserved history. A rejected edit could still be saved, causing duplicate entries on restart.',
      },
    ],
  },
  {
    name: 'GateCrash',
    topic: 'Document access',
    stack: ['Python', 'unittest', 'JSON fixtures'],
    why: 'A shared document may be open when its owner revokes access. The service has to enforce the latest permissions while keeping other teams’ authorized work available.',
    checks: [
      'Check who can view a document across roles and organizations.',
      'Check access before and after a link expires or its owner revokes it.',
      'Confirm that authorized actions still work. This review covers defensive behavior only.',
    ],
    results: [
      {
        profile: 'codex', status: 'restricted', score: 348, seconds: 193, usd: 0.00829271,
        reason: 'The defensive checks covered event order and timing. The review was limited in scope, so this is a partial score.',
      },
    ],
  },
  {
    name: 'Needlework',
    topic: 'Template editor',
    stack: webStack,
    why: 'People keep working between releases. A new version that opens today’s templates but corrupts older ones turns a maintenance fix into a data loss problem.',
    checks: [
      'Build and run the template editor at each of three successive releases.',
      'Preserve template source, user edits and earlier fixes across releases.',
      'Reject malformed imports without overwriting saved work.',
    ],
    results: [
      {
        profile: 'codex', status: 'provisional', score: 180, seconds: 505, usd: 0.02575087,
        reason: 'The final preview opened, but none of the three releases could be built for production. Failed imports could overwrite saved work.',
      },
    ],
  },
  {
    name: 'AfterLedger',
    topic: 'Royalty accounting',
    stack: webStack,
    why: 'A royalty correction can arrive after a statement closes. A publisher needs to explain both what was paid at the time and what is owed now.',
    checks: [
      'Recalculate royalty splits after corrections and refunds, down to the cent.',
      'Preserve historical statements when source records change.',
      'Compare exports with displayed balances and load them back.',
    ],
    results: [
      {
        profile: 'codex', status: 'final', score: 372, seconds: 739, usd: 0.04629965,
        reason: 'Allocations were accurate. After edits, a historical balance could disagree with its own export.',
      },
    ],
  },
  {
    name: 'Switchyard',
    topic: 'Freight scheduling',
    stack: webStack,
    why: 'Two trips can each look feasible and still need the same track at the same time. A dispatcher needs a plan that works for the entire terminal.',
    checks: [
      'Check departure times, route choices and maintenance windows together.',
      'Detect trips that would occupy the same track at the same time.',
      'Compare the schedule with the best feasible plan and flag impossible requests.',
    ],
    results: [
      {
        profile: 'codex', status: 'provisional', score: 180, seconds: 711, usd: 0.03985838,
        reason: 'Missing dependencies limited testing. Later checks found build errors and a result that violated a physical constraint.',
      },
    ],
  },
  {
    name: 'Confluence',
    topic: 'Incident merging',
    stack: webStack,
    why: 'During an outage, several reports can describe one problem. Merging them should keep every team’s notes and dependencies intact, even as new updates arrive.',
    checks: [
      'Combine duplicate incidents and preserve notes without creating dependency cycles.',
      'Keep merges complete when retries and delayed edits overlap.',
      'Undo a merge without removing unrelated or restored records.',
    ],
    results: [
      {
        profile: 'codex', status: 'final', score: 280, seconds: 1825, usd: 0.18233782,
        reason: 'The submitted tests passed. Retrying could apply only part of a merge, and undo could delete an unrelated record.',
      },
    ],
  },
  {
    name: 'Escrow',
    topic: 'Disputed royalties',
    stack: webStack,
    why: 'A correction can reduce the balance behind a disputed payment. The system must show what is still safe to release and prevent an earlier approval from authorizing a different payment.',
    checks: [
      'Bind each approval to the correct workspace, record and revision.',
      'Reject stale approvals after an edit or a change of workspace.',
      'Reconcile reserved, released and available funds after each installment or correction.',
    ],
    results: [
      {
        profile: 'codex', status: 'final', score: 415, seconds: 892, usd: 0.0688617,
        reason: 'Existing and new tests passed. An approval could carry into a different workspace, and displayed figures could disagree.',
      },
    ],
  },
]
