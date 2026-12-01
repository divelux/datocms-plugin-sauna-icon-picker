import { connect } from 'datocms-plugin-sdk';
import 'datocms-react-ui/styles.css';
import ConfigScreen from './entrypoints/ConfigScreen';
import IconPicker from './entrypoints/IconPicker';
import { FIELD_TYPES } from './lib/value';
import { render } from './utils/render';

const EXTENSION_ID = 'saunaIconPicker';

connect({
  renderConfigScreen(ctx) {
    return render(<ConfigScreen ctx={ctx} />);
  },
  manualFieldExtensions() {
    return [
      {
        id: EXTENSION_ID,
        name: 'Sauna icon picker',
        type: 'editor',
        fieldTypes: FIELD_TYPES,
      },
    ];
  },
  renderFieldExtension(fieldExtensionId, ctx) {
    if (fieldExtensionId === EXTENSION_ID) {
      return render(<IconPicker ctx={ctx} />);
    }
  },
});
