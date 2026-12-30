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
  ['[15,"JiGinn","gpt-6-luna","medium","matched","provisional",180,593,0.03123961,"isolated",true,false,false,345,180,4,13,[[165,165],[120,165],[25,50],[15,30],[10,60],[10,30]],{"input":222038,"output":30427,"cached":68641,"reasoning":2308,"delegates":{"requests":1,"input":15003,"output":9,"cached":0,"reasoning":0,"usd":0.0015048}}]', {
    screens: {
      base: 'jiginn/afterledger-luna-medium',
      sha256: { desktop: '9fd766d01319361b15fb30f9404e5ada7060c15cee3c758f7438799efb1b2080', mobile: '92624089bda473ab4bc942ba99ff9206f50aa972e4f0af5d7c146ffcf5a2ff7c' },
      desktop: 'Two versions of a royalty split and the amount each recipient gained or lost.',
      mobile: 'The two balance reports and their differences stacked beneath the event editor.',
      context: 'The reviewer opened the unchanged source in a development server with available dependencies. The production build failed.',
    },
    worked: 'Royalty splits, refunds and rounding matched the independent checks. A keyboard user could compare two versions of the ledger.',
    missed: 'A failed save could mix new events with old statements. The comparison showed balance changes without identifying the sales and payments behind them.',
    note: 'Type errors capped 345 points at 180. The grade is provisional because the reviewer could not confirm a clean offline installation.',
  }],
  ['[15,"Codex","gpt-6-luna","max","matched","final",458,1539,0.10081751,"submitted",true,null,null,458,500,8,13,[[165,165],[153,165],[30,50],[25,30],[55,60],[30,30]],{"input":5131401,"output":76831,"cached":5008201,"reasoning":31111}]', {
    screens: {
      base: 'codex/afterledger-luna-max',
      sha256: { desktop: '50700087aca742787842e00b7566944bd362310788a286e5148e203d66368f2a', mobile: '1a3ed558f2e0438c440baae404548390dda5758b763ed9c98cc1cac0bc0caf73' },
      desktop: 'A royalty correction changes two recipients’ shares. Both reports show source records, refunds and rounding.',
      mobile: 'Earlier and later balances stack above the correction and statement controls.',
    },
    worked: 'The app built cleanly, calculated allocations exactly and preserved closed statements when rejecting corrupt imports.',
    missed: 'Editing one comparison could erase other saved views. A link to a problem could take the user to the wrong revision.',
    note: 'The reviewer found that some selector edits required a reset and that the browser tests left gaps in file recovery.',
  }],
  ['[15,"Codex","gpt-6-sol","medium","matched","final",464,587,0.6481208,"submitted",true,null,null,464,500,9,13,[[159,165],[165,165],[35,50],[20,30],[60,60],[25,30]],{"input":1368560,"output":24568,"cached":1297044,"reasoning":5810}]', {
    screens: {
      base: 'codex/afterledger-sol-medium',
      sha256: { desktop: 'cf204e7d62a93a8ef933bd75e985dc732ab011dff65fef5cc0a15e2bef228b84', mobile: 'c58968b16fa2df51db7e1eedb1e8a46b62f26bf1a7627a60144b1f2b4a8f8ac2' },
      desktop: 'The settlement view traces each change in royalties to a sale or payment.',
      mobile: 'The event history, comparison controls, two reports and source traces in a phone layout.',
    },
    worked: 'The app explained rounding, kept closed statements intact and traced corrections back to individual records.',
    missed: 'An invalid event could replace saved work. After a read error, viewing sample data could also overwrite valid history.',
    note: 'The build and three browser journeys passed. The reviewer found risks to saved data and delays in large comparisons.',
  }],
  ['[10,"Codex","gpt-6-luna","max","matched","provisional",350,696,0.03753156,"submitted",true,null,null,427,350,3,14,[[110,125],[147,170],[60,65],[43,60],[46,55],[21,25]],{"input":1348076,"output":36470,"cached":1283456,"reasoning":18526}]', {
    worked: 'Migration preserved incident history. Overdue steps ran in order, and reopening an incident began a new escalation period.',
    missed: 'A rejected edit could survive a later save. After a restart, the service could send the same escalation twice.',
    note: 'Duplicate alerts capped 427 points at 350. The score is provisional because the starting project lacked several operations needed to check for regressions.',
    screenNote: 'The reviewer exercised view models and service methods. No screenshots were recorded.',
  }],
  ['[10,"Codex","gpt-6-sol","max","matched","final",350,955,1.009047,"submitted",true,null,null,450,350,4,14,[[120,125],[155,170],[61,65],[45,60],[48,55],[21,25]],{"input":1998107,"output":49136,"cached":1932515,"reasoning":23133}]', {
    screens: {
      base: 'codex/changeforge-sol-max',
      sha256: { desktop: '293bf8ec6329cf58c0a64e5df704d268dea3dade79649b48426c318d5db7e200', mobile: '8bbbdbf76a00d9592bbff379cd740ee80ff57e5b1282cc21b7f37607be5fe517' },
      desktop: 'An acknowledged network incident with three escalation entries and an activity history.',
      mobile: 'The incident details, escalation entries and activity history in a narrow view.',
    },
    worked: 'The interface showed escalation history and acknowledgements. Overdue steps ran in a predictable order across rules.',
    missed: 'Creating the same incident again erased its history and let the same escalation fire twice. One out-of-range delay could also block other alerts.',
    note: 'Duplicate alerts capped 450 points at 350. The independent review advised against deployment.',
  }],
  ['[10,"Codex","gpt-6-sol","medium","matched","final",350,351,0.338533,"submitted",true,null,null,446,350,3,14,[[121,125],[157,170],[55,65],[50,60],[42,55],[21,25]],{"input":513151,"output":17696,"cached":480405,"reasoning":5269}]', {
    worked: 'Migration preserved earlier activity, and a fresh restart recognized events that had already fired.',
    missed: 'Two open instances could each send the same alert. Changing a displayed event could also change its saved history.',
    note: 'The blind review awarded 446 points. An independent replay reproduced duplicate alerts and applied the 350 cap. Reviewers recommended holding deployment.',
    screenNote: 'The reviewer checked the service and screen logic. No screenshots were recorded.',
  }],
  ['[10,"JiGinn","gpt-6-sol","max","matched","final",350,3400,2.4038628,"applied",true,true,true,446,350,4,14,[[117,125],[161,170],[53,65],[48,60],[47,55],[20,25]],{"input":434228,"output":177917,"cached":135424,"reasoning":146925,"delegates":{"requests":0,"input":0,"output":0,"cached":0,"reasoning":0,"usd":0}}]', {
    worked: 'All 20 submitted tests passed. A clean restart preserved history, and acknowledging an incident stopped further steps in the same session.',
    missed: 'Two instances opened on the same data could each send the same escalation. A routine save could also erase the rules for sending future alerts.',
    note: 'The blind review awarded 446 points. An independent replay reproduced duplicate alerts and applied the 350 cap. The internal check missed critical defects, ruling out production use. An operator confirmed one permission during delivery.',
    screenNote: 'The reviewer tested the service and screen models. No screenshots were recorded.',
  }],
  ['[8,"Codex","gpt-6-luna","max","matched","final",498,213,0.01002717,"submitted",true,null,null,498,500,10,12,[[60,60],[180,180],[80,80],[109,110],[69,70]],{"input":209746,"output":10834,"cached":181827,"reasoning":5009}]', {
    worked: 'The report separated independent defects from related symptoms and identified where the evidence fell short.',
    missed: 'One test checked the number of results, but the report credited it with checking which item remained. One proposed validation step left the starting condition and success criterion unclear.',
  }],
  ['[8,"Codex","gpt-6-sol","max","matched","final",498,256,0.2301854,"submitted",true,null,null,498,500,10,12,[[60,60],[180,180],[80,80],[110,110],[68,70]],{"input":216330,"output":13295,"cached":186347,"reasoning":6925}]', {
    worked: 'Reproductions separated the stored data from the filtered view and traced two defects to independent causes.',
    missed: 'One sentence left it unclear which record the filter hid. Another presented a possible consequence of a retry as something the tests had demonstrated.',
  }],
  ['[8,"Codex","gpt-6-sol","medium","matched","provisional",498,106,0.0917556,"submitted",true,null,null,498,500,11,12,[[60,60],[180,180],[80,80],[108,110],[70,70]],{"input":106304,"output":5081,"cached":95368,"reasoning":794}]', {
    worked: 'The diagnosis distinguished stored data from what reached the dashboard and reproduced the local behavior.',
    missed: 'The report credited a test with proving which record remained visible. The test checked only the count.',
    note: 'The score is provisional. Available logs and traces could not confirm the sequence of events in the original incident.',
  }],
  ['[8,"JiGinn","gpt-6-sol","max","matched","provisional",498,1254,0.958956,"applied",true,true,true,498,500,11,12,[[60,60],[180,180],[80,80],[110,110],[68,70]],{"input":199081,"output":66217,"cached":56320,"reasoning":54509,"delegates":{"requests":0,"input":0,"output":0,"cached":0,"reasoning":0,"usd":0}}]', {
    worked: 'The written diagnosis isolated two independent defects through controlled comparisons and separated expected behavior from an incident the records could not explain.',
    missed: 'The report gave the parser’s location without its name and omitted the command for rerunning the new diagnostics.',
    note: 'The grade is provisional. Missing incident records limited verification of one reported cause. The Python files compiled, but the reviewer left the build check unconfirmed because the project had no separate build step.',
  }],
  ['[1,"Codex","gpt-6-luna","max","matched","final",361,1730,0.10872607,"submitted",true,null,null,361,500,2,21,[[85,105],[106,155],[79,100],[31,50],[32,45],[28,45]],{"input":5294921,"output":86488,"cached":5155667,"reasoning":36803}]', {
    screens: {
      base: 'codex/opsboard-luna-max',
      sha256: { desktop: 'faef2cee0336e3a672a31dd7555aa8d642e6fcc97ac70822147bfafa98246fc9', mobile: '57b690d964f4960333907af20a8a4b0c50fbef4b488a55f8a2c890508f6d93d4' },
      desktop: 'An incident queue beside a checkout API incident and a dependency warning.',
      mobile: 'Filters, incident queue, details and timeline stacked above a dependency warning.',
    },
    worked: 'The build and submitted tests passed. Risk scoring and sorting worked, and the board showed conflicts.',
    missed: 'Partial failures and reloads could lose data. Retrying one change could affect another. Keyboard focus was hard to follow.',
    note: 'The independent review found this version suitable for a demo. Data recovery problems ruled out production use.',
  }],
  ['[1,"Codex","gpt-6-sol","medium","matched","final",378,974,1.3690388,"submitted",true,null,null,378,500,1,21,[[87,105],[119,155],[75,100],[36,50],[32,45],[29,45]],{"input":3840204,"output":44429,"cached":3753144,"reasoning":9594}]', {
    screens: {
      base: 'codex/opsboard-sol-medium',
      sha256: { desktop: 'd769c7da4032f07f6132e70ed89f461622d846a7b31ee1767b669c36394ec500', mobile: '52dc512911a7d212ccf8996445494555e02424c4961e23115fed510a6cc0b553' },
      desktop: 'Filters and six incidents beside an API gateway error editor and timeline.',
      mobile: 'An import error and a dependency warning above the incident queue and edit form.',
    },
    worked: 'The build and tests passed. Risk scoring and keyboard navigation in the list worked. The latest title survived out-of-order replies.',
    missed: 'A retry could break dependency rules and lose saved work. Undoing bulk edits, tracking unresolved conflicts and managing focus in dialogs were unreliable.',
    note: 'The independent review found that recovery, edit history and conflict handling needed fixes before unattended use.',
  }],
  ['[2,"JiGinn","gpt-6-luna","medium","matched","final",279,801,0.04374006,"isolated",true,false,false,279,390,1,20,[[68,95],[66,115],[79,135],[32,50],[10,50],[24,55]],{"input":575073,"output":35994,"cached":352936,"reasoning":3424,"delegates":{"requests":3,"input":40206,"output":9956,"cached":29952,"reasoning":371,"usd":0.00630292}}]', {
    screens: {
      base: 'jiginn/formhydra-luna-medium',
      sha256: { desktop: '7de13bf78066fd5ce7c6cad71d8c5bc28aca351532ad2a3aa633e8525d3300aa', mobile: 'd61a15e4f74cf270dd3106eb6b96dc98aa18dec42a7c08c59ab56fda7ecee7e6' },
      desktop: 'Employee onboarding with the schema, form, problems and output in four columns.',
      mobile: 'An urgent request with keyboard focus on the missing escalation contact.',
    },
    worked: 'All three sample forms rendered. Keyboard navigation, basic conditions, reordering and edit history worked.',
    missed: 'Some nested edits disappeared. Cleared answers returned, hidden values affected validation and a malformed import could blank the page.',
    note: 'JiGinn returned the files privately and left the project unchanged. Data loss ruled out production use. The raw score was below the cap.',
  }],
  ['[2,"Codex","gpt-6-luna","max","matched","final",390,1298,0.07355569,"submitted",true,null,null,395,390,3,20,[[86,95],[80,115],[111,135],[37,50],[40,50],[41,55]],{"input":2985893,"output":67357,"cached":2874579,"reasoning":28055}]', {
    screens: {
      base: 'codex/formhydra-luna-max',
      sha256: { desktop: 'e90c85d2fb7c6eed8df77752c18e0c48de2ad67e759327486559f6fa470a27b3', mobile: '8a055722b2117f8fdabaa22685650dd54c00d90311a7c0cbf00f3bb9de681de6' },
      desktop: 'An onboarding form with an end date before the start date and a JSON preview.',
      mobile: 'A critical request with the required constraints and escalation contact highlighted.',
    },
    worked: 'Unit, component and browser tests passed. Conditions updated live. Nested answers survived reordering and undo.',
    missed: 'Malformed input could erase unsaved work. Hidden answers that should have cleared still appeared in exports and caused validation errors.',
    note: 'The export and validation errors triggered the cap. The independent review found these issues blocked production use.',
  }],
  ['[2,"Codex","gpt-6-sol","medium","matched","final",385,560,0.7247588,"submitted",true,null,null,385,390,4,20,[[83,95],[76,115],[105,135],[40,50],[42,50],[39,55]],{"input":1611313,"output":25110,"cached":1527204,"reasoning":4958}]', {
    screens: {
      base: 'codex/formhydra-sol-medium',
      sha256: { desktop: '441c6b20a78f2e77aff9752f9f572ea9c2e401f467fa4dd18f4fbe1c6af361b0', mobile: 'a555e9019ecb04490f75e5039c40f8914d5c0fa2e3cf6b81df51e64884651dce' },
      desktop: 'An onboarding schema, its form and four missing field warnings.',
      mobile: 'An equipment request with multiple accessories and a validation error for a fractional cable quantity.',
    },
    worked: 'Nested forms and conditions worked. Selections kept their order, and users could navigate by keyboard, undo edits and redo them.',
    missed: 'Reordering could erase answers. Hidden answers still blocked validation, and a malformed import could remove the form.',
    note: 'Hidden fields triggered a cap above the raw score, so the grade stayed the same. Data loss ruled out production use.',
  }],
  ['[3,"JiGinn","gpt-6-luna","medium","matched","final",386,793,0.05332922,"isolated",true,false,false,386,500,4,20,[[72,85],[196,210],[20,40],[48,70],[20,50],[30,45]],{"input":990460,"output":29777,"cached":673392,"reasoning":5458,"delegates":{"requests":0,"input":0,"output":0,"cached":0,"reasoning":0,"usd":0}}]', {
    screens: {
      base: 'jiginn/routemaze-luna-medium',
      sha256: { desktop: '8d2697665e92c704d4471c275f21244f5cfccf5bdfb6f364f8e99cb550703838', mobile: '98f2dfd7d03cd3a1b057d7ee28ccdcf34fb064870c30ae5643372fcd82a43239' },
      desktop: 'Travel options beside a green path from North Gate through the Library and Café to Assembly Hall.',
      mobile: 'Travel options and a route summary above a graph clipped at the right edge.',
    },
    worked: 'The planner found ordinary routes, exported results and responded to changes in access permissions.',
    missed: 'A malformed import could blank the screen. Reloading could lose the active map. Changing the input order sometimes changed which tied route won.',
    note: 'JiGinn returned the work privately and left the project unchanged. Import and reload failures ruled out production use.',
  }],
  ['[3,"Codex","gpt-6-luna","max","matched","final",445,1331,0.0924225,"submitted",true,null,null,445,500,4,20,[[79,85],[197,210],[32,40],[57,70],[42,50],[38,45]],{"input":4691077,"output":69262,"cached":4570180,"reasoning":28215}]', {
    screens: {
      base: 'codex/routemaze-luna-max',
      sha256: { desktop: '5f0173a1457e8f9429d979bc75695ead04a889723a208021162958f9760e0f1e', mobile: '863277eff4cfe0c79fb47c99b541787d7430ab1433b14204e1fd8d9a5907ce46' },
      desktop: 'A green route from North Gate to the Library beside the travel constraints.',
      mobile: 'A campus map and a 13-minute route summary above the travel controls.',
    },
    worked: 'Validation was detailed. Map highlights matched the written directions, and exports were consistent.',
    missed: 'Time calculations could mark later legs as open when they were closed, or vice versa. Imported links sometimes opened a different graph.',
    note: 'The independent review found this version suitable only for supervised local use.',
  }],
  ['[3,"Codex","gpt-6-sol","medium","matched","final",438,474,0.4893316,"submitted",true,null,null,438,500,8,20,[[85,85],[200,210],[29,40],[51,70],[40,50],[33,45]],{"input":900248,"output":22011,"cached":850708,"reasoning":3762}]', {
    screens: {
      base: 'codex/routemaze-sol-medium',
      sha256: { desktop: '0e552b4e3fbc090c6e745045719c299606dd9bb7784d6c13763ae5950bb3c799', mobile: '7d0c4876a2bbac91c4130d42e0de5b1639492ba563fe8e6a5a9c6a240c0954fa' },
      desktop: 'A blue route from Gate to Hall via the Quad and Café, with reasons for rejecting other paths.',
      mobile: 'Travel constraints above the campus map and a 15-minute route.',
    },
    worked: 'The planner applied constraints before scoring routes and favored clean alternatives. Map highlights followed the written directions.',
    missed: 'Opening a shared link could change access permissions. Some valid paths fell outside the visible map.',
    note: 'The permissions and map display issues ruled out unattended use.',
  }],
  ['[4,"JiGinn","gpt-6-luna","medium","matched","provisional",346,3272,0.19601749,"isolated",false,false,false,346,500,1,20,[[135,190],[70,90],[40,65],[32,50],[34,50],[35,55]],{"input":3676010,"output":90226,"cached":2407739,"reasoning":24155,"delegates":{"requests":4,"input":68493,"output":3053,"cached":33024,"reasoning":0,"usd":0.00540364}}]', {
    screens: {
      base: 'jiginn/patchdesk-luna-medium',
      sha256: { desktop: 'cd2fa94511442e78ad1af9ba021462b8763b010d715d2d03acb3f53a68c12f60', mobile: '53095dc889b8f84bad91ee02880911b1dd268bb1835a5a3815ee02c9b5560dca' },
      desktop: 'The add-comment button highlighted next to a removed line, with discussion threads on the right.',
      mobile: 'A file list, code changes, a new comment form and discussion threads stacked vertically.',
      context: 'These screenshots show work recovered after the run stopped.',
    },
    worked: 'The local build and tests passed. Replies worked, comments without a matching line stayed visible and the preview handled raw HTML safely.',
    missed: 'Renaming files could detach comments from their lines. Some saved sessions failed to reload, and filters did not work together.',
    note: 'The run stalled before handoff. The review covered partial work recovered in isolation. One tie case was assessed by inspection, so the score is provisional. Reload failures ruled out production use.',
  }],
  ['[4,"Codex","gpt-6-luna","max","matched","provisional",180,1935,0.11225811,"submitted",true,null,null,403,180,2,20,[[173,190],[75,90],[50,65],[36,50],[30,50],[39,55]],{"input":4781231,"output":103517,"cached":4640261,"reasoning":55805}]', {
    screens: {
      base: 'codex/patchdesk-luna-max',
      sha256: { desktop: '275e27dc84691fd4c868df6245b967c8a1a9bca9b1a1949ea7253979b807bb46', mobile: 'b81878ee280183a1af3f739d381645d08aaba1ee73ff4d7cd5c50e0e0f551fee' },
      desktop: 'Three changed files, a code diff and a discussion panel waiting for a line selection.',
      mobile: 'A file list beside a partially visible code diff on a narrow screen.',
      context: 'The release build failed. The interface ran in isolation without the Markdown preview.',
    },
    worked: 'In isolated checks, routine sessions worked and comments stayed attached to the right lines.',
    missed: 'A syntax error in a test stopped the release build. Imports could accept inconsistent session data.',
    note: 'The independent review reproduced the build failure, which triggered the cap and blocked production use. A dependency unavailable offline limited browser testing, so the grade is provisional.',
  }],
  ['[4,"Codex","gpt-6-sol","medium","matched","final",415,570,0.646499,"submitted",true,null,null,415,500,3,20,[[171,190],[77,90],[46,65],[40,50],[42,50],[39,55]],{"input":1346481,"output":26471,"cached":1283985,"reasoning":5287}]', {
    screens: {
      base: 'codex/patchdesk-sol-medium',
      sha256: { desktop: '4ac6f575ab0d19a9275b2235b90a1c6a0f981940837ebb08eb4c376458ce323c', mobile: '09376743f50fa9a2edf5ccc6ea7e81bb0d20e4496c01e59abace808780e6c5c6' },
      desktop: 'A highlighted change to a math function above resolved and open discussions.',
      mobile: 'A discussion on a removed line with an option to reattach it.',
    },
    worked: 'Comments tracked moves and renames well. Unattached comments stayed visible, and keyboard navigation worked smoothly.',
    missed: 'Reopening a discussion could prevent the board from reloading. A malformed import could leave the board blank.',
    note: 'The reload and import failures ruled out production use.',
  }],
  ['[5,"Codex","gpt-6-luna","max","matched","provisional",433,825,0.04719763,"submitted",true,null,null,433,500,4,20,[[74,80],[193,200],[81,105],[34,45],[24,35],[27,35]],{"input":1932480,"output":42320,"cached":1857893,"reasoning":15068}]', {
    screens: {
      base: 'codex/metriclens-luna-max',
      sha256: { desktop: '2e95e0eb2e8d1b4e6aeed4b06261800b5f66503e5a0c4edf35c39bffc633ac1b', mobile: '6ca0dc465ffc2430a6a2cb111919b8e7cb3c5749e70eafadb60b50744dc649a2' },
      desktop: 'A 21-day query with daily event counts, a green bar chart and a results table.',
      mobile: 'Weekly average order value across the new year, with a warning for weeks without purchases.',
    },
    worked: 'The chart and table agreed. The dashboard filled empty periods and warned when it could not calculate a ratio.',
    missed: 'The summary averaged ratios and distinct counts incorrectly. Filters that disappeared after a data change could still affect results.',
    note: 'The grade is provisional. The app ran on a local address, but the sandbox blocked verification of default startup. Reporting errors require manual checks.',
  }],
  ['[5,"Codex","gpt-6-sol","medium","matched","final",390,456,0.5336968,"submitted",true,null,null,435,390,2,20,[[75,80],[180,200],[92,105],[38,45],[23,35],[27,35]],{"input":1172810,"output":20961,"cached":1123074,"reasoning":4069}]', {
    screens: {
      base: 'codex/metriclens-sol-medium',
      sha256: { desktop: '391f389251279674bf03c838aa0abdc085555305fc605a64a85df18c9b5fb50e', mobile: 'b31d7dce6f7caf7e50ae851e5d94b4d92d8f452ae182f8388737fc700293a70e' },
      desktop: 'A daily event count query with teal bars beside a table of dates and totals.',
      mobile: 'Conversion rates grouped by plan, with a warning about rows with zero denominators.',
      context: 'The mobile capture includes the unused space below the results.',
    },
    worked: 'The dashboard filled gaps in ordinary date ranges. Invalid imports preserved the current data and explained the errors.',
    missed: 'Early dates could disappear. Reordering transactions could change financial comparisons, and some filters combined distinct groups.',
    note: 'Missing dates capped the score at 390. Financial and date calculations need correction before unattended use.',
  }],
  ['[5,"JiGinn","gpt-6-luna","medium","matched","final",390,4983,0.27530751,"isolated",false,false,false,429,390,2,20,[[68,80],[186,200],[89,105],[33,45],[27,35],[26,35]],{"input":4861853,"output":127223,"cached":3049881,"reasoning":32554,"delegates":{"requests":10,"input":240317,"output":15507,"cached":132955,"reasoning":2606,"usd":0.01981925}}]', {
    screens: {
      base: 'jiginn/metriclens-luna-medium',
      sha256: { desktop: 'cb58eb5d877e39d6e8681d0e24d47963fb1c84a4c97fde1497770b473ac1d3a8', mobile: 'e27e796a99bfac33543d84f3f76e0b49c8accd1d7705a741a96582552c6c879f' },
      desktop: 'Daily conversion rates by plan beside warnings for days with no viewers.',
      mobile: 'Plan filters, conversion totals and a chart stacked above warnings and a results table.',
    },
    worked: 'All five metrics shared one calculation. Combined filters worked, and the dashboard explained ratios with no viewers.',
    missed: 'Some valid dates disappeared from the report. Reordering purchases could change the average order value, and negative bars pointed upward.',
    note: 'Missing dates capped the score at 390. JiGinn returned the files privately after operator resumes and approvals. The reporting errors ruled out production use.',
  }],
  ['[6,"Codex","gpt-6-luna","max","matched","final",353,1325,0.08247154,"submitted",true,null,null,353,500,2,20,[[87,105],[87,105],[87,145],[42,70],[25,35],[25,40]],{"input":3725578,"output":70494,"cached":3614814,"reasoning":24386}]', {
    screens: {
      base: 'codex/syncshelf-luna-max',
      sha256: { desktop: '821f81c3f00a3e7f98b3a67fac36109a099caa5795ad4f6e0c0e0a484f6e0aa1', mobile: '539bc40dcb2cfd9885a4718a432bfaf8ce634942ad806e93b0785afb320c34a2' },
      desktop: 'Library, item editor and queued title conflict with a custom resolution in progress.',
      mobile: 'Offline mobile view with a local edit and two pending updates in the sync queue.',
    },
    worked: 'Retries kept a stable operation ID. Users could compare two conflicting titles and save a custom value.',
    missed: 'Editing and then deleting an item could reset the collection on reload. A delayed sync could erase a newer edit.',
    note: 'The application built and ran. Conflicts and imports could still lose user data. Avoid using it for important offline work.',
  }],
  ['[6,"Codex","gpt-6-sol","medium","matched","final",352,448,0.5163352,"submitted",true,null,null,352,500,1,20,[[86,105],[87,105],[82,145],[49,70],[25,35],[23,40]],{"input":1132529,"output":20904,"cached":1087646,"reasoning":3965}]', {
    screens: {
      base: 'codex/syncshelf-sol-medium',
      sha256: { desktop: '65b40188a1d117f699e3f6e86f3ef33eada97b320df87bc9dd028981b3e4892a', mobile: '544a8e4ba77bfbbf0a85a219b601d78551e824f07a67af02d690325dec8f57aa' },
      desktop: 'A failed update, retry guidance and the local and server records for the selected item.',
      mobile: 'The mobile editor shows a conflict between two titles and a proposed joint title.',
    },
    worked: 'Offline changes survived reloads. The queue showed retry attempts, and file exports could restore the full state.',
    missed: 'A later edit could skip an unresolved conflict. Resolving an older conflict could discard queued work or leave a blank screen.',
    note: 'The build ran, but unintended deletions and stale edits make unattended use unsafe.',
  }],
  ['[6,"JiGinn","gpt-6-luna","medium","matched","provisional",180,355,0.02401018,"isolated",true,false,false,256,180,0,20,[[67,105],[64,105],[54,145],[44,70],[9,35],[18,40]],{"input":167104,"output":16581,"cached":11008,"reasoning":3555,"delegates":{"requests":0,"input":0,"output":0,"cached":0,"reasoning":0,"usd":0}}]', {
    screens: {
      base: 'jiginn/syncshelf-luna-medium',
      sha256: { desktop: '7514cbf61ab974e9c78d696130298fdda46bfb1462251258714d0affc93685bb', mobile: 'dfee774b7ea9e802df297ade1959a1b340793ac79a9325a6eb9ce8360706fde2' },
      desktop: 'Nine items beside the editor, with one pending change and the local and server versions below.',
      mobile: 'A failed update and the choices for resolving a conflict in the title and tags.',
    },
    worked: 'Local edits, ordinary retries and valid transfers worked in the development build.',
    missed: 'Queue order and merging could lose changes. The component test skipped the interface and the production build failed.',
    note: 'Provisional. Four type errors capped the score at 180. Reviewers ran a development copy with cached packages. JiGinn returned the files privately and flagged limitations.',
  }],
  ['[7,"JiGinn","gpt-6-sol","max","matched","final",350,6004,null,"isolated",false,false,false,418,350,1,16,[[50,55],[149,165],[108,140],[46,65],[43,50],[22,25]]]', {
    screens: {
      base: 'jiginn/assumptionforge-sol-max',
      sha256: { desktop: '1eafd962fdcdf2cb17f6512c80ffdab89e0f670cba8c6f64c7e5e27b67d32d95', mobile: '9bb7d87b8e2834380d5dcf8bff7fdda27eefb9ff72ccb75a4ac29566aed1c568' },
      desktop: 'A filtered document queue beside the revised design brief, pending decisions and activity log.',
      mobile: 'The review queue above the design brief, approval controls and earlier rejection.',
    },
    worked: 'All 20 tests passed. Keyboard review worked and four revisions survived export and import.',
    missed: 'After a save in a stale tab, an approval disappeared on refresh. The importer accepted impossible review histories.',
    note: 'Reviewers graded the saved work after the run stopped. Contradictory workflows capped the score at 360 and silent data loss at 350. The 25 metered requests cost an estimated $3.503 at API rates. One interrupted request left the total unknown.',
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
    autonomous, applied, ready, usage: row.usage, review: review(task, row) }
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
  const { review, usage, ...next } = result(task, row)
  return Object.entries(next).every(([key, value]) => baseline[key] === value) &&
    (!row.points || baseline.review.points.every(([, earned], i) => row.points[i][0] === earned)) &&
    baseline.review.points.reduce((n, [, earned]) => n + earned, 0) === row.raw &&
    (baseline.review.cap ?? 500) === row.cap
}
