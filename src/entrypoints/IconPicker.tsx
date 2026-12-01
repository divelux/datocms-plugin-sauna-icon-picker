import type { RenderFieldExtensionCtx } from 'datocms-plugin-sdk';
import { Button, Canvas, TextInput } from 'datocms-react-ui';
import { useMemo, useState } from 'react';
import { findIcon, readIconName, searchIcons, toFieldValue } from '../lib/value';
import { ICONS } from '../icons.generated';
import s from './IconPicker.module.css';

type Props = {
  ctx: RenderFieldExtensionCtx;
};

function getPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((o, key) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[key] : undefined), obj);
}

export function Svg({ markup }: { markup: string }) {
  // The markup comes from the bundled sauna-icons set (checked at build time), never from the field.
  return <span className={s.svg} dangerouslySetInnerHTML={{ __html: markup }} />;
}

export default function IconPicker({ ctx }: Props) {
  const fieldType = ctx.field.attributes.field_type;
  const raw = getPath(ctx.formValues, ctx.fieldPath);
  const selectedName = readIconName(raw, fieldType);
  const selected = findIcon(selectedName);
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchIcons(query), [query]);
  const disabled = ctx.disabled;

  function choose(name: string | null) {
    if (disabled) return;
    const icon = name ? findIcon(name) ?? null : null;
    ctx.setFieldValue(ctx.fieldPath, toFieldValue(icon, fieldType));
  }

  return (
    <Canvas ctx={ctx}>
      <div className={s.current}>
        {selected ? (
          <>
            <span className={s.currentIcon}>
              <Svg markup={selected.svg} />
            </span>
            <span className={s.currentText}>
              <strong>{selected.title}</strong> <code className={s.code}>{selected.name}</code>
            </span>
            <Button type="button" buttonSize="xxs" buttonType="muted" disabled={disabled} onClick={() => choose(null)}>
              Clear
            </Button>
          </>
        ) : selectedName ? (
          <>
            <span className={s.currentText}>
              Unknown icon <code className={s.code}>{selectedName}</code>. Pick one below to replace it.
            </span>
            <Button type="button" buttonSize="xxs" buttonType="muted" disabled={disabled} onClick={() => choose(null)}>
              Clear
            </Button>
          </>
        ) : (
          <span className={s.currentText}>No icon selected.</span>
        )}
      </div>

      <TextInput
        id={`${ctx.fieldPath}-icon-search`}
        type="search"
        value={query}
        placeholder={`Search ${ICONS.length} icons: stove, steam, cold...`}
        aria-label="Search icons"
        onChange={(v) => setQuery(v)}
      />

      {results.length > 0 ? (
        <div className={s.grid} role="listbox" aria-label="Sauna icons">
          {results.map((icon) => {
            const isSelected = icon.name === selected?.name;
            return (
              <button
                key={icon.name}
                type="button"
                role="option"
                aria-selected={isSelected}
                aria-label={icon.title}
                title={`${icon.title} (${icon.name})`}
                className={isSelected ? `${s.cell} ${s.selected}` : s.cell}
                disabled={disabled}
                onClick={() => choose(icon.name)}
              >
                <Svg markup={icon.svg} />
              </button>
            );
          })}
        </div>
      ) : (
        <p className={s.empty}>No icon matches “{query}”.</p>
      )}

      <p className={s.credit}>Icons: Sauna &amp; Banya Icon Set by DIVELUX, CC BY 4.0.</p>
    </Canvas>
  );
}
