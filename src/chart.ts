import { connected, domElement } from './dom'
import { EVENT_RANKED_BAR_SELECT } from '@visuallyjs/browser-ui'
export function plot(Chart: any, { className, style, options, data, interactive, onBarSelect }: any) {
  const host = domElement('div', { className, style, 'data-island': 'chart' + JSON.stringify(data) })
  return connected(host, () => {
    const chart = new Chart(host, { ...options, data, interactive })
    chart.bind(EVENT_RANKED_BAR_SELECT, onBarSelect)
    return () => chart.destroy?.()
  })
}
