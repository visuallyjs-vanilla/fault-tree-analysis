import { domElement } from './dom'
import { canvas, controls, shapePalette } from './diagram'
import diagramOptions from './diagram-options'
import Inspector from './Inspector'
import MinimalCutSets from './MinimalCutSets'
import RiskContributionChart from './RiskContributionChart'
import modelOptions from './model-options.ts'
export default function App(props) {
  return domElement(
    'div',
    {
      className: 'vjs-fta-container',
    },
    domElement(
      'div',
      {
        className: 'vjs-fta-left-palette',
      },
      domElement(
        'div',
        {
          style: {
            padding: '15px',
            borderBottom: '1px solid #ccc',
            fontWeight: 'bold',
          },
        },
        'FTA Symbols',
      ),
      shapePalette({
        allowDropOnEdge: true,
        showLabels: true,
      }),
    ),
    domElement(
      'div',
      {
        className: 'vjs-fta-center-canvas',
      },
      canvas(
        {
          url: props.url,
          options: diagramOptions,
          modelOptions,
        },
        controls({}),
      ),
    ),
    domElement(
      'div',
      {
        className: 'vjs-fta-right-sidebar',
      },
      domElement(
        'div',
        {
          className: 'vjs-fta-sidebar-content',
        },
        domElement(
          'div',
          {
            className: 'vjs-fta-sidebar-section',
          },
          domElement(
            'div',
            {
              className: 'vjs-fta-sidebar-section-header',
            },
            'Inspector',
          ),
          Inspector(),
        ),
        domElement(
          'div',
          {
            className: 'vjs-fta-sidebar-section',
          },
          domElement(
            'div',
            {
              className: 'vjs-fta-sidebar-section-header',
            },
            'Cut Sets',
          ),
          MinimalCutSets(),
        ),
        domElement(
          'div',
          {
            className: 'vjs-fta-sidebar-section',
          },
          domElement(
            'div',
            {
              className: 'vjs-fta-sidebar-section-header',
            },
            'Risk (Fussell-Vesely)',
          ),
          RiskContributionChart(),
        ),
      ),
    ),
  )
}
