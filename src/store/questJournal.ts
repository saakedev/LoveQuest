import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type QuestKind = 'daily' | 'weekly' | 'event';

export interface StartedQuest {
  questId: string;
  title: string;
  kind: QuestKind;
  startedAt: string;
}

export interface CompletedQuest extends StartedQuest {
  completedAt: string;
  coins: number;
  fileCount: number;
  submissionId?: string;
}

interface QuestJournalState {
  started: Record<string, StartedQuest>;
  completed: Record<string, CompletedQuest>;
  startQuest: (quest: { id: string; title: string; kind: QuestKind }) => void;
  completeQuest: (entry: Omit<CompletedQuest, 'startedAt' | 'completedAt'> & { completedAt?: string }) => void;
}

/** Works out whether a quest came from the daily, weekly or event board. */
export function questKind(quest: { id?: string; type?: string; questType?: string }): QuestKind {
  const hint = `${quest.questType ?? ''} ${quest.type ?? ''} ${quest.id ?? ''}`.toLowerCase();
  if (hint.includes('weekly')) return 'weekly';
  if (hint.includes('daily')) return 'daily';
  if (/mega|event|birthday|anniversary|christmas|new-year/.test(hint)) return 'event';
  return 'daily';
}

/** Coin caps per board, matching what the quest boards promise. */
export const COIN_CAP: Record<QuestKind, number> = { daily: 10, weekly: 20, event: 50 };

/**
 * Before this journal existed, a finished quest only left a
 * `quest_submission_<id>` backup in localStorage. Read those once so
 * earlier progress still counts.
 */
function importLegacySubmissions(): Record<string, CompletedQuest> {
  const imported: Record<string, CompletedQuest> = {};
  if (typeof localStorage === 'undefined') return imported;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith('quest_submission_')) continue;
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? '');
      const questId = saved.questId ?? key.slice('quest_submission_'.length);
      const when = saved.submittedAt ?? new Date(0).toISOString();
      imported[questId] = {
        questId,
        title: saved.questTitle ?? 'Quest',
        kind: questKind({ id: questId }),
        startedAt: when,
        completedAt: when,
        coins: 0,
        fileCount: saved.fileCount ?? 0,
        submissionId: saved.serverSubmissionId,
      };
    } catch {
      // A damaged backup only means that one quest is not listed.
    }
  }
  return imported;
}

export const useQuestJournal = create<QuestJournalState>()(
  persist(
    (set) => ({
      started: {},
      completed: importLegacySubmissions(),
      startQuest: ({ id, title, kind }) =>
        set((state) =>
          state.started[id] || state.completed[id]
            ? state
            : { started: { ...state.started, [id]: { questId: id, title, kind, startedAt: new Date().toISOString() } } }
        ),
      completeQuest: (entry) =>
        set((state) => {
          if (state.completed[entry.questId]) return state;
          const started = state.started[entry.questId];
          const completedAt = entry.completedAt ?? new Date().toISOString();
          const { [entry.questId]: _done, ...stillOpen } = state.started;
          return {
            started: stillOpen,
            completed: {
              ...state.completed,
              [entry.questId]: { ...entry, startedAt: started?.startedAt ?? completedAt, completedAt },
            },
          };
        }),
    }),
    {
      name: 'lovequest-quest-journal',
      version: 1,
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<QuestJournalState>;
        return {
          ...current,
          started: saved.started ?? current.started,
          // Keep legacy imports that the saved journal does not know about yet.
          completed: { ...current.completed, ...(saved.completed ?? {}) },
        };
      },
    }
  )
);

/** Completed quests, oldest first. */
export function completedList(completed: Record<string, CompletedQuest>): CompletedQuest[] {
  return Object.values(completed).sort((a, b) => a.completedAt.localeCompare(b.completedAt));
}

/** Started but unfinished quests, newest first. */
export function openList(started: Record<string, StartedQuest>): StartedQuest[] {
  return Object.values(started).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}
