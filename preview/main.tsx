// Renders the real IconPicker component outside DatoCMS with a stand-in ctx, only to take docs/preview.png.
// Not part of the published plugin.
import 'datocms-react-ui/styles.css';
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import type { RenderFieldExtensionCtx } from 'datocms-plugin-sdk';
import IconPicker from '../src/entrypoints/IconPicker';

const tokens: Record<string, string> = {
  '--color--surface': '#ffffff',
  '--color--surface-hover': '#f4f4f4',
  '--color--surface-raised': '#ffffff',
  '--color--surface-muted': '#f7f7f7',
  '--color--ink': '#262626',
  '--color--ink-muted': '#6b6b6b',
  '--color--ink-subtle': '#8a8a8a',
  '--color--ink-placeholder': '#9a9a9a',
  '--color--border': '#dcdcdc',
  '--color--border-hover': '#b5b5b5',
  '--color--selected--surface': '#fff1ec',
  '--color--selected--border': '#ff7357',
  '--color--selected--ink': '#b23a1c',
  '--color--focus--outline': '#335eea',
  '--color--focus--border': '#335eea',
  '--color--disabled--surface': '#f0f0f0',
  '--color--disabled--ink': '#9a9a9a',
  '--color--primary--surface': '#ff7357',
  '--color--primary--ink': '#ffffff',
};

function Demo() {
  const [value, setValue] = useState<string | null>('sauna-stove');
  const ctx = {
    mode: 'renderFieldExtension',
    field: { attributes: { field_type: 'string', api_key: 'icon' } },
    fieldPath: 'icon',
    formValues: { icon: value },
    disabled: false,
    setFieldValue: (_path: string, v: unknown) => setValue(v as string | null),
    startAutoResizer() {},
    stopAutoResizer() {},
    bodyPadding: [0, 0, 0, 0],
    theme: {},
    cssDesignTokens: tokens,
  } as unknown as RenderFieldExtensionCtx;
  return <IconPicker ctx={ctx} />;
}

createRoot(document.getElementById('root')!).render(<Demo />);
