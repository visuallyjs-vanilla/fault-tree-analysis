---
documentationVersion: 1
visuallyjsVersion: 2
ready: true
---

# Fault tree analysis in vanilla TypeScript

Build interactive fault tree diagrams with configurable logic gates, editable event probabilities, automatic minimal cut set calculation and a live risk dashboard with ranked charts and interactive highlighting of contributing events.

> **For coding agents.** This guide explains how the starter works and where to make changes. If you already have it running, jump to [Architecture](#architecture).

## Architecture

The surface model holds events and gates. [cut-sets.ts](src/cut-sets.ts) derives combinations of events that can cause the top failure. The sidebar can recompute the analysis directly from the edited graph.

[MinimalCutSets](src/MinimalCutSets.ts) calls `modelUpdates` from [diagram.ts](src/diagram.ts). The helper follows data updates and graph clears. It releases the event handlers when the view disconnects. The calculation therefore follows edits made through the inspector as well as the initial load.

## Project structure

- [main.ts](src/main.ts) starts the app in the page root.
- [App.ts](src/App.ts) composes the controls and views.
- [diagram.ts](src/diagram.ts) creates the surface in `canvas` and queues dependent tools with `whenReady`.
- [chart.ts](src/chart.ts) creates the chart and disposes of it when its host is removed.
- [dom.ts](src/dom.ts) builds elements with `domElement` and attaches native event handlers.
- [cut-sets.ts](src/cut-sets.ts) — `computeCutSets` reads the model and returns combinations of fault tree nodes.

## Initialisation

[Vite](vite.config.ts) loads [main.ts](src/main.ts) through [index.html](index.html). The entry point imports the styles and uses `append` from [dom.ts](src/dom.ts) to mount `App` on the `root` element. The `canvas` helper queues a microtask and checks that its host is connected before mounting the surface. `createSurface` binds the model and rendering options to that element. The [sample data](public/dataset.json) is served at `/dataset.json`.

## Data model

The [sample dataset](public/dataset.json) includes these fields on its first node.

```json
{
  "id": "top",
  "label": "Data Center Outage",
  "x": 360,
  "y": -180,
  "type": "top-event"
}
```

The top event anchors the outage scenario. Connections through the gates determine the combinations returned by `computeCutSets`. Labels describe events to the reader while the graph uses ids to connect them.

## Rendering

The sidebar keeps its own list of cut sets and active index. `handleSelectCutSet` resolves the chosen combination against the surface model. Use [RiskContributionChart](src/RiskContributionChart.ts) when changing how the calculated contributions are displayed.

## User interactions

Choose a cut set in the sidebar. The component resolves its contributing events to nodes, calls `setSelection` and records the active index. The selected symbols show which failures belong to that combination. Edit the tree to trigger another calculation.

## Custom functionality

The supplied tree produces five minimal cut sets. The sidebar multiplies the event probabilities within each combination, sorts the combinations by probability and caps the sum at one. This display calculation can count overlapping combinations more than once.

## Extending the application

Rename Data Center Outage in [dataset.json](public/dataset.json). Keep the top event id and its connections. Reload and check the new title and the five original cut sets. Changing only a label should leave the combinations intact.

## Related documentation

See [Building a rich content app](https://visuallyjs.com/docs/apps/building-an-app?lib=vanilla) for component setup and [Adding interactivity](https://visuallyjs.com/docs/apps/adding-interactivity?lib=vanilla) for event handling.
