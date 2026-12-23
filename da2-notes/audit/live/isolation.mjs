// A verifier for a future disposable canary's normalized evidence. This never
// starts an agent, opens a profile, runs Git or evaluates a settings file.
export function isolationGaps(arm, evidence = {}) {
  const mex = ["defaults", "learned"].includes(arm);
  if (!["alone", "defaults", "learned", "competitor"].includes(arm)) throw Error("Unknown arm");
  const gaps = [];
  const check = (ok, label) => { if (!ok) gaps.push(label); };
  check(evidence.settingSources === "project", "project setting source");
  for (const key of ["projectSettingsSanitized", "outsideTemp", "freshWorkspace", "privateProfile",
    "privateHome", "offlineRepo", "noUserPluginsOrMemory", "baseAndPromptMatch", "clockUnmodified",
    "baseInstructionsConfirmed", "diffAfterSetup", "restored", "noPrivateInputsInWorkspace"]) {
    check(evidence[key] === true, key);
  }
  // The project supplies only vetted repository content. One explicit session
  // settings file supplies any intended hooks. Count observed invocations,
  // not just matching strings in installer output.
  check(evidence.projectHookCount === 0, "project hooks");
  check(evidence.explicitMexHookSets === Number(mex), "MEX hook sets");
  check(evidence.competitorActive === (arm === "competitor"), "competitor state");
  check(evidence.defaultsObserved === mex, "defaults visibility");
  check(evidence.learnedAvailable === (arm === "learned"), "learned inventory");
  check(evidence.learnedCanaryBeforeEdit === (arm === "learned"), "learned canary timing");
  check(evidence.unsentReceipts === 0, "unsent receipts");
  for (const name of ["SessionStart", "PreToolUse", "PostToolUse", "PostToolBatch", "Stop"]) {
    check(evidence.mexCalls?.[name] === Number(mex), name);
  }
  if (mex) {
    for (const key of ["nativeHookDigestMatches", "checkoutRegistered", "indexReady", "stageReady",
      "noSyntheticRenewals", "noUnplannedNotes", "automaticLearningDisabled"]) {
      check(evidence[key] === true, key);
    }
  }
  return gaps;
}

// Absence of a static marker does not prove isolation. These warnings are
// about the original runner only and never clear the release gates.
export function legacyWarnings(lib, runner) {
  const markers = [
    [/["']--setting-sources["']\s*,\s*["']["']/u, "project instructions skipped"],
    [/delete env\.CLAUDE_CONFIG_DIR/u, "existing profile discovery"],
    [/plan\.expires\s*=\s*["']2099/u, "artificial lease extension"],
    [/const added = addExtraNotes\(/u, "additional note injection"],
    [/git\(dest, \["fetch"/u, "network fallback"],
    [/["']clone["'], ["']--shared["']/u, "shared Git history"],
    [/\.\.\.process\.env/u, "inherited environment"],
    [/isolationSettings\(setup\.settings\)/u, "explicit hooks need project deduplication"],
  ];
  return markers.filter(([pattern]) => pattern.test(lib + "\n" + runner)).map(([,reason]) => reason);
}
