import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { ArrowLeft, Upload, Send, Gift, FileText, Film, Mic, X, RotateCw, AlertCircle, Check } from 'lucide-react';
import { useCurrencyStore } from '@/store/currencyStore';
import { useQuestJournal, questKind, COIN_CAP, QuestKind } from '@/store/questJournal';
import { questSubmissionService } from '@/services/questSubmissionService';
import { EventProgressionManager, type SpecialDayKind } from '@/utils/eventProgressionManager';
import { checkFiles, formatSize, MAX_FILES, MAX_FILE_MB } from '@/utils/uploadRules';
import { Seal } from '@/components/ui/seal';

interface Quest {
  id: string;
  title: string;
  description: string;
  question: string;
  hints: string[];
  coins: number;
  kind: QuestKind;
  /** Mega event occurrence this quest was made for, e.g. 'christmas-2026'. */
  eventId?: string;
}

type Phase = 'idle' | 'sending' | 'failed';

// Quest id marker -> special day kind, for quests saved without an eventId.
const EVENT_KINDS: [string, SpecialDayKind][] = [
  ['birthday', 'birthday'],
  ['anniversary', 'anniversary'],
  ['christmas', 'christmas'],
  ['new-year', 'new-year'],
];

function loadQuest(questId: string): Quest | null {
  try {
    const saved = JSON.parse(localStorage.getItem(`quest_${questId}`) ?? 'null');
    if (!saved) return null;
    const kind = questKind(saved);
    return {
      id: saved.id ?? questId,
      title: saved.title ?? 'Quest',
      description: saved.description ?? '',
      question: saved.question ?? '',
      hints: Array.isArray(saved.hints) ? saved.hints : [],
      coins: Math.min(saved.base_coins || saved.baseCoins || COIN_CAP[kind], COIN_CAP[kind]),
      kind,
      eventId: typeof saved.eventId === 'string' ? saved.eventId : undefined,
    };
  } catch {
    return null;
  }
}

function FileIcon({ file }: { file: File }) {
  if (file.type.startsWith('video/')) return <Film size={18} aria-hidden />;
  if (file.type.startsWith('audio/')) return <Mic size={18} aria-hidden />;
  return <FileText size={18} aria-hidden />;
}

