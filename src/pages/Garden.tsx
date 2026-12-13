import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Flower, Flower2, Sprout, Target } from 'lucide-react';
import { Seal } from '@/components/ui/seal';
import { useQuestJournal, completedList, CompletedQuest, QuestKind } from '@/store/questJournal';
import { gardenPlots, gardenStats } from '@/utils/garden';

const BLOOM: Record<QuestKind, { icon: typeof Flower; color: string; label: string }> = {
  daily: { icon: Flower2, color: 'text-sage-deep', label: 'Daily quest' },
  weekly: { icon: Flower, color: 'text-primary', label: 'Weekly quest' },
  event: { icon: Flower, color: 'text-brass', label: 'Special event' },
};

const LoveGarden = () => {
  const navigate = useNavigate();
  const completed = useQuestJournal(state => state.completed);
  const blooms = useMemo(() => completedList(completed), [completed]);
  const plots = useMemo(() => gardenPlots(blooms), [blooms]);
  const stats = gardenStats(blooms);
  const [selected, setSelected] = useState<CompletedQuest | null>(null);
  const shown = selected ?? blooms[blooms.length - 1] ?? null;

  return (
    <div className="min-h-screen bg-background p-4 pb-8">
      <div className="text-center mb-8">
        <motion.h1
          className="font-display text-5xl md:text-6xl text-foreground mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Our Love Garden
        </motion.h1>
        <p className="text-primary text-lg max-w-md mx-auto">
          A beautiful garden where our love grows stronger every day, princess ✨
        </p>
      </div>

      <div className="max-w-2xl mx-auto">
        <dl className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-card rounded-xl p-4 text-center border border-border flex flex-col-reverse">
            <dt className="text-xs uppercase tracking-wider text-muted-foreground">Flowers</dt>
            <dd className="font-display text-2xl font-semibold tabular-nums text-foreground">{stats.total}</dd>
          </div>
          <div className="bg-card rounded-xl p-4 text-center border border-border flex flex-col-reverse">
            <dt className="text-xs uppercase tracking-wider text-muted-foreground">This week</dt>
            <dd className="font-display text-2xl font-semibold tabular-nums text-foreground">{stats.thisWeek}</dd>
          </div>
          <div className="bg-card rounded-xl p-4 text-center border border-border flex flex-col-reverse">
            <dt className="text-xs uppercase tracking-wider text-muted-foreground">Big blooms</dt>
            <dd className="font-display text-2xl font-semibold tabular-nums text-foreground">{stats.weekly + stats.event}</dd>
          </div>
        </dl>

        <section aria-labelledby="garden-bed-heading" className="rounded-3xl border border-border bg-sage/10 p-4 sm:p-6">
          <h2 id="garden-bed-heading" className="sr-only">Garden bed</h2>
          <ul className="grid grid-cols-4 gap-3">
            {plots.map((plot, index) => {
              if (!plot) {
                return (
                  <li
                    key={`empty-${index}`}
                    className="aspect-square rounded-2xl border border-dashed border-border bg-card/40"
                    aria-hidden
                  />
                );
              }
              const { icon: Icon, color, label } = BLOOM[plot.kind];
              const isShown = shown?.questId === plot.questId;
              return (
                <li key={plot.questId}>
                  <motion.button
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: Math.min(index, 12) * 0.03 }}
                    onClick={() => setSelected(plot)}
                    aria-pressed={isShown}
                    aria-label={`${plot.title}, ${label.toLowerCase()}, ${new Date(plot.completedAt).toLocaleDateString()}`}
                    className={`w-full aspect-square rounded-2xl border bg-card flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isShown ? 'border-primary' : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <Icon className={`h-8 w-8 sm:h-10 sm:w-10 ${color}`} strokeWidth={1.5} aria-hidden />
                  </motion.button>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 rounded-2xl bg-card border border-border p-4 min-h-[88px]" aria-live="polite">
            {shown ? (
              <>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">{BLOOM[shown.kind].label}</p>
                <p className="font-display text-lg text-foreground">{shown.title}</p>
                <p className="text-sm text-muted-foreground">
                  Planted{' '}
                  {new Date(shown.completedAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                  {shown.coins > 0 && ` · +${shown.coins} coins`}
                </p>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Sprout className="h-6 w-6 text-sage-deep flex-shrink-0" aria-hidden />
                <p className="text-sm text-muted-foreground">
                  The garden is ready. Finish your first quest to plant the first flower.
                </p>
              </div>
            )}
          </div>
        </section>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/quests')}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Target size={18} aria-hidden />
            {blooms.length ? 'Plant another flower' : 'Find a quest'}
          </button>
        </div>

        <div className="text-center mt-8">
          <div className="bg-accent rounded-2xl p-6 max-w-md mx-auto border border-border">
            <Seal icon={Flower2} size="sm" className="mb-3" />
            <p className="text-lg font-semibold text-foreground mb-2">Our Love Grows Here</p>
            <p className="text-sm text-muted-foreground">
              Every quest you finish plants a flower: a small one for a daily quest, a deep red one for a
              weekly adventure and a golden one for a special event. Tap a flower to see which quest it was.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoveGarden;
