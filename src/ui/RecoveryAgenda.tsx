import { useState } from 'preact/hooks';
import { toIcs } from '../capture/ics.ts';
import { weeklyRecovery } from '../domain/recovery-agenda.ts';
import { toLocal } from '../domain/time.ts';
import type { EpochMs, Item } from '../domain/types.ts';
import { downloadText } from './download.ts';
import { Modal } from './Modal.tsx';

export function RecoveryAgenda({ items, now, zone, onClose }: {
  items: Item[]; now: EpochMs; zone: string; onClose: () => void;
}) {
  const [selected, setSelected] = useState(new Set<string>());
  const days = weeklyRecovery(items, now, zone);
  const proposed = days.flatMap((day) => day.reviews).filter(({ original }) => selected.has(original.id));
  return (
    <Modal titleId="recovery-heading" onClose={onClose}>
      <h2 id="recovery-heading">Weekly recovery agenda</h2>
      <p class="hint">{days[0]?.date} to {days.at(-1)?.date} · {zone}</p>
      <p>Review one-off calendar deadlines you missed. Choose which to revisit. Exporting is optional and leaves the original deadlines unchanged.</p>
      {days.every((day) => day.reviews.length === 0) ? (
        <p class="hint">No unresolved missed calendar imports. To bring in deadlines, use Calendar import in Export and settings.</p>
      ) : days.filter((day) => day.reviews.length > 0).map((day) => (
        <section class="tools-section" key={day.date}>
          <h3><time dateTime={day.date}>{day.date}</time></h3>
          <ul>
            {day.reviews.map(({ original }) => {
              const local = toLocal(original.dueAt, original.zone);
              return (
              <li key={original.id}>
                <label>
                  <input type="checkbox" checked={selected.has(original.id)} onChange={(event) => {
                    const next = new Set(selected);
                    if (event.currentTarget.checked) next.add(original.id);
                    else next.delete(original.id);
                    setSelected(next);
                  }} /> {original.title}
                </label>
                <p class="hint">Original deadline: {local.date}{original.dateOnly ? ' (all day)' : ` ${local.time}`} · {original.zone}</p>
              </li>
              );
            })}
          </ul>
        </section>
      ))}
      <div class="panel-actions">
        <button class="btn btn-primary" type="button" disabled={proposed.length === 0}
          onClick={() => downloadText(`recovery-agenda-${days[0]?.date}.ics`, toIcs(proposed.map((row) => row.suggestion), now), 'text/calendar;charset=utf-8')}>
          Download selected agenda ({proposed.length})
        </button>
        <button class="btn" type="button" onClick={onClose}>Close agenda</button>
      </div>
    </Modal>
  );
}