const QuestCompletion = () => {
  const { questId = '' } = useParams();
  const navigate = useNavigate();
  const earnCoins = useCurrencyStore((s) => s.earnCoins);
  const startQuest = useQuestJournal((s) => s.startQuest);
  const completeQuest = useQuestJournal((s) => s.completeQuest);
  const finished = useQuestJournal((s) => s.completed[questId]);

  const quest = useMemo(() => loadQuest(questId), [questId]);
  const draftKey = `quest_draft_${questId}`;
  const [response, setResponse] = useState(() => localStorage.getItem(draftKey) ?? '');
  const [files, setFiles] = useState<File[]>([]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState('');

  // Remember that this quest was opened, so it can be picked up again later.
  useEffect(() => {
    if (quest) startQuest({ id: quest.id, title: quest.title, kind: quest.kind });
  }, [quest, startQuest]);

  // Keep the written answer if the page is closed or the send fails.
  useEffect(() => {
    if (finished) return;
    if (response) localStorage.setItem(draftKey, response);
    else localStorage.removeItem(draftKey);
  }, [response, draftKey, finished]);

  const previews = useMemo(
    () => files.map((file) => (file.type.startsWith('image/') ? URL.createObjectURL(file) : null)),
    [files]
  );
  useEffect(() => () => previews.forEach((url) => url && URL.revokeObjectURL(url)), [previews]);

  // Warn before leaving while files are still uploading.
  useEffect(() => {
    if (phase !== 'sending') return;
    const hold = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', hold);
    return () => window.removeEventListener('beforeunload', hold);
  }, [phase]);

  const addFiles = (picked: File[]) => {
    const { accepted, rejected } = checkFiles(picked, files.length);
    if (accepted.length) setFiles((prev) => [...prev, ...accepted]);
    if (rejected.length) {
      toast.error(rejected.length === 1 ? "That file can't be added" : `${rejected.length} files can't be added`, {
        description: rejected.map((r) => `${r.name} ${r.reason}`).join('. '),
      });
    }
  };

  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  const sending = phase === 'sending';
  const canSend = (response.trim().length > 0 || files.length > 0) && !sending;

  const handleSubmit = async () => {
    if (!quest || !canSend) return;
    setPhase('sending');
    setError('');

    const result: { success: boolean; submissionId?: string; error?: string } = await questSubmissionService
      .submitQuestResponse(
        quest.id,
        quest.title,
        quest.kind === 'event' ? 'special_event' : quest.kind,
        response.trim(),
        files.length ? files : undefined
      )
      .catch((err: unknown) => ({ success: false, error: err instanceof Error ? err.message : String(err) }));

    if (!result.success) {
      setError(result.error || 'The answer could not be sent.');
      setPhase('failed');
      toast.error("Your answer didn't send", {
        description: 'Your words and files are still here.',
        action: { label: 'Try again', onClick: () => retry.current() },
      });
      return;
    }

    localStorage.setItem(
      `quest_submission_${quest.id}`,
      JSON.stringify({
        questId: quest.id,
        questTitle: quest.title,
        userAnswer: response.trim(),
        submittedAt: new Date().toISOString(),
        fileCount: files.length,
        serverSubmissionId: result.submissionId,
      })
    );
    localStorage.removeItem(draftKey);

    earnCoins(quest.coins, quest.title, 'Quest completed');
    completeQuest({
      questId: quest.id,
      title: quest.title,
      kind: quest.kind,
      coins: quest.coins,
      fileCount: files.length,
      submissionId: result.submissionId,
    });
    if (quest.eventId) {
      EventProgressionManager.completeEvent(quest.eventId);
    } else {
      const event = EVENT_KINDS.find(([marker]) => quest.id.includes(marker));
      if (event) EventProgressionManager.completeActiveEvent(event[1]);
    }

    setPhase('idle');
    setFiles([]);
    toast.success(`Quest complete: +${quest.coins} coins`);
  };
  const retry = useRef(handleSubmit);
  retry.current = handleSubmit;

  if (!quest) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <h2 className="text-2xl font-semibold text-foreground mb-2">Quest not found</h2>
          <p className="text-muted-foreground mb-6">
            Quests are kept on the device they were started on. Open the quest board to start one here.
          </p>
          <button
            onClick={() => navigate('/quests')}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Back to Quests
          </button>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          className="bg-card rounded-2xl p-8 max-w-2xl w-full text-center shadow-xl"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <Seal icon={Check} size="lg" tone="success" className="mb-4" />
          <h2 className="text-3xl font-semibold text-foreground mb-4">Quest completed</h2>
          <p className="text-muted-foreground mb-6">
            Happy Birthday, princess! Your response has been submitted and you've earned your reward!
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            {quest.title} · sent {new Date(finished.completedAt).toLocaleString()}
            {finished.fileCount > 0 && ` with ${finished.fileCount} file${finished.fileCount === 1 ? '' : 's'}`}
          </p>

          {finished.coins > 0 && (
            <div className="flex items-center justify-center gap-2 text-foreground bg-accent border border-border rounded-xl p-4 mb-6">
              <Gift size={22} aria-hidden />
              <span className="text-xl font-bold">+{finished.coins} coins</span>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => navigate('/quests')}
              className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-medium hover:bg-primary/90 transition-colors"
            >
              Back to Quests
            </button>
            <button
              onClick={() => navigate('/store')}
              className="w-full bg-card text-muted-foreground border border-border py-3 rounded-xl font-medium hover:bg-accent transition-colors"
            >
              Visit Store
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/quests')}
            className="p-2 rounded-lg bg-card/80 hover:bg-card transition-colors"
            aria-label="Back to quests"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Quest Completion</h1>
            <p className="text-muted-foreground text-sm">Answer in words, photos or both</p>
          </div>
        </div>

        <div className="bg-card/90 rounded-2xl p-6 mb-6 shadow-lg">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">{quest.title}</h2>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Gift size={18} aria-hidden />
              <span className="font-semibold">{quest.coins} coins reward</span>
            </div>
          </div>

          <div className="space-y-4">
            {quest.description && (
              <div className="bg-accent rounded-xl p-4 border border-border">
                <h3 className="font-semibold text-foreground mb-2">Description</h3>
                <p className="text-foreground text-sm">{quest.description}</p>
              </div>
            )}
            <div className="bg-accent rounded-xl p-4 border border-border">
              <h3 className="font-semibold text-foreground mb-2">Your Quest</h3>
              <p className="text-foreground">{quest.question}</p>
            </div>
            {quest.hints.length > 0 && (
              <div className="bg-accent rounded-xl p-4 border border-border">
                <h3 className="font-semibold text-foreground mb-2">Hints</h3>
                <ul className="list-disc pl-5 space-y-1 text-foreground text-sm">
                  {quest.hints.map((hint, index) => (
                    <li key={index}>{hint}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="bg-card/90 rounded-2xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-foreground mb-4">Your Response</h3>

          <label htmlFor="quest-answer" className="block text-sm font-medium text-foreground mb-2">
            Text Response
          </label>
          <textarea
            id="quest-answer"
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            disabled={sending}
            placeholder="Share your thoughts, describe your creation, or tell me about your experience..."
            className="w-full h-32 p-4 border border-border rounded-xl resize-y focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-60"
          />
          <p className="text-xs text-muted-foreground mt-1 mb-6">Saved on this device as you type.</p>

          <div className="mb-6">
            <span className="block text-sm font-medium text-foreground mb-2">Photos and files</span>
            <input
              type="file"
              multiple
              accept="image/*,video/*,audio/*,application/pdf,text/plain"
              onChange={(e) => {
                addFiles(Array.from(e.target.files ?? []));
                e.target.value = '';
              }}
              className="sr-only"
              id="file-upload"
              disabled={sending || files.length >= MAX_FILES}
            />
            <label
              htmlFor="file-upload"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!sending) addFiles(Array.from(e.dataTransfer.files));
              }}
              className={`block border-2 border-dashed border-border rounded-xl p-6 text-center transition-colors focus-within:ring-2 focus-within:ring-ring ${
                sending || files.length >= MAX_FILES ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:border-primary'
              }`}
            >
              <Upload size={28} className="mx-auto text-primary mb-2" aria-hidden />
              <span className="block text-foreground font-medium">Add photos, videos, voice notes or PDFs</span>
              <span className="block text-muted-foreground text-sm mt-1">
                Up to {MAX_FILES} files, {MAX_FILE_MB} MB each
              </span>
            </label>

            {files.length > 0 && (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {files.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="flex items-center gap-3 bg-accent p-2 rounded-lg border border-border"
                  >
                    {previews[index] ? (
                      <img src={previews[index]!} alt="" className="w-12 h-12 rounded-md object-cover flex-shrink-0" />
                    ) : (
                      <span className="w-12 h-12 rounded-md bg-muted text-foreground flex items-center justify-center flex-shrink-0">
                        <FileIcon file={file} />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-foreground truncate">{file.name}</span>
                      <span className="block text-xs text-muted-foreground">{formatSize(file.size)}</span>
                    </span>
                    <button
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}
                      disabled={sending}
                      className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-40"
                      aria-label={`Remove ${file.name}`}
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {sending && (
            <div className="mb-6" role="status" aria-live="polite">
              <p className="text-sm text-foreground mb-2">
                {files.length
                  ? `Uploading ${files.length} file${files.length === 1 ? '' : 's'} (${formatSize(totalSize)}) and saving your answer…`
                  : 'Saving your answer…'}
              </p>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full w-1/3 rounded-full bg-accent0"
                  animate={{ x: ['-100%', '300%'] }}
                  transition={{ duration: 1.2, ease: 'easeInOut', repeat: Infinity }}
                />
              </div>
            </div>
          )}

          {phase === 'failed' && (
            <div className="mb-6 flex gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-destructive" role="alert">
              <AlertCircle size={20} className="flex-shrink-0 mt-0.5" aria-hidden />
              <div className="flex-1 min-w-0">
                <p className="font-medium">Your answer didn't send.</p>
                <p className="text-sm mt-1 break-words">Your words and files are still here. {error}</p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/quests')}
              disabled={sending}
              className="flex-1 bg-muted text-foreground py-3 rounded-xl font-medium hover:bg-muted/80 transition-colors disabled:opacity-50"
            >
              Finish later
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canSend}
              className="flex-1 bg-primary text-primary-foreground py-3 rounded-xl font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="flex items-center justify-center gap-2">
                {sending ? (
                  <>
                    <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" aria-hidden />
                    Sending…
                  </>
                ) : phase === 'failed' ? (
                  <>
                    <RotateCw size={18} aria-hidden />
                    Try again
                  </>
                ) : (
                  <>
                    <Send size={18} aria-hidden />
                    Complete Quest
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestCompletion;
