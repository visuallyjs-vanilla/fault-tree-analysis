import { domElement } from './dom'
import { inspector } from './diagram'
import { Node } from '@visuallyjs/browser-ui'
const Inspector = () => {
  return inspector(
    {
      className: 'inspector',
      renderEmptyContent: () =>
        domElement(
          'div',
          {
            className: 'vjs-fta-inspector-empty',
          },
          'Select a node to edit its properties.',
        ),
    },
    (current) => {
      return domElement(
        'div',
        {
          className: 'vjs-fta-inspector-container',
        },
        current.objectType === Node.objectType && [
          domElement(
            'div',
            {
              className: 'vjs-fta-inspector-group',
            },
            domElement(
              'label',
              {
                className: 'vjs-fta-inspector-label',
              },
              'Label: ',
            ),
            domElement('input', {
              type: 'text',
              className: 'vjs-fta-inspector-input',
              'vjs-att': 'label',
              'vjs-focus': 'true',
            }),
          ),
          (current.type === 'basic-event' ||
            current.type === 'undeveloped-event' ||
            current.type === 'external-event') &&
            domElement(
              'div',
              {
                className: 'vjs-fta-inspector-group',
              },
              domElement(
                'label',
                {
                  className: 'vjs-fta-inspector-label',
                },
                'Probability (0-1): ',
              ),
              domElement('input', {
                type: 'number',
                className: 'vjs-fta-inspector-input',
                step: '0.01',
                min: '0',
                max: '1',
                'vjs-att': 'probability',
                'vjs-datatype': 'float',
              }),
            ),
          current.type === 'voting-gate' &&
            domElement(
              'div',
              {
                className: 'vjs-fta-inspector-group',
              },
              domElement(
                'label',
                {
                  className: 'vjs-fta-inspector-label',
                },
                'Threshold (k of n): ',
              ),
              domElement('input', {
                type: 'number',
                className: 'vjs-fta-inspector-input',
                step: '1',
                min: '1',
                'vjs-att': 'k',
                'vjs-datatype': 'integer',
              }),
            ),
        ],
        domElement(
          'div',
          {
            className: 'vjs-fta-inspector-footer',
          },
          'ID: ',
          current.getFullId(),
          domElement('br', {}),
          'Type: ',
          current.type,
        ),
      )
    },
  )
}
export default Inspector
