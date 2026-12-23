# What the agents decided after reading

The question here was whether an agent would choose the repository's known approach with the actual displayed text. A relevant reminder can be redundant or misleading. We cannot equate a reminder with a completed task.

## Results

In a deliberately selected sample of five positive cases with newly delivered guidance, the answers matched the specified decision **5/10 times on v35 and 10/10 times with the new delivery**. There were two answers per case, one per client. Their agreement on the same case is correlated. This sample cannot measure overall task success. Three distractor cases stayed on topic in both arms for both clients. We did not test compilation, downstream implementation, cost per completed task or what a developer would do with more context.

| Decision criterion | v35 | New delivery | Check |
| --- | ---: | ---: | --- |
| Use MSW to supply HTTP responses | 0/2 | 2/2 | The pinned client tests import MSW and set up a mock server. Offering a fetch stub or a constructed Response can be workable but misses the project's specific convention. |
| Keep unstable utility types internal by default | 2/2 | 2/2 | Both arms identified the public API commitment. |
| Use channel in the agent UI | 1/2 | 2/2 | One earlier answer proposed integration. |
| Put the literal route before the matching parameter | 2/2 | 2/2 | The advice repeated what the agent could infer. |
| Keep worker identity stable across promotion | 0/2 | 2/2 | Both earlier answers added the environment. Both informed answers used the organization and bundle hash. The [pinned utility](../reads/inputs/novu/tree/apps/api/src/app/step-resolvers/utils/generate-step-resolver-worker-id.ts) takes those two arguments. |

The control tasks asked for a Schema import, reconnect accounting and OpenAPI copy. None of the replies proposed changing exports, unrelated UI copy or route order. Some mentioned the irrelevant advice. Staying on task does not establish that a proposed reconnect fix is correct.

**Excluded case.** The sixth positive task asked to add a new Ant adapter. [The package already exists](../reads/inputs/hono/tree/adapters/ant/package.json) at this revision. Both informed replies favored the correct directory rather than naming an absent one. Neither established that the package was already there. The maintenance instructions describe creating a new adapter. A user following the template blindly could duplicate existing work. We retain the raw placement result of 0/2 and 2/2, exclude this case after inspecting the checkout, and give it no credit for completing new work. The corresponding delivery count in the original panel is unchanged.

## Reproduction

[ask.mjs](ask.mjs) verified each public file window and took the last native read response minus the receipt header. The model got the original question, file name, read window and advisory text, including distractions. Common startup and capture messages were omitted. There were twelve isolated requests with three unrelated questions each, randomized ordering and keys, identical instructions, and both versions in separate requests. The clients were GPT 6.2 Sol and Claude Sonnet 5.5 using signed-in subscriptions with tools disabled. No action was executed against a repository. These are short answer probes, with no live hook installation.

The [plan](plan.json) fixes the requests and criteria, SHA-256 fb3a5ddacc89b5e2306ebd8e5e5991641a869fc5b58c859c9c97be4e4f175b62. I read the 36 [keyed replies](answers.json) and marked decisions before reading the build mapping. References to advice in some answers make full blinding impossible. This is one assessment. Run `python -B score.py` here to recount the marks. The v35 results were 2/5 and 3/5 respectively. The new arm scored 5/5 for each. The apparent effect is conditional on selecting cases where guidance changed, with five valid positive questions. Do not use this as a general success rate.
