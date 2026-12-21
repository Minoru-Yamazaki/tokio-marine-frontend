import { mount } from '@vue/test-utils';
import {
  Quasar,
  Dialog,
  Notify,
  QBanner,
  QBtn,
  QCard,
  QCardSection,
  QDate,
  QForm,
  QTable,
  QTd,
  QIcon,
  QInput,
  QItem,
  QItemLabel,
  QItemSection,
  QList,
  QPopupProxy,
  QSeparator,
  QSpinner,
  ClosePopup,
} from 'quasar';
// Componentes Quasar utilizados pelos componentes testados.
const quasarComponents = {
  QBanner,
  QBtn,
  QCard,
  QCardSection,
  QDate,
  QForm,
  QTable,
  QTd,
  QIcon,
  QInput,
  QItem,
  QItemLabel,
  QItemSection,
  QList,
  QPopupProxy,
  QSeparator,
  QSpinner,
};

/**
 * Monta componentes Vue com o plugin Quasar instalado, incluindo os plugins
 * Dialog e Notify e o registro global dos componentes Q* utilizados nos testes.
 */
export function mountWithQuasar(
  component: Parameters<typeof mount>[0],
  options: Parameters<typeof mount>[1] = {},
) {
  return mount(component, {
    ...options,
    global: {
      ...options.global,
      components: {
        ...quasarComponents,
        ...options.global?.components,
      },
      directives: {
        ClosePopup,
      },
      plugins: [...(options.global?.plugins ?? []), [Quasar, { plugins: { Dialog, Notify } }]],
    },
  });
}
