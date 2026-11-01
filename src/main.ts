import '@visuallyjs/browser-ui/css/visuallyjs.css';
import './fault-tree-analysis.css';
import { createDiagram, attachDiagramPalette, ControlsComponent, VanillaInspector, isNode, ColumnChart } from '@visuallyjs/browser-ui';
import options from './diagram-options';
import modelOptions from './model-options';
import { computeCutSets } from './cut-sets';
const root = document.querySelector<HTMLElement>('#app')!;
root.innerHTML = '<div class="vjs-fta-container"><div class="vjs-fta-left-palette"><div style="padding:15px;font-weight:bold;border-bottom:1px solid #ccc">FTA Symbols</div><div id="palette"></div></div><div class="vjs-fta-center-canvas"><div id="canvas" style="position:absolute;inset:0"></div><div id="controls" style="position:absolute;left:16px;top:16px"></div></div><div class="vjs-fta-right-sidebar"><div class="vjs-fta-sidebar-content"><section class="vjs-fta-sidebar-section"><div class="vjs-fta-sidebar-section-header">Inspector</div><div id="inspector"></div></section><section class="vjs-fta-sidebar-section"><div class="vjs-fta-sidebar-section-header">Cut Sets</div><div id="cuts"></div></section><section class="vjs-fta-sidebar-section"><div class="vjs-fta-sidebar-section-header">Risk (Fussell-Vesely)</div><div id="risk"></div></section></div></div></div>';
const diagram = createDiagram(document.querySelector<HTMLElement>('#canvas')!, options as any, modelOptions);
attachDiagramPalette(diagram, document.querySelector<HTMLElement>('#palette')!, { showLabels: true, allowDropOnEdge: true });
new ControlsComponent(document.querySelector<HTMLElement>('#controls')!, diagram.$ui);
const inspector = new VanillaInspector({ ui: diagram.$ui, container: document.querySelector<HTMLElement>('#inspector')!, cacheTemplates: false, emptyTemplate: '<p class="vjs-fta-inspector-empty">Select a node to edit its properties.</p>', templateResolver: obj => '<div class="vjs-fta-inspector-container">' + (isNode(obj) ? '<label class="vjs-fta-inspector-group">Label: <input class="vjs-fta-inspector-input" type="text" vjs-att="label"/></label>' + (obj.type === 'basic-event' ? '<label class="vjs-fta-inspector-group">Probability (0-1): <input class="vjs-fta-inspector-input" type="number" min="0" max="1" step="0.01" vjs-att="probability" vjs-datatype="float"/></label>' : '') : '') + '<div class="vjs-fta-inspector-footer">ID: ' + obj.getFullId() + '<br>Type: ' + obj.type + '</div></div>' });
inspector.reset(false);
let chart: ColumnChart | undefined;
function update() {
    const cuts = computeCutSets(diagram.model), container = document.querySelector<HTMLElement>('#cuts')!;
    container.replaceChildren();
    if (!cuts.length) {
        const empty = document.createElement('p');
        empty.className = 'vjs-fta-inspector-empty';
        empty.textContent = 'No cut sets found.';
        container.append(empty);
    }
    cuts.forEach((set, i) => { const row = document.createElement('div'); row.className = 'vjs-fta-cut-set'; const index = document.createElement('div'); index.className = 'vjs-fta-cut-set-index'; index.textContent = '#' + (i + 1); const events = document.createElement('div'); events.className = 'vjs-fta-cut-set-events'; set.forEach(event => { const label = document.createElement('span'); label.className = 'vjs-fta-cut-set-event'; label.textContent = event.label || event.id; events.append(label); }); row.append(index, events); container.append(row); });
    const note = document.createElement('p');
    note.className = 'vjs-fta-cut-sets-note';
    note.textContent = 'Note: This is a static, combinatorial analysis. It does not account for event sequence or timing.';
    container.append(note);
    const probabilities = cuts.map(events => ({ events, probability: events.reduce((p, event) => p * (event.probability || 0), 1) }));
    const total = probabilities.reduce((sum, set) => sum + set.probability, 0);
    const risk = document.querySelector<HTMLElement>('#risk')!;
    chart?.destroy();
    chart = undefined;
    risk.replaceChildren();
    if (!total) {
        risk.textContent = 'No Basic Events with probabilities found.';
        return;
    }
    const data = diagram.model.getNodes().filter(n => n.type === 'basic-event').map(n => ({ label: n.data.label || n.id, value: probabilities.filter(set => set.events.some(e => e.id === n.id)).reduce((sum, set) => sum + set.probability, 0) / total }));
    const host = document.createElement('div');
    host.style.cssText = 'height:300px;width:100%';
    risk.append(host);
    chart = new ColumnChart(host, { data, series: [{ valueField: 'value', label: 'Importance' }], valueAxis: { labelFormatter: value => value.toFixed(1) }, categoryAxis: { title: { text: 'Basic Events' }, labelField: 'label' } });
}
let queued = false;
const schedule = () => { if (!queued) {
    queued = true;
    queueMicrotask(() => { queued = false; update(); });
} };
for (const event of ['dataLoadEnd', 'node:added', 'node:removed', 'node:updated', 'edge:added', 'edge:removed', 'undo', 'redo'])
    diagram.model.bind(event, schedule);
diagram.load({ url: '/dataset.json' });
