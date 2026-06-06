# Xanthe Playground

Drive plain [XState](https://stately.ai/docs/xstate) machines on rails over MCP, using
[Xanthe](https://github.com/msradam/xanthe). Each machine is mounted as an MCP server:
the agent may only take the moves the machine allows, every step and refusal lands in a
hash-chained ledger, and sessions can be reset and forked.

The puzzle and game machines are adapted from Stately's own
[`@statelyai/agent`](https://github.com/statelyai/agent) examples. In the originals an
in-process LLM picks each event; here the same machine is driven by any external model
(or you).

## Machines

| name | what it is | source |
| --- | --- | --- |
| `tic-tac-toe` | play tic-tac-toe; turn-gated, a win settles into `gameOver` | @statelyai/agent |
| `water-jugs` | the Die Hard puzzle: get 4 gallons into the 5-gallon jug | @statelyai/agent |
| `river-crossing` | wolf/goat/cabbage, get all three across | @statelyai/agent |
| `incident` | incident runbook; `close_incident` is gated on `verified` first | Xanthe |
| `coffee` | a tiny coffee order with one invoked actor | Xanthe |

## Setup

```sh
npm install
```

This pulls Xanthe from GitHub and builds it. Node 20+.

## Try it (three ways)

### 1. MCP Inspector (easiest, interactive GUI, no client setup)

```sh
./xanthe-playground.sh inspect tic-tac-toe
```

Opens a browser UI. Call `state` to see the board/context and the legal moves, then
`step` with `{ "event": "agent.x.play", "payload": { "index": 4 } }`. Try an out-of-turn
move and watch it get refused with the legal moves listed.

### 2. Claude Code

```sh
./xanthe-playground.sh config   # writes .mcp.json
```

Re-open this folder in Claude Code, approve the `xanthe-*` servers, then ask: "play
tic-tac-toe", "solve the water jugs puzzle", "drive the incident machine and try to close
it early". Claude is held to the legal moves.

### 3. Claude Desktop

```sh
./xanthe-playground.sh config   # also prints the Claude Desktop config block
```

Merge the printed `mcpServers` block into `claude_desktop_config.json`
(`~/Library/Application Support/Claude/` on macOS) and restart.

## Inspect the ledger

Servers write to `.xanthe-playground/<machine-id>/<session-id>/ledger.jsonl`.

```sh
./xanthe-playground.sh verify              # verify every session
./xanthe-playground.sh verify ticTacToe    # one machine
```

## Tinker

The machines are plain XState in `machines/`. Edit one, or drop in your own and add it to
`machines.json`. Xanthe validates each at mount and rejects machines that auto-advance, so
they stay drivable on rails. See the [Xanthe README](https://github.com/msradam/xanthe) for
how the validator and ledger work.

## License

Apache-2.0. The three adapted machines carry Stately's MIT copyright; see `NOTICE`.
