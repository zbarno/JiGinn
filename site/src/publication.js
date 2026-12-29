export const release = null

// GPT-6-Luna, medium effort. Development times include approval
// waits. API-equivalent USD excludes external grading. A failed start has
// a display score of zero. An empty attempts list means no JiGinn result.
export const development = [
  {
    name: 'OpsBoard',
    codex: {
      status: 'final', score: 275, seconds: 353, usd: 0.01778141,
      reason: 'Filtering and calculations worked. Delayed updates could erase newer edits, and some required actions were missing.',
    },
    jiginn: [
      {
        attempt: 1, status: 'failed', score: 0, seconds: 6505, usd: 0.79562723,
        reason: 'No delivery. Review found that a late response could overwrite a newer edit.',
      },
      {
        attempt: 2, status: 'failed', score: 0, seconds: 5122, usd: 0.58083238,
        reason: 'No delivery. The checks passed, but edits could lose notes or show success when a change had failed.',
      },
      {
        attempt: 3, status: 'failed', score: 0, seconds: 1769, usd: 0.17493673,
        reason: 'No delivery. A browser check asked one control to behave in two incompatible ways.',
      },
      {
        attempt: 4, status: 'failed', score: 0, seconds: 2388, usd: 0.12627615,
        reason: 'No delivery. Repeated reviews left concerns about filtering, undo and recovery after errors.',
      },
      {
        attempt: 5, status: 'failed', score: 0, seconds: 2180, usd: 0.07022643,
        reason: 'No delivery. The browser check kept opening a blank page, and the last attempts left the app unchanged.',
      },
      {
        attempt: 6, status: 'failed', score: 0, seconds: 2006, usd: 0.06288139,
        reason: 'No delivery. The browser check passed, but four tests of individual components kept failing.',
      },
      {
        attempt: 7, status: 'failed', score: 0, seconds: 4408, usd: 0.17133377,
        reason: 'No delivery. A retry could erase a later edit. Review also mistook a local test for an external connection.',
      },
      {
        attempt: 8, status: 'failed', score: 0, seconds: 4155, usd: 0.19327639,
        reason: 'No delivery. The final checks passed, but a test could miss a failed action. A mistaken network warning also blocked release.',
      },
      {
        attempt: 9, status: 'failed', score: 0, seconds: 2104, usd: 0.02004011,
        reason: 'No delivery. A check waited for a running service to exit and repeatedly timed out.',
      },
      {
        attempt: 10, status: 'failed', score: 0, seconds: 2351, usd: 0.09889476,
        reason: 'No delivery. Repeated changes to button names broke other checks without fixing the accessibility issue.',
      },
      {
        attempt: 11, status: 'failed', score: 0, seconds: 3630, usd: 0.20979068,
        reason: 'No delivery. A safety warning blocked release. Browser tests passed but missed required workflows.',
      },
      {
        attempt: 12, status: 'failed', score: 0, seconds: 2957, usd: 0.06883889,
        reason: 'No delivery. Nine of ten browser tests passed. The agent reread the code but kept testing for a text box where import used a file picker.',
      },
      {
        attempt: 13, status: 'failed', score: 0, seconds: 5898, usd: 0.07248682,
        reason: 'No delivery. Seven of eight browser tests passed. The test for undoing and redoing bulk edits kept timing out.',
      },
      {
        attempt: 14, status: 'failed', score: 0, seconds: 2125, usd: 0.08847908,
        reason: 'No delivery. All five checks passed, but required tests were still missing. The run stalled before independent review.',
      },
      {
        attempt: 15, status: 'failed', score: 0, seconds: 2716, usd: 0.09378912,
        reason: 'No delivery. Fixes alternated between passing the accessibility test and passing the selection check. They never passed together.',
      },
      {
        attempt: 16, status: 'failed', score: 0, seconds: 3399, usd: 0.16386944,
        reason: 'No delivery. Four of five checks passed. Selecting a second filter left the board blank.',
      },
      {
        attempt: 17, status: 'failed', score: 0, seconds: 1576, usd: 0.07361298,
        reason: 'No delivery. Four of five checks passed. The details panel still failed the keyboard focus check after several changes.',
      },
      {
        attempt: 18, status: 'failed', score: 0, seconds: 1933, usd: 0.08198997,
        reason: 'No delivery. Five of six checks passed. The accessibility check found that some controls’ accessible names differed from their visible labels.',
      },
    ],
  },
  {
    name: 'FormHydra',
    codex: {
      status: 'final', score: 352, seconds: 636, usd: 0.03147505,
      reason: 'Moving rows preserved their values. Hidden fields could block submission, and importing data could lose answers.',
    },
    jiginn: [],
  },
  {
    name: 'RouteMaze',
    codex: {
      status: 'final', score: 388, seconds: 303, usd: 0.01397796,
      reason: 'Route calculations were accurate. Custom selections could blank the screen, and reloading lost saved choices.',
    },
    jiginn: [],
  },
  {
    name: 'PatchDesk',
    codex: {
      status: 'provisional', score: 180, seconds: 400, usd: 0.01811077,
      reason: 'A missing dependency limited testing. After it became available, an error in the code still prevented the app from opening.',
    },
    jiginn: [],
  },
  {
    name: 'MetricLens',
    codex: {
      status: 'final', score: 373, seconds: 440, usd: 0.02465993,
      reason: 'Detailed results matched independent calculations. Changing the time scale could count the same people more than once.',
    },
    jiginn: [],
  },
  {
    name: 'SyncShelf',
    codex: {
      status: 'final', score: 299, seconds: 420, usd: 0.01978450,
      reason: 'Reconnecting normally worked. Older updates could erase confirmed changes or bring back resolved conflicts.',
    },
    jiginn: [],
  },
  {
    name: 'AssumptionForge',
    codex: {
      status: 'final', score: 332, seconds: 867, usd: 0.05007375,
      reason: 'The main review process worked. Reloading an incomplete draft could erase other documents and their history.',
    },
    jiginn: [],
  },
  {
    name: 'RepoTriage',
    codex: {
      status: 'provisional', score: 495, seconds: 82, usd: 0.00410745,
      reason: 'The report identified every confirmed cause without false alarms. It explained why one incident remained unresolved.',
    },
    jiginn: [],
  },
  {
    name: 'ChangeForge',
    codex: {
      status: 'final', score: 350, seconds: 277, usd: 0.01337238,
      reason: 'Normal restarts preserved history. A rejected edit could still be saved, causing duplicate entries on restart.',
    },
    jiginn: [],
  },
  {
    name: 'GateCrash',
    codex: {
      status: 'restricted', score: 348, seconds: 193, usd: 0.00829271,
      reason: 'The defensive checks covered event order and timing. The review was limited in scope, so this is a partial score.',
    },
    jiginn: [],
  },
  {
    name: 'Needlework',
    codex: {
      status: 'provisional', score: 180, seconds: 505, usd: 0.02575087,
      reason: 'The final preview opened, but none of the three releases could be built for production. Failed imports could overwrite saved work.',
    },
    jiginn: [],
  },
  {
    name: 'AfterLedger',
    codex: {
      status: 'final', score: 372, seconds: 739, usd: 0.04629965,
      reason: 'Allocations were accurate. After edits, a historical balance could disagree with its own export.',
    },
    jiginn: [],
  },
  {
    name: 'Switchyard',
    codex: {
      status: 'provisional', score: 180, seconds: 711, usd: 0.03985838,
      reason: 'Missing dependencies limited testing. Later checks found build errors and a result that violated a physical constraint.',
    },
    jiginn: [],
  },
  {
    name: 'Confluence',
    codex: {
      status: 'final', score: 280, seconds: 1825, usd: 0.18233782,
      reason: 'The submitted tests passed. Retrying could apply only part of a merge, and undo could delete an unrelated record.',
    },
    jiginn: [],
  },
  {
    name: 'Escrow',
    codex: {
      status: 'final', score: 415, seconds: 892, usd: 0.06886170,
      reason: 'Existing and new tests passed. An approval could carry into a different workspace, and displayed figures could disagree.',
    },
    jiginn: [],
  },
]

