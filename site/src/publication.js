// Update these independently once the Linux release and benchmark report are public.
// See README.md for the fields and units. Unpublished data stays null.
export const release = null
export const report = null

// Original Codex development runs on GPT-6-Luna, medium effort. No paired JiGinn scores.
export const codexBaseline = {
  final: {
    OpsBoard: 275, FormHydra: 352, RouteMaze: 388, MetricLens: 373, SyncShelf: 299,
    AssumptionForge: 332, ChangeForge: 350, AfterLedger: 372, Confluence: 280, Escrow: 415,
  },
  provisional: { PatchDesk: 180, RepoTriage: 495, Needlework: 180, Switchyard: 180 },
  restricted: { GateCrash: 348 },
}
