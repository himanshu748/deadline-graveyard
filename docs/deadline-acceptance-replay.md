# Deadline acceptance replay

**Retrospective artifact check, not a new Kiro run or a prompt-vs-spec result.**
The project history records a spec-led deadline engine at
[`210e0f7`](https://github.com/himanshu748/deadline-graveyard/commit/210e0f7ea98aa6e28fc0afa1eda16a0ba01d492f)
and a pre-spec artifact at
[`a3a60dc`](https://github.com/himanshu748/deadline-graveyard/commit/a3a60dce0003ae70f65fd8b9a574843b3264256c).
As [the usage record](../KIRO_USAGE.md) notes, the pre-spec work was only a Vite
scaffold and a placeholder page. It has no deadline engine. No comparable
prompt-only implementation of that engine was found in the recorded artifacts.

| Same fixed acceptance case | Recorded spec-led engine | Pre-spec scaffold | Prompt-only engine |
| --- | --- | --- | --- |
| R1.1 · One millisecond before the 24-hour threshold is active | Pass | Not available | No artifact |
| R1.2 · Exactly 24 hours before the due instant is due soon | Pass | Not available | No artifact |
| R1.3 · Exactly at the due instant is missed | Pass | Not available | No artifact |
| R3.2–3.3 · New York spring gap shifts 02:30 to 03:30 and flags it | Pass | Not available | No artifact |
| R3.2–3.3 · New York fall repeat uses the earlier 01:30 and flags it | Pass | Not available | No artifact |
| R3.4 · A date-only Los Angeles deadline ends at 23:59:59 local | Pass | Not available | No artifact |

Missing code is not a failed case or a zero score. There is no evidence here
that a prompt-only agent would miss any of these cases.

The [raw output](deadline-acceptance-replay.json) comes from the
[fixed case runner](../tests/domain/recorded-deadline-cases.ts). To reproduce
from the root with dependencies installed and those Git commits available:

```sh
replay=$(mktemp -d)
mkdir "$replay/spec" "$replay/scaffold"
ln -s "$PWD/node_modules" "$replay/spec/node_modules"
git archive 210e0f7 src/domain | tar -x -C "$replay/spec"
git archive a3a60dc src | tar -x -C "$replay/scaffold"
node --experimental-strip-types tests/domain/recorded-deadline-cases.ts \
  "$replay/spec" "$replay/scaffold"
```

If a genuine prompt-only artifact becomes available, the runner accepts its
root as a third argument (using the same domain entry points and dependencies).
Report its provenance and scores separately rather than treating the scaffold
as that implementation.
