// The UI and engine can be built separately. The concrete module takes
// precedence over this declaration once the engine has been merged.
declare module "*learn-deeper/activity.js" {
  export function readActivity(location: import("../record/location.js").LocationOptions, jobId: string): import("./analysis-screen.js").AnalysisActivity | null;
  export function readOutcome(location: import("../record/location.js").LocationOptions, jobId: string): import("./analysis-screen.js").AnalysisOutcome | null;
}
