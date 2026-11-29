import type { Handover } from '../types';
import { fmtDay, fmtT } from '../lib/time';

export const HandoverCard = ({ handover: h, metaClass = 'small muted' }: { handover: Handover; metaClass?: string }) => (
  <div className="card">
    <div className={metaClass}>
      {fmtDay(h.time)} {fmtT(h.time)} · {h.shift} · {h.staff}
    </div>
    {h.text}
  </div>
);
