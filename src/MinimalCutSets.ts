import { domElement, panel, connected } from './dom'
import { getSurface, modelUpdates } from './diagram'
import { computeCutSets } from './cut-sets.ts'
function formatProbability(p) {
  if (p === 0) return '0'
  if (p < 0.0001) return p.toExponential(2)
  return p.toFixed(4)
}
const MinimalCutSets = () => {
  let cutSets = []
  function setCutSets(next) {
    const value = typeof next === 'function' ? next(cutSets) : next
    if (!Object.is(cutSets, value)) {
      cutSets = value
      redraw()
    }
  }
  let topEventProbability = 0
  function setTopEventProbability(next) {
    const value = typeof next === 'function' ? next(topEventProbability) : next
    if (!Object.is(topEventProbability, value)) {
      topEventProbability = value
      redraw()
    }
  }
  let activeIndex = null
  function setActiveIndex(next) {
    const value = typeof next === 'function' ? next(activeIndex) : next
    if (!Object.is(activeIndex, value)) {
      activeIndex = value
      redraw()
    }
  }
  let started = false
  const { host, refresh: redraw, show } = panel('MinimalCutSets', draw)
  function draw() {
    if (!started)
      connected(host, () =>
        modelUpdates(host, (model) => {
          const rawSets = computeCutSets(model)
          const entries = rawSets
            .map((events) => ({
              events,
              probability: events.reduce((p, ev) => p * (ev.probability || 0), 1),
            }))
            .sort((a, b) => b.probability - a.probability || a.events.length - b.events.length)
          const totalProb = Math.min(
            1,
            entries.reduce((sum, entry) => sum + entry.probability, 0),
          )
          setCutSets(entries)
          setTopEventProbability(totalProb)
          setActiveIndex((prev) => (prev != null && prev < entries.length ? prev : null))
        }),
      )
    started = true
    function handleSelectCutSet(index) {
      if (!getSurface()?.model) return
      if (activeIndex === index) {
        setActiveIndex(null)
        getSurface()?.model.clearSelection()
        return
      }
      const entry = cutSets[index]
      if (!entry) return
      const nodes = entry.events.map((ev) => getSurface()?.model.getNode(ev.id)).filter((n) => n != null)
      setActiveIndex(index)
      if (nodes.length > 0) {
        getSurface()?.model.setSelection(nodes)
      }
    }
    function handleClear() {
      setActiveIndex(null)
      getSurface()?.model?.clearSelection()
    }
    const singlePointCount = cutSets.filter((cs) => cs.events.length === 1).length
    return domElement(
      'div',
      {
        className: 'minimal-cut-sets',
      },
      cutSets.length === 0
        ? domElement(
            'p',
            {
              className: 'vjs-fta-inspector-empty',
            },
            'No cut sets found.',
          )
        : [
            domElement(
              'div',
              {
                className: 'vjs-fta-top-prob-summary',
              },
              domElement(
                'div',
                {
                  className: 'vjs-fta-top-prob-row',
                },
                domElement(
                  'span',
                  {
                    className: 'vjs-fta-top-prob-label',
                  },
                  'Top Event Probability',
                ),
                domElement(
                  'span',
                  {
                    className: 'vjs-fta-top-prob-value',
                  },
                  (topEventProbability * 100).toFixed(2),
                  '% (',
                  formatProbability(topEventProbability),
                  ')',
                ),
              ),
              domElement(
                'div',
                {
                  className: 'vjs-fta-top-prob-meta',
                },
                domElement(
                  'span',
                  {},
                  cutSets.length,
                  ' cut ',
                  cutSets.length === 1 ? 'set' : 'sets',
                  singlePointCount > 0 &&
                    ` · ${singlePointCount} single-point ${singlePointCount === 1 ? 'failure' : 'failures'}`,
                ),
                activeIndex !== null &&
                  domElement(
                    'button',
                    {
                      type: 'button',
                      className: 'vjs-fta-clear-btn',
                      onClick: handleClear,
                    },
                    'Clear',
                  ),
              ),
            ),
            domElement(
              'div',
              {
                className: 'vjs-fta-cut-sets-list',
              },
              cutSets.map((entry, i) => {
                const isActive = activeIndex === i
                return domElement(
                  'div',
                  {
                    key: i,
                    className: `vjs-fta-cut-set ${isActive ? 'vjs-fta-cut-set-active' : ''}`,
                    onClick: () => handleSelectCutSet(i),
                    title: 'Click to highlight these events on the canvas',
                  },
                  domElement(
                    'div',
                    {
                      className: 'vjs-fta-cut-set-index',
                    },
                    '#',
                    i + 1,
                  ),
                  domElement(
                    'div',
                    {
                      className: 'vjs-fta-cut-set-events',
                    },
                    entry.events.map((be) =>
                      domElement(
                        'span',
                        {
                          key: be.id,
                          className: 'vjs-fta-cut-set-event',
                        },
                        be.label || be.id,
                      ),
                    ),
                  ),
                  domElement(
                    'div',
                    {
                      className: 'vjs-fta-cut-set-prob',
                    },
                    'P = ',
                    formatProbability(entry.probability),
                  ),
                )
              }),
            ),
          ],
      domElement(
        'p',
        {
          className: 'vjs-fta-cut-sets-note',
        },
        domElement(
          'i',
          {},
          'Note: Static combinatorial analysis (rare-event approximation). Does not account for event sequence or timing.',
        ),
      ),
    )
  }
  return show()
}
export default MinimalCutSets
