import { useMemo } from 'react';
import { motion } from 'motion/react';
import { Camera, Flower2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuestJournal, QuestKind } from '@/store/questJournal';
import { useMemoryAlbum, useStoredPhoto } from '@/store/memoryAlbum';

interface TimelineMemory {
  id: string;
  title: string;
  date: string;
  description: string;
  image: string;
  isSpecial?: boolean;
  emotion: string;
}

// Personalized memories for Kat - based on LDR relationship and her preferences
const memories: TimelineMemory[] = [
  {
    id: '1',
    title: 'When We First Met Online',
    date: 'October 16, 2023',
    description: 'The day that changed everything. Your first message made my heart skip, and I knew you were special, princess.',
    image: 'https://images.unsplash.com/photo-1516387938699-a93567ec168e?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '💕'
  },
  {
    id: '2',
    title: 'First Video Call',
    date: 'October 25, 2023',
    description: 'Seeing your beautiful face for the first time. You were so shy and cute, my heart melted instantly, sweetheart.',
    image: 'https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?w=400&h=300&fit=crop',
    emotion: '📱'
  },
  {
    id: '3',
    title: 'First "I Love You"',
    date: 'December 8, 2023',
    description: 'The moment you whispered those three words through the screen. Distance meant nothing when love felt this real.',
    image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '❤️'
  },
  {
    id: '4',
    title: 'First Visit to Indonesia',
    date: 'February 14, 2024',
    description: 'Finally holding you in my arms. Your perfume, your soft skin, your nervous giggles - everything was perfect, angel.',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '✈️'
  },
  {
    id: '5',
    title: 'Phuket Adventures',
    date: 'March 20, 2024',
    description: 'Beach walks, sunset kisses, and you in that pink dress. You said you felt like a princess, and you looked like one too.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '🏖️'
  },
  {
    id: '6',
    title: 'Minecraft World Building',
    date: 'April 15, 2024',
    description: 'Building our dream house together in pixels. You made it so cozy and pink, just like you make everything better, bunny.',
    image: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=400&h=300&fit=crop',
    emotion: '🏠'
  },
  {
    id: '7',
    title: 'Late Night Voice Messages',
    date: 'May 10, 2024',
    description: 'Your sleepy voice saying goodnight across timezones. Those voice notes became my favorite lullabies, kitten.',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop',
    emotion: '🌙'
  },
  {
    id: '8',
    title: 'Your Graduation Day',
    date: 'June 22, 2024',
    description: 'So proud of my smart, beautiful girl. Even through the screen, your smile lit up my whole world, sunshine.',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '🎓'
  },
  {
    id: '9',
    title: 'Planning Our Future',
    date: 'July 30, 2024',
    description: 'Talking about our cats and dogs, our cozy home, growing old together. Every dream includes you, pretty baby.',
    image: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '🏡'
  },
  {
    id: '10',
    title: 'Your Birthday Surprise',
    date: 'August 12, 2025',
    description: 'The day I get to celebrate the most amazing girl in the world. This whole site is my love letter to you, my princess. Happy Birthday! 🎂',
    image: 'https://images.unsplash.com/photo-1464207687429-7505649dae38?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '🎂'
  }
];

type StoryEntry =
  | { type: 'quest'; id: string; title: string; when: number; kind: QuestKind; coins: number }
  | { type: 'memory'; id: string; title: string; when: number; note: string };

const QUEST_LABEL: Record<QuestKind, string> = { daily: 'Daily quest', weekly: 'Weekly quest', event: 'Special event' };

function MemoryThumb({ id, title }: { id: string; title: string }) {
  const url = useStoredPhoto(id);
  return url ? (
    <img src={url} alt={title} className="w-full max-h-64 object-cover rounded-xl mb-3" />
  ) : (
    <Skeleton className="w-full h-40 rounded-xl mb-3" aria-hidden />
  );
}

