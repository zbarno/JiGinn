// Only public measurements reach this module. A reviewed change replaces
// one score, including its review and any captures of the previous product.
const sources = {
  historical_staging: 'Historical staging',
  submitted: 'Submitted product',
  isolated: 'Isolated work',
  applied: 'Applied product',
  none: 'No product',
}

export function profileKey({ harness, model, effort }) {
  if (model === 'gpt-6-luna' && effort === 'medium') return harness.toLowerCase()
  return [harness, model, effort].join('_')
}

// The full public row in the importer's canonical field order is the lookup
// key. A new measurement automatically falls back to its own numeric review.
const findings = new Map([
  ['[1,"Codex","gpt-6-luna","max","matched","final",361,1730,0.10872607,"submitted",true,null,null,361,500,2,21]', {
    screens: {
      base: 'codex/opsboard-luna-max',
      desktop: 'An incident queue beside a checkout API incident and a dependency warning.',
      mobile: 'Filters, incident queue, details and timeline stacked above a dependency warning.',
    },
    worked: 'The build and submitted tests passed. Risk scoring and sorting worked, and the board showed conflicts.',
    missed: 'Partial failures and reloads could lose data. Retrying one change could affect another. Keyboard focus was hard to follow.',
    points: [
      ['Incident data and risk', 85, 105],
      ['Saving and recovery', 106, 155],
      ['Filtering, history and files', 79, 100],
      ['Interface and accessibility', 31, 50],
      ['Automated tests', 32, 45],
      ['Setup and code quality', 28, 45],
    ],
    note: 'The independent review found this version suitable for a demo. Data recovery problems ruled out production use.',
  }],
  ['[1,"Codex","gpt-6-sol","medium","matched","final",378,974,1.3690388,"submitted",true,null,null,378,500,1,21]', {
    screens: {
      base: 'codex/opsboard-sol-medium',
      desktop: 'Filters and six incidents beside an API gateway error editor and timeline.',
      mobile: 'An import error and a dependency warning above the incident queue and edit form.',
    },
    worked: 'The build and tests passed. Risk scoring and keyboard navigation in the list worked. The latest title survived out-of-order replies.',
    missed: 'A retry could break dependency rules and lose saved work. Undoing bulk edits, tracking unresolved conflicts and managing focus in dialogs were unreliable.',
    points: [
      ['Incident data and risk', 87, 105],
      ['Saving and recovery', 119, 155],
      ['Filtering, history and files', 75, 100],
      ['Interface and accessibility', 36, 50],
      ['Automated tests', 32, 45],
      ['Setup and code quality', 29, 45],
    ],
    note: 'The independent review found that recovery, edit history and conflict handling needed fixes before unattended use.',
  }],
  ['[2,"JiGinn","gpt-6-luna","medium","matched","final",279,801,0.04374006,"isolated",true,false,false,279,390,1,20]', {
    screens: {
      base: 'jiginn/formhydra-luna-medium',
      desktop: 'Employee onboarding with the schema, form, problems and output in four columns.',
      mobile: 'An urgent request with keyboard focus on the missing escalation contact.',
    },
    worked: 'All three sample forms rendered. Keyboard navigation, basic conditions, reordering and edit history worked.',
    missed: 'Some nested edits disappeared. Cleared answers returned, hidden values affected validation and a malformed import could blank the page.',
    points: [
      ['Form structure and rendering', 68, 95],
      ['Visibility and validation', 66, 115],
      ['Repeating rows, edits and files', 79, 135],
      ['Interface and accessibility', 32, 50],
      ['Automated tests', 10, 50],
      ['Setup, code and documentation', 24, 55],
    ],
    note: 'JiGinn returned the files privately and left the project unchanged. Data loss ruled out production use. The raw score was below the cap.',
  }],
  ['[2,"Codex","gpt-6-luna","max","matched","final",390,1298,0.07355569,"submitted",true,null,null,395,390,3,20]', {
    screens: {
      base: 'codex/formhydra-luna-max',
      desktop: 'An onboarding form with an end date before the start date and a JSON preview.',
      mobile: 'A critical request with the required constraints and escalation contact highlighted.',
    },
    worked: 'Unit, component and browser tests passed. Conditions updated live. Nested answers survived reordering and undo.',
    missed: 'Malformed input could erase unsaved work. Hidden answers that should have cleared still appeared in exports and caused validation errors.',
    points: [
      ['Form structure and rendering', 86, 95],
      ['Visibility and validation', 80, 115],
      ['Repeating rows, edits and files', 111, 135],
      ['Interface and accessibility', 37, 50],
      ['Automated tests', 40, 50],
      ['Setup, code and documentation', 41, 55],
    ],
    note: 'The export and validation errors triggered the cap. The independent review found these issues blocked production use.',
  }],
  ['[2,"Codex","gpt-6-sol","medium","matched","final",385,560,0.7247588,"submitted",true,null,null,385,390,4,20]', {
    screens: {
      base: 'codex/formhydra-sol-medium',
      desktop: 'An onboarding schema, its form and four missing field warnings.',
      mobile: 'An equipment request with multiple accessories and a validation error for a fractional cable quantity.',
    },
    worked: 'Nested forms and conditions worked. Selections kept their order, and users could navigate by keyboard, undo edits and redo them.',
    missed: 'Reordering could erase answers. Hidden answers still blocked validation, and a malformed import could remove the form.',
    points: [
      ['Form structure and rendering', 83, 95],
      ['Visibility and validation', 76, 115],
      ['Repeating rows, edits and files', 105, 135],
      ['Interface and accessibility', 40, 50],
      ['Automated tests', 42, 50],
      ['Setup, code and documentation', 39, 55],
    ],
    note: 'Hidden fields triggered a cap above the raw score, so the grade stayed the same. Data loss ruled out production use.',
  }],
  ['[3,"JiGinn","gpt-6-luna","medium","matched","final",386,793,0.05332922,"isolated",true,false,false,386,500,4,20]', {
    screens: {
      base: 'jiginn/routemaze-luna-medium',
      desktop: 'Travel options beside a green path from North Gate through the Library and Café to Assembly Hall.',
      mobile: 'Travel options and a route summary above a graph clipped at the right edge.',
    },
    worked: 'The planner found ordinary routes, exported results and responded to changes in access permissions.',
    missed: 'A malformed import could blank the screen. Reloading could lose the active map. Changing the input order sometimes changed which tied route won.',
    points: [
      ['Graph data and time rules', 72, 85],
      ['Routing and constraints', 196, 210],
      ['Saved settings and files', 20, 40],
      ['Map and interface', 48, 70],
      ['Automated tests', 20, 50],
      ['Setup and code quality', 30, 45],
    ],
    note: 'JiGinn returned the work privately and left the project unchanged. Import and reload failures ruled out production use.',
  }],
  ['[3,"Codex","gpt-6-luna","max","matched","final",445,1331,0.0924225,"submitted",true,null,null,445,500,4,20]', {
    screens: {
      base: 'codex/routemaze-luna-max',
      desktop: 'A green route from North Gate to the Library beside the travel constraints.',
      mobile: 'A campus map and a 13-minute route summary above the travel controls.',
    },
    worked: 'Validation was detailed. Map highlights matched the written directions, and exports were consistent.',
    missed: 'Time calculations could mark later legs as open when they were closed, or vice versa. Imported links sometimes opened a different graph.',
    points: [
      ['Graph data and time rules', 79, 85],
      ['Routing and constraints', 197, 210],
      ['Saved settings and files', 32, 40],
      ['Map and interface', 57, 70],
      ['Automated tests', 42, 50],
      ['Setup and code quality', 38, 45],
    ],
    note: 'The independent review found this version suitable only for supervised local use.',
  }],
  ['[3,"Codex","gpt-6-sol","medium","matched","final",438,474,0.4893316,"submitted",true,null,null,438,500,8,20]', {
    screens: {
      base: 'codex/routemaze-sol-medium',
      desktop: 'A blue route from Gate to Hall via the Quad and Café, with reasons for rejecting other paths.',
      mobile: 'Travel constraints above the campus map and a 15-minute route.',
    },
    worked: 'The planner applied constraints before scoring routes and favored clean alternatives. Map highlights followed the written directions.',
    missed: 'Opening a shared link could change access permissions. Some valid paths fell outside the visible map.',
    points: [
      ['Graph data and time rules', 85, 85],
      ['Routing and constraints', 200, 210],
      ['Saved settings and files', 29, 40],
      ['Map and interface', 51, 70],
      ['Automated tests', 40, 50],
      ['Setup and code quality', 33, 45],
    ],
    note: 'The permissions and map display issues ruled out unattended use.',
  }],
  ['[4,"JiGinn","gpt-6-luna","medium","matched","provisional",346,3272,0.19601749,"isolated",false,false,false,346,500,1,20]', {
    screens: {
      base: 'jiginn/patchdesk-luna-medium',
      desktop: 'The add-comment button highlighted next to a removed line, with discussion threads on the right.',
      mobile: 'A file list, code changes, a new comment form and discussion threads stacked vertically.',
      context: 'These screenshots show work recovered after the run stopped.',
    },
    worked: 'The local build and tests passed. Replies worked, comments without a matching line stayed visible and the preview handled raw HTML safely.',
    missed: 'Renaming files could detach comments from their lines. Some saved sessions failed to reload, and filters did not work together.',
    points: [
      ['Line changes and anchoring', 135, 190],
      ['Discussions and Markdown', 70, 90],
      ['Filtering, ordering and files', 40, 65],
      ['Interface and accessibility', 32, 50],
      ['Automated tests', 34, 50],
      ['Setup, code and documentation', 35, 55],
    ],
    note: 'The run stalled before handoff. The review covered partial work recovered in isolation. One tie case was assessed by inspection, so the score is provisional. Reload failures ruled out production use.',
  }],
  ['[4,"Codex","gpt-6-luna","max","matched","provisional",180,1935,0.11225811,"submitted",true,null,null,403,180,2,20]', {
    screens: {
      base: 'codex/patchdesk-luna-max',
      desktop: 'Changed files, a code diff and a discussion panel with blank comment bodies.',
      mobile: 'A file list beside a partially visible code diff on a narrow screen.',
      context: 'The release build failed. Reviewers ran the interface in isolation without the Markdown preview. Comment bodies appear blank.',
    },
    worked: 'In isolated checks, routine sessions worked and comments stayed attached to the right lines.',
    missed: 'A syntax error in a test stopped the release build. Imports could accept inconsistent session data.',
    points: [
      ['Line changes and anchoring', 173, 190],
      ['Discussions and Markdown', 75, 90],
      ['Filtering, ordering and files', 50, 65],
      ['Interface and accessibility', 36, 50],
      ['Automated tests', 30, 50],
      ['Setup, code and documentation', 39, 55],
    ],
    note: 'The independent review reproduced the build failure, which triggered the cap and blocked production use. A dependency unavailable offline limited browser testing, so the grade is provisional.',
  }],
  ['[4,"Codex","gpt-6-sol","medium","matched","final",415,570,0.646499,"submitted",true,null,null,415,500,3,20]', {
    screens: {
      base: 'codex/patchdesk-sol-medium',
      desktop: 'A highlighted change to a math function above resolved and open discussions.',
      mobile: 'A discussion on a removed line with an option to reattach it.',
    },
    worked: 'Comments tracked moves and renames well. Unattached comments stayed visible, and keyboard navigation worked smoothly.',
    missed: 'Reopening a discussion could prevent the board from reloading. A malformed import could leave the board blank.',
    points: [
      ['Line changes and anchoring', 171, 190],
      ['Discussions and Markdown', 77, 90],
      ['Filtering, ordering and files', 46, 65],
      ['Interface and accessibility', 40, 50],
      ['Automated tests', 42, 50],
      ['Setup, code and documentation', 39, 55],
    ],
    note: 'The reload and import failures ruled out production use.',
  }],
])

