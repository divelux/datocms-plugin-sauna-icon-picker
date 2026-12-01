import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { RenderFieldExtensionCtx } from 'datocms-plugin-sdk';
import { afterEach, describe, expect, it, vi } from 'vitest';
import IconPicker from '../src/entrypoints/IconPicker';

afterEach(cleanup);

function fakeCtx(fieldType: 'string' | 'json', value: unknown, disabled = false) {
  const ctx = {
    mode: 'renderFieldExtension',
    field: { attributes: { field_type: fieldType, api_key: 'icon' } },
    fieldPath: 'icon',
    formValues: { icon: value },
    disabled,
    setFieldValue: vi.fn(),
    startAutoResizer: vi.fn(),
    stopAutoResizer: vi.fn(),
    bodyPadding: [0, 0, 0, 0],
    theme: { primaryColor: 'rgb(255, 115, 87)', accentColor: 'rgb(51, 94, 234)' },
    cssDesignTokens: {},
  };
  return ctx as unknown as RenderFieldExtensionCtx & { setFieldValue: ReturnType<typeof vi.fn> };
}

describe('IconPicker', () => {
  it('shows all icons and the current one', () => {
    const ctx = fakeCtx('string', 'sauna-hat');
    render(<IconPicker ctx={ctx} />);
    expect(screen.getAllByRole('option')).toHaveLength(36);
    expect(screen.getByRole('option', { name: 'Sauna hat' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('sauna-hat')).toBeTruthy();
    expect(ctx.startAutoResizer).toHaveBeenCalled();
  });

  it('saves the icon name in a string field', () => {
    const ctx = fakeCtx('string', null);
    render(<IconPicker ctx={ctx} />);
    expect(screen.getByText('No icon selected.')).toBeTruthy();
    fireEvent.click(screen.getByRole('option', { name: 'Sauna stove with stones' }));
    expect(ctx.setFieldValue).toHaveBeenCalledWith('icon', 'sauna-stove');
  });

  it('saves a JSON string in a JSON field', () => {
    const ctx = fakeCtx('json', null);
    render(<IconPicker ctx={ctx} />);
    fireEvent.click(screen.getByRole('option', { name: 'Birch whisk' }));
    const [path, value] = ctx.setFieldValue.mock.calls[0]!;
    expect(path).toBe('icon');
    expect(JSON.parse(value as string)).toMatchObject({ name: 'birch-whisk', title: 'Birch whisk' });
  });

  it('filters by search', async () => {
    const ctx = fakeCtx('string', null);
    render(<IconPicker ctx={ctx} />);
    const box = screen.getByLabelText('Search icons');
    await act(async () => {
      fireEvent.change(box, { target: { value: 'kiuas' } });
    });
    expect(screen.getAllByRole('option').map((b) => b.getAttribute('aria-label'))).toEqual(['Sauna stove with stones']);
    await act(async () => {
      fireEvent.change(box, { target: { value: 'nothing-like-this' } });
    });
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByText(/No icon matches/)).toBeTruthy();
  });

  it('clears the field', () => {
    const ctx = fakeCtx('json', JSON.stringify({ name: 'towel' }));
    render(<IconPicker ctx={ctx} />);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(ctx.setFieldValue).toHaveBeenCalledWith('icon', null);
  });

  it('keeps an unknown value visible until replaced', () => {
    const ctx = fakeCtx('string', 'old-icon');
    render(<IconPicker ctx={ctx} />);
    expect(screen.getByText(/Unknown icon/)).toBeTruthy();
    expect(screen.getByText('old-icon')).toBeTruthy();
  });

  it('does nothing when the field is disabled', () => {
    const ctx = fakeCtx('string', null, true);
    render(<IconPicker ctx={ctx} />);
    const option = screen.getByRole('option', { name: 'Towel' });
    expect((option as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(option);
    expect(ctx.setFieldValue).not.toHaveBeenCalled();
  });
});
