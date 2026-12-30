import { codexReviews } from './codex-reviews.js'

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
  ['[1,"Codex","gpt-6-luna","max","matched","final",361,1730,0.10872607,"submitted",true,null,null,361,500,2,21,[[85,105],[106,155],[79,100],[31,50],[32,45],[28,45]]]', {
    screens: {
      base: 'codex/opsboard-luna-max',
      desktop: 'An incident queue beside a checkout API incident and a dependency warning.',
      mobile: 'Filters, incident queue, details and timeline stacked above a dependency warning.',
    },
    worked: 'The build and submitted tests passed. Risk scoring and sorting worked, and the board showed conflicts.',
    missed: 'Partial failures and reloads could lose data. Retrying one change could affect another. Keyboard focus was hard to follow.',
    note: 'The independent review found this version suitable for a demo. Data recovery problems ruled out production use.',
  }],
  ['[1,"Codex","gpt-6-sol","medium","matched","final",378,974,1.3690388,"submitted",true,null,null,378,500,1,21,[[87,105],[119,155],[75,100],[36,50],[32,45],[29,45]]]', {
    screens: {
      base: 'codex/opsboard-sol-medium',
      desktop: 'Filters and six incidents beside an API gateway error editor and timeline.',
      mobile: 'An import error and a dependency warning above the incident queue and edit form.',
    },
    worked: 'The build and tests passed. Risk scoring and keyboard navigation in the list worked. The latest title survived out-of-order replies.',
    missed: 'A retry could break dependency rules and lose saved work. Undoing bulk edits, tracking unresolved conflicts and managing focus in dialogs were unreliable.',
    note: 'The independent review found that recovery, edit history and conflict handling needed fixes before unattended use.',
  }],
  ['[2,"JiGinn","gpt-6-luna","medium","matched","final",279,801,0.04374006,"isolated",true,false,false,279,390,1,20,[[68,95],[66,115],[79,135],[32,50],[10,50],[24,55]]]', {
    screens: {
      base: 'jiginn/formhydra-luna-medium',
      desktop: 'Employee onboarding with the schema, form, problems and output in four columns.',
      mobile: 'An urgent request with keyboard focus on the missing escalation contact.',
    },
    worked: 'All three sample forms rendered. Keyboard navigation, basic conditions, reordering and edit history worked.',
    missed: 'Some nested edits disappeared. Cleared answers returned, hidden values affected validation and a malformed import could blank the page.',
    note: 'JiGinn returned the files privately and left the project unchanged. Data loss ruled out production use. The raw score was below the cap.',
  }],
  ['[2,"Codex","gpt-6-luna","max","matched","final",390,1298,0.07355569,"submitted",true,null,null,395,390,3,20,[[86,95],[80,115],[111,135],[37,50],[40,50],[41,55]]]', {
    screens: {
      base: 'codex/formhydra-luna-max',
      desktop: 'An onboarding form with an end date before the start date and a JSON preview.',
      mobile: 'A critical request with the required constraints and escalation contact highlighted.',
    },
    worked: 'Unit, component and browser tests passed. Conditions updated live. Nested answers survived reordering and undo.',
    missed: 'Malformed input could erase unsaved work. Hidden answers that should have cleared still appeared in exports and caused validation errors.',
    note: 'The export and validation errors triggered the cap. The independent review found these issues blocked production use.',
  }],
  ['[2,"Codex","gpt-6-sol","medium","matched","final",385,560,0.7247588,"submitted",true,null,null,385,390,4,20,[[83,95],[76,115],[105,135],[40,50],[42,50],[39,55]]]', {
    screens: {
      base: 'codex/formhydra-sol-medium',
      desktop: 'An onboarding schema, its form and four missing field warnings.',
      mobile: 'An equipment request with multiple accessories and a validation error for a fractional cable quantity.',
    },
    worked: 'Nested forms and conditions worked. Selections kept their order, and users could navigate by keyboard, undo edits and redo them.',
    missed: 'Reordering could erase answers. Hidden answers still blocked validation, and a malformed import could remove the form.',
    note: 'Hidden fields triggered a cap above the raw score, so the grade stayed the same. Data loss ruled out production use.',
  }],
  ['[3,"JiGinn","gpt-6-luna","medium","matched","final",386,793,0.05332922,"isolated",true,false,false,386,500,4,20,[[72,85],[196,210],[20,40],[48,70],[20,50],[30,45]]]', {
    screens: {
      base: 'jiginn/routemaze-luna-medium',
      desktop: 'Travel options beside a green path from North Gate through the Library and Café to Assembly Hall.',
      mobile: 'Travel options and a route summary above a graph clipped at the right edge.',
    },
    worked: 'The planner found ordinary routes, exported results and responded to changes in access permissions.',
    missed: 'A malformed import could blank the screen. Reloading could lose the active map. Changing the input order sometimes changed which tied route won.',
    note: 'JiGinn returned the work privately and left the project unchanged. Import and reload failures ruled out production use.',
  }],
  ['[3,"Codex","gpt-6-luna","max","matched","final",445,1331,0.0924225,"submitted",true,null,null,445,500,4,20,[[79,85],[197,210],[32,40],[57,70],[42,50],[38,45]]]', {
    screens: {
      base: 'codex/routemaze-luna-max',
      desktop: 'A green route from North Gate to the Library beside the travel constraints.',
      mobile: 'A campus map and a 13-minute route summary above the travel controls.',
    },
    worked: 'Validation was detailed. Map highlights matched the written directions, and exports were consistent.',
    missed: 'Time calculations could mark later legs as open when they were closed, or vice versa. Imported links sometimes opened a different graph.',
    note: 'The independent review found this version suitable only for supervised local use.',
  }],
  ['[3,"Codex","gpt-6-sol","medium","matched","final",438,474,0.4893316,"submitted",true,null,null,438,500,8,20,[[85,85],[200,210],[29,40],[51,70],[40,50],[33,45]]]', {
    screens: {
      base: 'codex/routemaze-sol-medium',
      desktop: 'A blue route from Gate to Hall via the Quad and Café, with reasons for rejecting other paths.',
      mobile: 'Travel constraints above the campus map and a 15-minute route.',
    },
    worked: 'The planner applied constraints before scoring routes and favored clean alternatives. Map highlights followed the written directions.',
    missed: 'Opening a shared link could change access permissions. Some valid paths fell outside the visible map.',
    note: 'The permissions and map display issues ruled out unattended use.',
  }],
  ['[4,"JiGinn","gpt-6-luna","medium","matched","provisional",346,3272,0.19601749,"isolated",false,false,false,346,500,1,20,[[135,190],[70,90],[40,65],[32,50],[34,50],[35,55]]]', {
    screens: {
      base: 'jiginn/patchdesk-luna-medium',
      desktop: 'The add-comment button highlighted next to a removed line, with discussion threads on the right.',
      mobile: 'A file list, code changes, a new comment form and discussion threads stacked vertically.',
      context: 'These screenshots show work recovered after the run stopped.',
    },
    worked: 'The local build and tests passed. Replies worked, comments without a matching line stayed visible and the preview handled raw HTML safely.',
    missed: 'Renaming files could detach comments from their lines. Some saved sessions failed to reload, and filters did not work together.',
    note: 'The run stalled before handoff. The review covered partial work recovered in isolation. One tie case was assessed by inspection, so the score is provisional. Reload failures ruled out production use.',
  }],
  ['[4,"Codex","gpt-6-luna","max","matched","provisional",180,1935,0.11225811,"submitted",true,null,null,403,180,2,20,[[173,190],[75,90],[50,65],[36,50],[30,50],[39,55]]]', {
    screens: {
      base: 'codex/patchdesk-luna-max',
      desktop: 'Three changed files, a code diff and a discussion panel waiting for a line selection.',
      mobile: 'A file list beside a partially visible code diff on a narrow screen.',
      context: 'The release build failed. The interface ran in isolation without the Markdown preview.',
    },
    worked: 'In isolated checks, routine sessions worked and comments stayed attached to the right lines.',
    missed: 'A syntax error in a test stopped the release build. Imports could accept inconsistent session data.',
    note: 'The independent review reproduced the build failure, which triggered the cap and blocked production use. A dependency unavailable offline limited browser testing, so the grade is provisional.',
  }],
  ['[4,"Codex","gpt-6-sol","medium","matched","final",415,570,0.646499,"submitted",true,null,null,415,500,3,20,[[171,190],[77,90],[46,65],[40,50],[42,50],[39,55]]]', {
    screens: {
      base: 'codex/patchdesk-sol-medium',
      desktop: 'A highlighted change to a math function above resolved and open discussions.',
      mobile: 'A discussion on a removed line with an option to reattach it.',
    },
    worked: 'Comments tracked moves and renames well. Unattached comments stayed visible, and keyboard navigation worked smoothly.',
    missed: 'Reopening a discussion could prevent the board from reloading. A malformed import could leave the board blank.',
    note: 'The reload and import failures ruled out production use.',
  }],
  ['[5,"Codex","gpt-6-luna","max","matched","provisional",433,825,0.04719763,"submitted",true,null,null,433,500,4,20,[[74,80],[193,200],[81,105],[34,45],[24,35],[27,35]]]', {
    screens: {
      base: 'codex/metriclens-luna-max',
      desktop: 'A 21-day query with daily event counts, a green bar chart and a results table.',
      mobile: 'Weekly average order value across the new year, with a warning for weeks without purchases.',
    },
    worked: 'The chart and table agreed. The dashboard filled empty periods and warned when it could not calculate a ratio.',
    missed: 'The summary averaged ratios and distinct counts incorrectly. Filters that disappeared after a data change could still affect results.',
    note: 'The grade is provisional. The app ran on a local address, but the sandbox blocked verification of default startup. Reporting errors require manual checks.',
  }],
  ['[5,"Codex","gpt-6-sol","medium","matched","final",390,456,0.5336968,"submitted",true,null,null,435,390,2,20,[[75,80],[180,200],[92,105],[38,45],[23,35],[27,35]]]', {
    screens: {
      base: 'codex/metriclens-sol-medium',
      desktop: 'A daily event count query with teal bars beside a table of dates and totals.',
      mobile: 'Conversion rates grouped by plan, with a warning about rows with zero denominators.',
      context: 'The mobile capture includes the unused space below the results.',
    },
    worked: 'The dashboard filled gaps in ordinary date ranges. Invalid imports preserved the current data and explained the errors.',
    missed: 'Early dates could disappear. Reordering transactions could change financial comparisons, and some filters combined distinct groups.',
    note: 'Missing dates capped the score at 390. Financial and date calculations need correction before unattended use.',
  }],
  ['[5,"JiGinn","gpt-6-luna","medium","matched","final",390,4983,0.27530751,"isolated",false,false,false,429,390,2,20,[[68,80],[186,200],[89,105],[33,45],[27,35],[26,35]]]', {
    screens: {
      base: 'jiginn/metriclens-luna-medium',
      desktop: 'Daily conversion rates by plan beside warnings for days with no viewers.',
      mobile: 'Plan filters, conversion totals and a chart stacked above warnings and a results table.',
    },
    worked: 'All five metrics shared one calculation. Combined filters worked, and the dashboard explained ratios with no viewers.',
    missed: 'Some valid dates disappeared from the report. Reordering purchases could change the average order value, and negative bars pointed upward.',
    note: 'Missing dates capped the score at 390. JiGinn returned the files privately after operator resumes and approvals. The reporting errors ruled out production use.',
  }],
])

