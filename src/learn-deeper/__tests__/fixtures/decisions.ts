/** The shared decision fixture keeps the review behavior expected by existing pipeline cases. */
export function recordedReview(prompt: string) {
  const rules = JSON.parse(prompt.split("\nRules:\n")[1]!) as Array<{ id: string }>;
  return { decisions: rules.map(({ id }) => ({
    id, decision: "ask", lean: "keep", uncertainty: 0.8, reason: "The team should confirm whether this applies broadly.",
  })) };
}