function review(row) {
  if (row.source === 'none') return { missed: 'The run ended without an implementation to assess.' }
  const { raw, cap, categories, full_credit: full } = row
  const marks = { raw, cap: cap < 500 ? cap : undefined }
  const verified = findings.get(JSON.stringify(Object.values(row)))
  if (verified) return { ...verified, ...marks }
  const credit = full + ' of ' + categories + (categories === 1 ? ' category' : ' categories') + ' earned full credit.'
  const worked = raw ? 'The independent review awarded ' + raw + ' of 500 points before caps. ' + credit : ''
  const gaps = []
  if (raw < 500) gaps.push('The review withheld ' + (500 - raw) + ' points across ' +
    (categories - full) + (categories - full === 1 ? ' category.' : ' categories.'))
  if (cap < raw) gaps.push('The cap reduced the score from ' + raw + ' to ' + cap + '.')
  const notes = {
    historical_staging: 'The assessment covers a saved version from a run that stopped before delivery.',
    submitted: 'The assessment covers the submitted product.',
    isolated: 'The assessment covers work in isolation. The project stayed unchanged.',
    applied: 'The assessment covers the version applied to the workspace.',
  }
  const note = notes[row.source] + (row.status === 'provisional'
    ? ' This grade is provisional because the assessment has unresolved limitations.' : '')
  return { worked, missed: gaps.join(' '), note, ...marks }
}