function SinceThen() {
  const completed = useQuestJournal(state => state.completed);
  const added = useMemoryAlbum(state => state.added);

  const entries = useMemo<StoryEntry[]>(() => {
    const quests: StoryEntry[] = Object.values(completed).map(q => ({
      type: 'quest',
      id: q.questId,
      title: q.title,
      when: Date.parse(q.completedAt),
      kind: q.kind,
      coins: q.coins
    }));
    const own: StoryEntry[] = added.map(m => {
      const [y, mo, d] = m.date.split('-').map(Number);
      return { type: 'memory', id: m.id, title: m.title, when: new Date(y, (mo || 1) - 1, d || 1).getTime(), note: m.note };
    });
    return [...quests, ...own].sort((a, b) => a.when - b.when);
  }, [completed, added]);

  return (
    <section aria-labelledby="since-then-heading" className="relative z-10 mt-16 bg-background py-4">
      <h2 id="since-then-heading" className="font-display text-3xl text-foreground text-center mb-2">
        Since then
      </h2>
      <p className="text-center text-muted-foreground mb-8">Quests you finish and memories you add, as they happen.</p>

      {entries.length === 0 ? (
        <div className="max-w-md mx-auto rounded-2xl border border-dashed border-border bg-card/60 p-6 text-center text-muted-foreground">
          Nothing here yet. Finish a quest or add a memory and it will appear on the timeline.
        </div>
      ) : (
        <ol className="relative max-w-xl mx-auto border-l-2 border-primary/20 pl-6 space-y-6">
          {entries.map(entry => (
            <li key={`${entry.type}-${entry.id}`} className="relative">
              <span
                className={`absolute -left-[33px] top-5 h-4 w-4 rounded-full border-4 border-background ${
                  entry.type === 'quest' ? 'bg-sage-deep' : 'bg-primary'
                }`}
                aria-hidden
              />
              <article className="bg-card rounded-2xl p-5 border border-border shadow-sm">
                {entry.type === 'memory' && <MemoryThumb id={entry.id} title={entry.title} />}
                <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  {entry.type === 'quest' ? <Flower2 size={14} aria-hidden /> : <Camera size={14} aria-hidden />}
                  {entry.type === 'quest' ? QUEST_LABEL[entry.kind] : 'Memory'}
                </p>
                <h3 className="font-display text-lg text-foreground">{entry.title}</h3>
                {entry.type === 'memory' && entry.note && (
                  <p className="font-display italic text-foreground/90 mt-1">{entry.note}</p>
                )}
                <p className="font-hand text-lg text-primary mt-1">
                  {new Date(entry.when).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                  {entry.type === 'quest' && entry.coins > 0 && (
                    <span className="font-sans text-sm text-muted-foreground"> · +{entry.coins} coins</span>
                  )}
                </p>
              </article>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

const Timeline = () => {
  return (
    <div className="min-h-screen pt-8 pb-8 px-4 bg-background">
      
      {/* ELEGANT HEADER WITH TEXT REVEAL */}
      <motion.div
        className="text-center mb-12 relative"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        
        <motion.h1 
          className="font-display text-4xl md:text-5xl text-foreground mb-4 relative z-10"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 1, type: "spring" }}
        >
          Our Love Story
        </motion.h1>
        <motion.p 
          className="text-xl text-primary max-w-md mx-auto relative z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          Every moment captured, every memory treasured
        </motion.p>
      </motion.div>

      {/* PROPER TIMELINE - VERTICAL WITH LINE */}
      <div className="max-w-4xl mx-auto relative">
        
        {/* TIMELINE LINE */}
        <div className="absolute left-1/2 transform -translate-x-1/2 w-1 bg-primary/15 h-full opacity-30"></div>
        
        {/* TIMELINE ITEMS */}
        <div className="space-y-12">
          {memories.map((memory, index) => (
            <motion.div
              key={memory.id}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ 
                delay: index * 0.2,
                duration: 0.6,
                type: "spring",
                stiffness: 100
              }}
              className={`relative flex items-center ${
                index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'
              }`}
            >
              
              {/* TIMELINE DOT */}
              <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-primary rounded-full border-4 border-white shadow-lg z-10">
              </div>
              
              {/* MEMORY CARD */}
              <div className={`w-5/12 ${index % 2 === 0 ? 'pr-8' : 'pl-8'}`}>
                <div className={`bg-card/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-border hover:shadow-xl transition-all duration-300 hover:scale-105 ${
                  memory.isSpecial ? 'ring-2 ring-ring' : ''
                }`}>
                  
                  {/* Special badge - NO SPARKLES */}
                  {memory.isSpecial && (
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-lg">
                      {memory.emotion}
                    </div>
                  )}

                  {/* Image */}
                  <div className="relative mb-4 rounded-xl overflow-hidden">
                    <img
                      src={memory.image}
                      alt={memory.title}
                      className="w-full h-48 object-cover transition-transform duration-300 hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    
                    {/* Emotion overlay */}
                    <div className="absolute top-3 left-3 text-2xl bg-card/80 backdrop-blur-sm rounded-full w-10 h-10 flex items-center justify-center">
                      {memory.emotion}
                    </div>
                  </div>

                  {/* Content */}
                  <div>
                    <h3 className="font-display text-lg font-medium text-foreground mb-2">
                      {memory.title}
                    </h3>
                    
                    <p className="font-hand text-lg text-primary mb-3">
                      {memory.date}
                    </p>
                    
                    <p className="text-sm text-primary leading-relaxed">
                      {memory.description}
                    </p>
                  </div>

                  {/* Corner decoration */}
                  <div className="absolute bottom-4 right-4 text-primary opacity-30 text-sm">
                    💕
                  </div>
                </div>
              </div>
              
            </motion.div>
          ))}
        </div>

        <SinceThen />

        {/* ELEGANT ENDING */}
        <motion.div
          className="text-center mt-12 relative"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: memories.length * 0.2 + 1 }}
        >
          {/* Final timeline dot */}
          <div className="absolute left-1/2 transform -translate-x-1/2 w-6 h-6 bg-primary rounded-full border-4 border-white shadow-lg mb-8">
          </div>
          
          <div className="bg-accent rounded-3xl p-8 max-w-md mx-auto shadow-lg border border-border mt-12">
            <motion.div 
              className="font-hand text-2xl text-foreground mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              To be continued... 💕
            </motion.div>
            <div className="text-4xl text-primary" aria-hidden="true">
              ∞
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Timeline;