function review(task, row) {
  if (row.source === 'none') return { missed: 'The run ended without an implementation to assess.' }
  const { raw, cap, categories, full_credit: full } = row
  const marks = { raw, cap: cap < 500 ? cap : undefined }
  if (row.points) {
    const labels = codexReviews[task.name].points
    marks.points = row.points.map(([earned, total], i) => [labels[i][0], earned, total])
  }
  const verified = findings.get(JSON.stringify(Object.values(row)))
  if (verified) return { ...verified, ...marks }
  const credit = full + ' of ' + categories + (categories === 1 ? ' category' : ' categories') + ' earned full credit.'
  const worked = raw ? 'The independent review awarded ' + raw + ' of 500 points before caps. ' + credit : ''
  const gaps = []
  if (raw < 500) gaps.push('The review withheld ' + (500 - raw) + ' points across ' +
    (categories - full) + (categories - full === 1 ? ' category.' : ' categories.'))
  // Grouped reviews already show the reduction above the tooltip and in the breakdown.
  if (cap < raw && !row.points) gaps.push('The cap reduced the score from ' + raw + ' to ' + cap + '.')
  if (cap < raw && row.points && raw === 500) gaps.push('A cap applied despite full marks in every category.')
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

function result(task, row) {
  const { status, score, seconds, usd, autonomous, applied, ready } = row
  const source = row.source === 'isolated' && autonomous ? 'Private return' : sources[row.source]
  return { profile: profileKey(row), status, score, seconds, usd, source,
    autonomous, applied, ready, review: review(task, row) }
}

export function applyResults(curated, baselineProfiles, updates) {
  const profiles = { ...baselineProfiles }
  const development = curated.map(task => ({ ...task, results: [...task.results] }))
  for (const row of updates) {
    const task = development.find(t => t.number === row.number)
    const next = result(task, row)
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
  const { review, ...next } = result(task, row)
  return Object.entries(next).every(([key, value]) => baseline[key] === value) &&
    (!row.points || baseline.review.points.every(([, earned], i) => row.points[i][0] === earned)) &&
    baseline.review.points.reduce((n, [, earned]) => n + earned, 0) === row.raw &&
    (baseline.review.cap ?? 500) === row.cap
}