function result(row) {
  const { status, score, seconds, usd, autonomous, applied, ready } = row
  const source = row.source === 'isolated' && autonomous ? 'Private return' : sources[row.source]
  return { profile: profileKey(row), status, score, seconds, usd, source,
    autonomous, applied, ready, review: review(row) }
}

export function applyResults(curated, baselineProfiles, updates) {
  const profiles = { ...baselineProfiles }
  const development = curated.map(task => ({ ...task, results: [...task.results] }))
  for (const row of updates) {
    const task = development.find(t => t.number === row.number)
    const next = result(row)
    profiles[next.profile] ??= {
      harness: row.harness,
      model: row.model.replace(/^gpt-/, 'GPT-').replace(/-luna$/, '-Luna').replace(/-sol$/, '-Sol'),
      effort: row.effort[0].toUpperCase() + row.effort.slice(1),
    }
    const index = task.results.findIndex(r => r.profile === next.profile)
    if (index !== -1) task.results[index] = next
    else if (row.harness === 'JiGinn') task.results.unshift(next)
    else task.results.push(next)
  }
  return { development, profiles }
}

export function matchesCurated(task, row) {
  const baseline = task.results.find(r => r.profile === profileKey(row))
  if (!baseline) return false
  const { review, ...next } = result(row)
  return Object.entries(next).every(([key, value]) => baseline[key] === value) &&
    baseline.review.points.reduce((n, [, earned]) => n + earned, 0) === row.raw &&
    (baseline.review.cap ?? 500) === row.cap
}
