import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Clock } from 'lucide-react';
import { QuestTimingManager } from '@/utils/questTimingManager';

type DailyStatus = ReturnType<typeof QuestTimingManager.canGenerateQuest>;

const pad = (n: number) => String(n).padStart(2, '0');

function formatCountdown({ days, hours, minutes, seconds }: DailyStatus['timeUntilNext']) {
  const clock = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return days > 0 ? `${days}d ${clock}` : clock;
}

/**
 * Home's hero: today's quest, with a live countdown to the next one when
 * today's is not open. Reads the same Jakarta quest clock as the Quests page.
 */
export function TodaysQuestCard({ completedCount }: { completedCount: number }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<DailyStatus>(() => QuestTimingManager.canGenerateQuest('daily'));

  useEffect(() => {
    const tick = () => setStatus(QuestTimingManager.canGenerateQuest('daily'));
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const ready = status.canGenerate;

  return (
    <section
      aria-labelledby="todays-quest-heading"
      className="relative overflow-hidden rounded-2xl border border-border bg-card page-shadow"
    >
      <div className="absolute inset-y-0 left-0 w-1.5 bg-primary" aria-hidden="true" />
      <div className="p-6 pl-8 sm:p-8 sm:pl-10">
        <p className="text-eyebrow uppercase font-semibold text-primary">Today's quest</p>
        <h2 id="todays-quest-heading" className="mt-2 text-title text-foreground">
          {ready ? 'Your daily quest is ready' : 'The next quest opens soon'}
        </h2>

        {ready ? (
          <p className="mt-3 max-w-prose text-muted-foreground">
            Open it on the Quests page. You have {status.maxRegenerations - status.regenerationsUsed} of{' '}
            {status.maxRegenerations} draws left today.
          </p>
        ) : (
          <div className="mt-4 flex items-center gap-3">
            <Clock className="h-5 w-5 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
            <p className="text-muted-foreground">
              Opens in{' '}
              <span className="font-semibold tabular-nums text-foreground" aria-live="off">
                {formatCountdown(status.timeUntilNext)}
              </span>
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="button"
            onClick={() => navigate('/quests')}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {ready ? 'Start the quest' : 'See all quests'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          {completedCount > 0 && (
            <span className="inline-flex items-center gap-1.5 text-sm text-success">
              <Check className="h-4 w-4" aria-hidden="true" />
              {completedCount} {completedCount === 1 ? 'quest' : 'quests'} completed
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
