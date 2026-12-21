import { domElement, panel, connected } from './dom'
import { getSurface, modelUpdates } from './diagram'
import { plot } from './chart'
import { RankedBarChart } from '@visuallyjs/browser-ui'
import { computeCutSets } from './cut-sets.ts'
const RiskContributionChart = () => {
  let chartData = []
  function setChartData(next) {
    const value = typeof next === 'function' ? next(chartData) : next
    if (!Object.is(chartData, value)) {
      chartData = value
      redraw()
    }
  }
  const chartOptions = (() => ({
    valueMode: 'absolute',
    maxValue: 1,
    sort: 'desc',
    decimals: 2,
    barColor: '#4A90E2',
    barHeight: 10,
    rowGap: 12,
    selectable: true,
  }))()
  let started = false
  const { host, refresh: redraw, show } = panel('RiskContributionChart', draw)
  function draw() {
    if (!started)
      connected(host, () =>
        modelUpdates(host, (model) => {
          const minimalCutSets = computeCutSets(model)
          // Fussell-Vesely Importance Calculation
          const mcsWithProbs = minimalCutSets.map((mcs) => {
            const prob = mcs.reduce((p, event) => p * (event.probability || 0), 1)
            return {
              events: mcs,
              probability: prob,
            }
          })
          const topEventProbability = mcsWithProbs.reduce((sum, mcs) => sum + mcs.probability, 0)
          if (topEventProbability === 0) {
            setChartData([])
            return
          }
          const leafEvents = model
            .getNodes()
            .filter(
              (n) =>
                n.type === 'basic-event' || n.type === 'undeveloped-event' || n.type === 'external-event',
            )
            .map((n) => n.data)
          const fvData = leafEvents.map((be) => {
            const relevantMcs = mcsWithProbs.filter((mcs) => mcs.events.some((event) => event.id === be.id))
            const sumProb = relevantMcs.reduce((sum, mcs) => sum + mcs.probability, 0)
            const fvImportance = sumProb / topEventProbability
            return {
              id: be.id,
              label: be.label || be.id,
              value: fvImportance,
            }
          })
          setChartData(fvData)
        }),
      )
    started = true
    function handleBarSelect(payload) {
      if (!getSurface()?.model) return
      if (payload.selected) {
        const node = getSurface()?.model.getNode(payload.selected.id)
        if (node) {
          getSurface()?.model.setSelection(node)
        }
      } else {
        getSurface()?.model.clearSelection()
      }
    }
    if (chartData.length === 0) {
      return domElement(
        'div',
        {
          className: 'vjs-fta-risk-contribution',
        },
        domElement(
          'p',
          {
            className: 'vjs-fta-inspector-empty',
          },
          'No leaf events with probabilities found.',
        ),
      )
    }
    return domElement(
      'div',
      {
        className: 'vjs-fta-risk-contribution',
      },
      plot(RankedBarChart, {
        style: {
          width: '100%',
        },
        data: chartData,
        options: chartOptions,
        onBarSelect: handleBarSelect,
      }),
    )
  }
  return show()
}
export default RiskContributionChart