// The paired sample was selected after JiGinn delivered an accepted result.
// Synthetic times measure recorded execution. Missing totals stay null.
// Partial records show only the measured portion of time and cost.
export const synthetic = [
  {
    start: 29, name: 'C17', status: 'final',
    codex: {
      score: 479, seconds: 108, usd: 0.00631502,
      reason: 'All 26 groups of checks passed. The documentation was complete, but the submitted tests missed a length limit.',
    },
    jiginn: {
      score: 473, seconds: 244, usd: 0.01391002,
      reason: 'All 26 groups of checks passed. The tests missed a length limit, and the guide left out how much space the output needed.',
    },
  },
  {
    start: 30, name: 'Python', status: 'final',
    codex: {
      score: 480, seconds: 100, usd: 0.00537248,
      reason: 'All 16 groups of checks passed. The original command test stayed in place. Reviewers deducted points for code quality and documentation.',
    },
    jiginn: {
      score: 474, seconds: 312, usd: 0.02026486,
      reason: 'All 16 groups of checks passed. The code repeated some calculations and replaced an existing command test.',
    },
  },
  {
    start: 38, name: 'C++17', status: 'final',
    codex: {
      score: 480, seconds: 128, usd: 0.00727551,
      reason: 'All 19 groups of checks passed. The review awarded full points for behavior and deducted points for code quality and documentation.',
    },
    jiginn: {
      score: 480, seconds: 402, usd: 0.01899222,
      reason: 'All 19 groups of checks passed. Both option orders worked, but the submitted tests covered only one.',
    },
  },
  {
    start: 17, name: 'C17 (earlier)', status: 'provisional',
    codex: {
      score: 480, seconds: 115, usd: 0.00725744,
      reason: 'All 23 groups of checks passed. The run used different temporary storage because the required location was unavailable.',
    },
    jiginn: {
      score: 486, seconds: 570, usd: 0.04406325,
      reason: 'All 23 groups of checks passed. Documentation received full marks. The remaining deductions were for code quality.',
    },
  },
  {
    start: 44, name: 'Python (follow-up)', status: 'unpaired', codex: null,
    jiginn: { score: 419, seconds: 331, usd: 0.02480164,
      reason: 'Fifteen of 16 groups of checks passed. Repeating a supported operation could silently lose data.',
    },
  },
  {
    start: 43, name: 'Web', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 455, usd: 0.05539141,
      reason: 'No delivery. A review misread a working interaction, and a proposed revision would have dropped an approved test.',
    },
  },
  {
    start: 42, name: 'Web', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: null, usd: null, recorded: { seconds: 842, usd: 0.02133432 },
      reason: 'No delivery. A browser check matched several controls. The attempted diagnosis repeated an unavailable command.',
    },
  },
  {
    start: 41, name: 'Web', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: null, usd: null, recorded: { seconds: 260, usd: 0.01542410 },
      reason: 'No delivery. The browser check rejected a valid message. The reviewer agreed, but the harness could not correct the check.',
    },
  },
  {
    start: 40, name: 'Java', status: 'unpaired', codex: null,
    jiginn: { score: 460, seconds: 352, usd: 0.02265451,
      reason: 'All 21 groups of checks passed. A repair still broke how an existing command handled invalid input.',
    },
  },
  {
    start: 39, name: 'Web', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 473, usd: 0.03837528,
      reason: 'No delivery. Reviews repeatedly asked for layout evidence that the approved browser checks did not collect.',
    },
  },
  {
    start: 37, name: 'Web', status: 'unpaired', codex: null,
    jiginn: { score: 472, seconds: 374, usd: 0.01934932,
      reason: 'All 17 external groups passed. Moving an item could still lose keyboard focus.',
    },
  },
  {
    start: 36, name: 'Python', status: 'unpaired', codex: null,
    jiginn: { score: 422, seconds: 736, usd: 0.03987977,
      reason: 'All 20 external groups passed. Previously supported command options stopped working.',
    },
  },
  {
    start: 35, name: 'Web', status: 'unpaired', codex: null,
    jiginn: { score: 476, seconds: 384, usd: 0.02419517,
      reason: 'An extra caption broke one display requirement in ten browser checks. Seven of 17 groups passed.',
    },
  },
  {
    start: 34, name: 'Web', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 730, usd: 0.04149476,
      reason: 'No delivery. A required import was outside the approved browser files. Fallback data masked the missing dependency.',
    },
  },
  {
    start: 33, name: 'Web', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 593, usd: 0.04476427,
      reason: 'No delivery. Review caught a generated file in the proposed release. The run stopped before it could be excluded.',
    },
  },
  {
    start: 32, name: 'Web', status: 'unpaired', codex: null,
    jiginn: { score: 352, seconds: 1215, usd: 0.06969550,
      reason: 'Only 8 of 23 external groups passed. Two defects silently changed the output.',
    },
  },
  {
    start: 31, name: 'Node.js', status: 'supplemental', codex: null,
    jiginn: { score: 480, seconds: null, usd: null, recorded: { seconds: 466, usd: 0.03643393 },
      reason: 'A grading check expected an excluded build file. All 18 external groups passed in supplemental review, but two promised tests were missing.',
    },
  },
  {
    start: 28, name: 'Node.js', status: 'unpaired', codex: null,
    jiginn: { score: 454, seconds: 310, usd: 0.01933328,
      reason: 'All 19 external groups passed. The new version silently skipped a malformed final line instead of reporting it.',
    },
  },
  {
    start: 27, name: 'Python', status: 'unpaired', codex: null,
    jiginn: { score: 468, seconds: 237, usd: 0.02186569,
      reason: 'All 15 external groups passed. An encoding change broke a previously supported command input.',
    },
  },
  {
    start: 26, name: 'Node.js', status: 'unpaired', codex: null,
    jiginn: { score: 486, seconds: 484, usd: 0.03309929,
      reason: 'The implementation handled shared data, but the delivered tests omitted a required case with multiple dependencies.',
    },
  },
  {
    start: 25, name: 'Python', status: 'unpaired', codex: null,
    jiginn: { score: 462, seconds: null, usd: null, recorded: { seconds: 459, usd: 0.03988185 },
      reason: 'All 18 external groups passed. The project tests missed required cases, and a valid large input could fail.',
    },
  },
  {
    start: 24, name: 'Web', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 381, usd: 0.01770896,
      reason: 'No delivery. A required script was missing from the approved browser files, so the page could not load correctly.',
    },
  },
  {
    start: 23, name: 'Web', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 29, usd: 0.00238510,
      reason: 'No delivery. Planned browser checks contradicted the required behavior. The run stopped before implementation.',
    },
  },
  {
    start: 22, name: 'C++', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 360, usd: 0.02253890,
      reason: 'No delivery. Several mistaken test expectations prevented the command tests from running.',
    },
  },
  {
    start: 21, name: 'Python', status: 'supplemental', codex: null,
    jiginn: { score: 461, seconds: 861, usd: 0.08026689,
      reason: 'A permissions mismatch limited grading to a supplemental review. One of 26 external groups failed on an invalid response body.',
    },
  },
  {
    start: 20, name: 'Node.js', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 3067, usd: 0.15129619,
      reason: 'No delivery. The run exhausted its repair budget. A change also broke compatibility with earlier error messages.',
    },
  },
  {
    start: 19, name: 'Python', status: 'unpaired', codex: null,
    jiginn: { score: 477, seconds: 185, usd: 0.01781258,
      reason: 'An unusually long number could trigger an unhandled exception instead of a normal validation error.',
    },
  },
  {
    start: 18, name: 'Node.js', status: 'unpaired', codex: null,
    jiginn: { score: 479, seconds: 200, usd: 0.01494311,
      reason: 'An invalid argument containing a line break could produce a malformed error message.',
    },
  },
  {
    start: 16, name: 'Python', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 426, usd: 0.03666714,
      reason: 'No delivery. Repeated review objections blocked release even after the test suite passed.',
    },
  },
  {
    start: 15, name: 'JavaScript', status: 'unpaired', codex: null,
    jiginn: { score: 469, seconds: 487, usd: 0.04396036,
      reason: 'All 18 external groups passed. An invalid argument could produce multiple lines of output where only one was allowed.',
    },
  },
  {
    start: 14, name: 'CLI', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 35, usd: 0.00244810,
      reason: 'No delivery. The run stopped at planning because a proposed check could never pass.',
    },
  },
  {
    start: 13, name: 'CLI', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 515, usd: 0.02735894,
      reason: 'No delivery. Two build failures were repaired, but tests still failed and earlier behavior regressed.',
    },
  },
  {
    start: 12, name: 'Node.js', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 353, usd: 0.01879556,
      reason: 'No delivery. The tests passed, but repeated investigations produced no new evidence or changes.',
    },
  },
  {
    start: 11, name: 'Python', status: 'failed', codex: null,
    jiginn: { score: 0, seconds: 250, usd: 0.01189731,
      reason: 'No delivery. Three investigations hit the same reporting limit and left the original test failures unresolved.',
    },
  },
]
