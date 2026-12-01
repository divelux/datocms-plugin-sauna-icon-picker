import type { RenderConfigScreenCtx } from 'datocms-plugin-sdk';
import { Canvas } from 'datocms-react-ui';
import { ICONS } from '../icons.generated';
import { Svg } from './IconPicker';
import s from './ConfigScreen.module.css';

type Props = {
  ctx: RenderConfigScreenCtx;
};

export default function ConfigScreen({ ctx }: Props) {
  return (
    <Canvas ctx={ctx}>
      <p>This plugin has no global settings.</p>
      <p>
        To use it, open a model, edit a <strong>Single-line string</strong> or <strong>JSON</strong> field, go to the{' '}
        <strong>Presentation</strong> tab and choose <strong>Sauna icon picker</strong> as the field editor.
      </p>
      <ul>
        <li>A string field saves the icon name, for example <code>sauna-hat</code>.</li>
        <li>
          A JSON field saves <code>{'{ name, title, svg, set }'}</code>, so your front end can render the SVG
          without any other package.
        </li>
      </ul>
      <div className={s.strip} aria-hidden="true">
        {ICONS.map((icon) => (
          <Svg key={icon.name} markup={icon.svg} />
        ))}
      </div>
      <p className={s.muted}>
        {ICONS.length} icons from the Sauna &amp; Banya Icon Set by DIVELUX, licensed CC BY 4.0. Plugin code: MIT.
      </p>
    </Canvas>
  );
}
