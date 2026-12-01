import { useRef, useState } from 'preact/hooks';
import { calendarImport, type ParsedEvent } from '../capture/ics.ts';
import { toLocal } from '../domain/time.ts';
import { LIMITS } from '../storage/backup.ts';
import { planMissing, type AddMissingResult } from '../storage/repository.ts';

const MAX_FILE_BYTES = 1_000_000;

export function CalendarImport({ userZone, itemIds, onImport }: { userZone: string; itemIds: string[]; onImport: (events: ParsedEvent[]) => Promise<AddMissingResult> }) {
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof calendarImport>> | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const plan = preview && planMissing(itemIds, preview.events);

  const pick = async (event: Event) => {
    const field = event.currentTarget as HTMLInputElement;
    const file = field.files?.[0];
    field.value = '';
    if (!file) return;
    setPreview(null);
    setMessage('');
    if (file.size > MAX_FILE_BYTES) {
      setMessage('Choose a calendar file smaller than 1 MB.');
      return;
    }
    setBusy(true);
    try {
      const result = await calendarImport(await file.text(), userZone);
      if (result.events.length) setPreview(result);
      else if (result.methodSkipped) {
        setMessage(result.methodSkipped.cancelled && !result.methodSkipped.unsupported
          ? 'This file cancels events. No deadlines were added.'
          : 'This calendar file uses an unsupported scheduling method. No deadlines were added.');
      } else setMessage('No supported calendar events found. Choose an .ics file with one-off UTC or all-day events.');
    } catch {
      setMessage('Could not read that calendar file.');
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    if (!preview || busy) return;
    setBusy(true);
    try {
      const { added, existing, overCapacity } = await onImport(preview.events);
      const overflow = overCapacity ? ` ${overCapacity} skipped because the graveyard is full.` : '';
      setMessage(`Added ${added} deadline${added === 1 ? '' : 's'}. ${existing} already in this graveyard.${overflow}`);
      setPreview(null);
    } catch {
      setMessage('Could not save the calendar deadlines to this browser.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <p class="hint">Bring in one-off UTC or all-day events from an .ics file. Existing deadlines are never replaced.</p>
      <label class="btn file-button">
        Preview calendar file (.ics)
        <input ref={input} type="file" accept="text/calendar,.ics" class="visually-hidden" disabled={busy} onChange={(event) => void pick(event)} />
      </label>
      {preview && plan ? (
        <div class="confirm" role="group" aria-label="Calendar import preview">
          <p>Supported events: {preview.events.length}. Skipped as unsupported or duplicate: {preview.skipped}.</p>
          {preview.methodSkipped?.cancelled ? <p>Skipped from cancellation calendars: {preview.methodSkipped.cancelled}.</p> : null}
          {preview.methodSkipped?.unsupported ? <p>Skipped from calendars with unsupported scheduling methods: {preview.methodSkipped.unsupported}.</p> : null}
          <p>New deadlines that fit: {plan.added}. Already in this graveyard: {plan.existing}.</p>
          {plan.overCapacity ? <p>{plan.overCapacity} will not be added: the graveyard holds at most {LIMITS.items.toLocaleString('en-US')} deadlines.</p> : null}
          <ul>
            {preview.events.slice(0, 5).map((event) => {
              const local = toLocal(event.dueAt, event.zone);
              return <li key={event.id}>{event.title} — {local.date}{event.dateOnly ? ' (all day)' : ` ${local.time}`} · {event.zone}</li>;
            })}
          </ul>
          {preview.events.length > 5 ? <p>And {preview.events.length - 5} more.</p> : null}
          <div class="panel-actions">
            <button type="button" class="btn btn-primary" disabled={busy || (plan.overCapacity > 0 && plan.added === 0)} onClick={() => void confirm()}>Add calendar deadlines</button>
            <button type="button" class="btn" disabled={busy} onClick={() => { setPreview(null); input.current?.focus(); }}>Cancel calendar import</button>
          </div>
        </div>
      ) : null}
      <p role="status" class="hint">{message}</p>
    </>
  );
}
