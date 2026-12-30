import { fireEvent, render, screen } from '@testing-library/react-native';

import type { ChatMessage } from '../types';
import { AssistantCard } from './assistant-card';

const reply = (meta: Partial<NonNullable<ChatMessage['meta']>>): ChatMessage => ({
  uuid: 'm-1',
  role: 'assistant',
  message: 'Stok **12** unit',
  meta: { type: null, suggestions: [], assumptions: [], exportable: false, ...meta },
  created_at: '2026-11-14T07:00:00Z',
  attachments: [],
});

it('offers the Excel download when the answer is exportable', async () => {
  const onExport = jest.fn();
  await render(<AssistantCard message={reply({ exportable: true })} onExport={onExport} />);

  await fireEvent.press(screen.getByRole('button', { name: 'Unduh Excel' }));

  expect(onExport).toHaveBeenCalled();
});

it('has no download when the answer is not exportable', async () => {
  await render(<AssistantCard message={reply({ exportable: false })} onExport={jest.fn()} />);

  expect(screen.queryByText('Unduh Excel')).toBeNull();
});

it('shows assumptions', async () => {
  await render(<AssistantCard message={reply({ assumptions: ['Periode bulan ini'] })} />);

  expect(screen.getByText('Periode bulan ini')).toBeTruthy();
});

const clarify = reply({
  type: 'clarify',
  suggestions: ['Penjualan Juni', 'Pencapaian target Juni'],
});

it('offers the options of a clarifying question and sends the picked one', async () => {
  const onChoose = jest.fn();
  await render(<AssistantCard message={clarify} onChoose={onChoose} />);

  expect(screen.getByRole('button', { name: 'Kirim jawaban' })).toBeDisabled();

  await fireEvent.press(screen.getByRole('radio', { name: 'Pencapaian target Juni' }));
  expect(screen.getByRole('radio', { name: 'Pencapaian target Juni' })).toBeChecked();
  expect(screen.getByRole('radio', { name: 'Penjualan Juni' })).not.toBeChecked();

  await fireEvent.press(screen.getByRole('button', { name: 'Kirim jawaban' }));

  expect(onChoose).toHaveBeenCalledWith('Pencapaian target Juni');
});

it('hides the options once the question is no longer open', async () => {
  await render(<AssistantCard message={clarify} />);

  expect(screen.queryByRole('radio')).toBeNull();
});

describe('suggestion chips', () => {
  const followUp = reply({
    type: 'data_query',
    suggestions: ['Bandingkan dengan bulan lalu', 'Tampilkan per cabang'],
  });

  it('offers follow-up questions and sends the tapped one as it is', async () => {
    const onChoose = jest.fn();
    await render(<AssistantCard message={followUp} onChoose={onChoose} />);

    expect(screen.getByText('Pertanyaan lanjutan')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Tampilkan per cabang' }));

    expect(onChoose).toHaveBeenCalledWith('Tampilkan per cabang');
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('shows examples of what can be asked when the AI could not answer', async () => {
    await render(
      <AssistantCard
        message={reply({ type: 'unanswerable', suggestions: ['Stok per gudang'] })}
        onChoose={jest.fn()}
      />,
    );

    expect(screen.getByText('Coba tanyakan:')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Stok per gudang' })).toBeTruthy();
  });

  it('shows no chips once the answer is no longer open', async () => {
    await render(<AssistantCard message={followUp} />);

    expect(screen.queryByText('Bandingkan dengan bulan lalu')).toBeNull();
    expect(screen.queryByText('Pertanyaan lanjutan')).toBeNull();
  });

  it('shows no chips when there are no suggestions', async () => {
    await render(<AssistantCard message={reply({ type: 'data_query' })} onChoose={jest.fn()} />);

    expect(screen.queryByText('Pertanyaan lanjutan')).toBeNull();
  });

  it('keeps the radio options of a clarifying question, not chips', async () => {
    await render(<AssistantCard message={clarify} onChoose={jest.fn()} />);

    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Penjualan Juni' })).toBeNull();
    expect(screen.queryByText('Pertanyaan lanjutan')).toBeNull();
  });
});

it('renders the reply text', async () => {
  await render(<AssistantCard message={reply({})} />);

  expect(screen.getByText('12')).toBeTruthy();
});
