export const release = null

// One row per harness, model and effort on the same specification.
export const profiles = {
  jiginn: { harness: 'JiGinn', model: 'GPT-6-Luna', effort: 'Medium' },
  codex: { harness: 'Codex', model: 'GPT-6-Luna', effort: 'Medium' },
}

// Codex ran only the synthetic assignments accepted for comparison.
export const syntheticStarts = 34
export const synthetic = [
  {
    name: 'Peak detection',
    language: 'C17',
    checks: [
      'Identify peaks and warning periods in a series of readings.',
      'Handle gaps, quiet periods and readings exactly at the threshold.',
      'Compare library and command-line results and reject malformed input.',
    ],
    results: [
      {
        profile: 'jiginn', status: 'final', score: 473, seconds: 244, usd: 0.01391002,
        reason: 'All 26 groups of checks passed. The tests missed a length limit, and the guide left out how much space the output needed.',
      },
      {
        profile: 'codex', status: 'final', score: 479, seconds: 108, usd: 0.00631502,
        reason: 'All 26 groups of checks passed. The documentation was complete, but the submitted tests missed a length limit.',
      },
    ],
  },
  {
    name: 'Caption timing',
    language: 'Python',
    checks: [
      'Clip and reorder captions as source segments move in an edit.',
      'Join continuous cues while preserving gaps and silent sections.',
      'Check command output and reject invalid caption data.',
    ],
    results: [
      {
        profile: 'jiginn', status: 'final', score: 474, seconds: 312, usd: 0.02026486,
        reason: 'All 16 groups of checks passed. The code repeated some calculations and replaced an existing command test.',
      },
      {
        profile: 'codex', status: 'final', score: 480, seconds: 100, usd: 0.00537248,
        reason: 'All 16 groups of checks passed. The original command test stayed in place. Reviewers deducted points for code quality and documentation.',
      },
    ],
  },
  {
    name: 'Frame repair',
    language: 'C++17',
    checks: [
      'Repair values using the correct neighboring samples and median.',
      'Check edge positions, adjacent defects and repair limits.',
      'Preserve existing calls and accept command options in either order.',
    ],
    results: [
      {
        profile: 'jiginn', status: 'final', score: 480, seconds: 402, usd: 0.01899222,
        reason: 'All 19 groups of checks passed. Both option orders worked, but the submitted tests covered only one.',
      },
      {
        profile: 'codex', status: 'final', score: 480, seconds: 128, usd: 0.00727551,
        reason: 'All 19 groups of checks passed. The review awarded full points for behavior and deducted points for code quality and documentation.',
      },
    ],
  },
  {
    name: 'Region detection',
    language: 'C17',
    checks: [
      'Find connected regions and calculate their bounding boxes.',
      'Apply filtering, ordering and output limits consistently.',
      'Check boundary cells and reject invalid grid rows and options.',
    ],
    results: [
      {
        profile: 'jiginn', status: 'provisional', score: 486, seconds: 570, usd: 0.04406325,
        reason: 'All 23 groups of checks passed. Documentation received full marks. The remaining deductions were for code quality.',
      },
      {
        profile: 'codex', status: 'provisional', score: 480, seconds: 115, usd: 0.00725744,
        reason: 'All 23 groups of checks passed. The run used different temporary storage because the required location was unavailable.',
      },
    ],
  },
]

export const development = [
  {
    name: 'OpsBoard',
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
    checks: [
      'Compare routes and costs against an independent calculation.',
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
    checks: [
      'Recalculate totals from source records under different filters.',
      'Count unique users consistently across daily and monthly views.',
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
    checks: [
      'Record assumptions, supporting reasons and unresolved questions.',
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
    checks: [
      'Apply accepted changes once and retain their history.',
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
    checks: [
      'Limit the assessment to defensive behavior, including expiry rules.',
      'Vary the order and timing of events and check the resulting state.',
      'Keep valid operations working after the defensive changes.',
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
    checks: [
      'Build and run each of three successive releases.',
      'Open earlier work in later releases and check that edits survive.',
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
    checks: [
      'Verify how amounts are split and reconcile totals exactly.',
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
    checks: [
      'Check that a proposed schedule satisfies timing and physical constraints together.',
      'Detect conflicts where several operations compete for the same resource.',
      'Check the best feasible schedule and flag impossible requests.',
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
    checks: [
      'Merge related records without introducing circular dependencies.',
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
    checks: [
      'Bind each approval to the correct workspace, record and revision.',
      'Reject stale approvals after an edit or a change of workspace.',
      'Reconcile the balances shown before and after each approved operation.',
    ],
    results: [
      {
        profile: 'codex', status: 'final', score: 415, seconds: 892, usd: 0.0688617,
        reason: 'Existing and new tests passed. An approval could carry into a different workspace, and displayed figures could disagree.',
      },
    ],
  },
]
