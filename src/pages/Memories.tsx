import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Heart, Calendar, Music, ImagePlus, Plus, Trash2, Camera } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { useMemoryAlbum, useStoredPhoto, MemoryCategory } from '@/store/memoryAlbum';
import { Seal } from '@/components/ui/seal';
import { Skeleton } from '@/components/ui/skeleton';

interface Memory {
  id: string;
  image: string;
  title: string;
  date: string;
  note: string;
  favorites: number;
  isFavorited: boolean;
  hasMusic?: boolean;
  category: 'date' | 'adventure' | 'everyday' | 'special';
}

// Personalized memories for Kat - LDR relationship focused
const memories: Memory[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?w=400&h=600&fit=crop',
    title: 'First Video Call',
    date: 'October 25, 2023',
    note: 'Your shy smile when you first turned on your camera, princess 📱',
    favorites: 25,
    isFavorited: true,
    category: 'special'
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=400&fit=crop',
    title: 'Airport Arrival',
    date: 'February 14, 2024',
    note: 'The moment I finally held you in my arms, sweetheart ✈️',
    favorites: 30,
    isFavorited: true,
    hasMusic: true,
    category: 'special'
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=500&fit=crop',
    title: 'Phuket Beach Walks',
    date: 'March 20, 2024',
    note: 'You in that pink dress, looking like the princess you are 🏖️',
    favorites: 28,
    isFavorited: true,
    category: 'date'
  },
  {
    id: '4',
    image: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=400&h=550&fit=crop',
    title: 'Building Our Minecraft Home',
    date: 'April 15, 2024',
    note: 'Making it cozy and pink, just like you make everything better, bunny 🏠',
    favorites: 22,
    isFavorited: true,
    category: 'everyday'
  },
  {
    id: '5',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=450&fit=crop',
    title: 'Late Night Voice Messages',
    date: 'May 10, 2024',
    note: 'Your sleepy voice saying goodnight across timezones, kitten 🌙',
    favorites: 35,
    isFavorited: true,
    hasMusic: true,
    category: 'everyday'
  },
  {
    id: '6',
    image: 'https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?w=400&h=350&fit=crop',
    title: 'Your Graduation Day',
    date: 'June 22, 2024',
    note: 'So proud of my smart, beautiful girl, sunshine 🎓',
    favorites: 40,
    isFavorited: true,
    category: 'special'
  },
  {
    id: '7',
    image: 'https://images.unsplash.com/photo-1516387938699-a93567ec168e?w=400&h=600&fit=crop',
    title: 'Morning Good Morning Texts',
    date: 'July 5, 2024',
    note: 'Your sweet messages that make every morning perfect, angel 💕',
    favorites: 18,
    isFavorited: true,
    category: 'everyday'
  },
  {
    id: '8',
    image: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=400&h=400&fit=crop',
    title: 'Planning Our Future',
    date: 'July 30, 2024',
    note: 'Talking about our cats, dogs, and cozy home together, pretty baby 🏡',
    favorites: 32,
    isFavorited: true,
    category: 'special'
  },
  {
    id: '9',
    image: 'https://images.unsplash.com/photo-1464207687429-7505649dae38?w=400&h=400&fit=crop',
    title: 'Your Birthday Surprise',
    date: 'August 12, 2025',
    note: 'The day I surprised you with this whole digital love letter. Happy Birthday, my princess! 🎂',
    favorites: 50,
    isFavorited: true,
    hasMusic: true,
    category: 'special'
  }
];

const CATEGORIES: MemoryCategory[] = ['date', 'adventure', 'everyday', 'special'];

const categoryColors: Record<MemoryCategory, string> = {
  date: 'bg-primary text-primary-foreground',
  adventure: 'bg-success text-success-foreground',
  everyday: 'bg-ink-soft text-paper',
  special: 'bg-brass text-paper'
};

interface ShownMemory {
  id: string;
  title: string;
  note: string;
  date: string;
  sortTime: number;
  category: MemoryCategory;
  stockImage?: string;
  hasMusic?: boolean;
  addedHere: boolean;
  favoriteByDefault: boolean;
}

const todayIso = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

function fromIsoDay(day: string) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function MemoryPhoto({ memory, ownPhoto }: { memory: ShownMemory; ownPhoto: boolean }) {
  const stored = useStoredPhoto(memory.id, ownPhoto || memory.addedHere);
  if (ownPhoto || memory.addedHere) {
    return stored ? (
      <img src={stored} alt={memory.title} className="w-full object-cover" />
    ) : (
      <Skeleton className="w-full aspect-[4/3] rounded-none" aria-hidden />
    );
  }
  return <ImageWithFallback src={memory.stockImage} alt={memory.title} className="w-full object-cover" />;
}

interface MemoryCardProps {
  memory: ShownMemory;
  index: number;
}

function MemoryCard({ memory, index }: MemoryCardProps) {
  const favorite = useMemoryAlbum((s) => s.favorites[memory.id] ?? memory.favoriteByDefault);
  const ownPhoto = useMemoryAlbum((s) => !!s.ownPhotos[memory.id]);
  const toggleFavorite = useMemoryAlbum((s) => s.toggleFavorite);
  const removeMemory = useMemoryAlbum((s) => s.removeMemory);
  const setOwnPhoto = useMemoryAlbum((s) => s.setOwnPhoto);
  const [busy, setBusy] = useState(false);
  const replaceInput = useRef<HTMLInputElement>(null);

  const replacePhoto = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      await setOwnPhoto(memory.id, file);
      toast.success('Photo added to this memory');
    } catch (err) {
      toast.error("That photo couldn't be added", { description: err instanceof Error ? err.message : undefined });
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.05, duration: 0.35 }}
      className="break-inside-avoid mb-6 bg-card rounded-2xl overflow-hidden shadow-lg border border-primary/20"
      aria-labelledby={`memory-${memory.id}-title`}
    >
      <div className="relative">
        <MemoryPhoto memory={memory} ownPhoto={ownPhoto} />
        <span className={`absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-medium capitalize ${categoryColors[memory.category]}`}>
          {memory.category}
        </span>
        {memory.hasMusic && (
          <span
            className="absolute top-3 right-3 w-8 h-8 bg-card/90 rounded-full flex items-center justify-center"
            title="Has a song"
          >
            <Music size={14} className="text-primary" aria-label="Has a song" />
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 id={`memory-${memory.id}-title`} className="font-display text-lg font-medium text-primary mb-1">
          {memory.title}
        </h3>
        {memory.note && <p className="font-display italic text-lg text-foreground mb-2">{memory.note}</p>}
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
          <Calendar size={12} aria-hidden />
          <span>{memory.date}</span>
        </p>

        <div className="flex items-center gap-1 -ml-2">
          <button
            onClick={() => toggleFavorite(memory.id, favorite)}
            aria-pressed={favorite}
            aria-label={favorite ? `Remove ${memory.title} from favourites` : `Add ${memory.title} to favourites`}
            className="p-2 rounded-full hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Heart size={18} className={favorite ? 'text-primary fill-primary' : 'text-muted-foreground'} />
          </button>

          {!memory.addedHere && (
            <>
              <input
                ref={replaceInput}
                type="file"
                accept="image/*"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  void replacePhoto(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                onClick={() => replaceInput.current?.click()}
                disabled={busy}
                className="flex items-center gap-1.5 px-2 py-2 rounded-full text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Camera size={16} aria-hidden />
                {ownPhoto ? 'Change photo' : 'Use our photo'}
              </button>
            </>
          )}

          {memory.addedHere && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  className="ml-auto p-2 rounded-full text-muted-foreground hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`Delete ${memory.title}`}
                >
                  <Trash2 size={16} />
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this memory?</AlertDialogTitle>
                  <AlertDialogDescription>
                    "{memory.title}" and its photo will be removed from this device. This can't be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep it</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() =>
                      removeMemory(memory.id).then(
                        () => toast.success('Memory deleted'),
                        () => toast.error("That memory couldn't be deleted. Try again.")
                      )
                    }
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function AddMemoryDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const addMemory = useMemoryAlbum((s) => s.addMemory);
  const [photo, setPhoto] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayIso);
  const [category, setCategory] = useState<MemoryCategory>('everyday');
  const [saving, setSaving] = useState(false);
  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const reset = () => {
    setPhoto(null);
    setTitle('');
    setNote('');
    setDate(todayIso());
    setCategory('everyday');
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!photo || !title.trim()) return;
    setSaving(true);
    try {
      await addMemory({ title: title.trim(), note: note.trim(), date, category }, photo);
      toast.success('Memory saved');
      reset();
      onOpenChange(false);
    } catch (err) {
      toast.error("That memory couldn't be saved", { description: err instanceof Error ? err.message : undefined });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (saving) return;
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <form onSubmit={save} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Add a memory</DialogTitle>
            <DialogDescription>The photo stays on this device.</DialogDescription>
          </DialogHeader>

          <div>
            <input
              id="memory-photo"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              required
            />
            <label
              htmlFor="memory-photo"
              className="block rounded-xl border-2 border-dashed border-border hover:border-primary cursor-pointer overflow-hidden focus-within:ring-2 focus-within:ring-ring"
            >
              {preview ? (
                <img src={preview} alt="Selected photo" className="w-full max-h-64 object-cover" />
              ) : (
                <span className="flex flex-col items-center gap-2 p-8 text-muted-foreground">
                  <ImagePlus size={28} aria-hidden />
                  <span className="text-sm font-medium text-foreground">Choose a photo</span>
                </span>
              )}
            </label>
          </div>

          <div>
            <label htmlFor="memory-title" className="block text-sm font-medium text-foreground mb-1">
              Title
            </label>
            <input
              id="memory-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
              required
              className="w-full rounded-lg border border-border bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div>
            <label htmlFor="memory-note" className="block text-sm font-medium text-foreground mb-1">
              Caption <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <textarea
              id="memory-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={280}
              rows={3}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 resize-y focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="memory-date" className="block text-sm font-medium text-foreground mb-1">
                Date
              </label>
              <input
                id="memory-date"
                type="date"
                value={date}
                max={todayIso()}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full rounded-lg border border-border bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <fieldset>
              <legend className="block text-sm font-medium text-foreground mb-1">Kind</legend>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <label
                    key={c}
                    className={`px-3 py-1.5 rounded-full text-sm capitalize cursor-pointer border focus-within:ring-2 focus-within:ring-ring ${
                      category === c ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground'
                    }`}
                  >
                    <input
                      type="radio"
                      name="memory-category"
                      value={c}
                      checked={category === c}
                      onChange={() => setCategory(c)}
                      className="sr-only"
                    />
                    {c}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <DialogFooter>
            <button
              type="submit"
              disabled={!photo || !title.trim() || saving}
              className="w-full sm:w-auto bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium hover:bg-primary/90 disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save memory'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const Memories = () => {
  const added = useMemoryAlbum((s) => s.added);
  const favorites = useMemoryAlbum((s) => s.favorites);
  const [filter, setFilter] = useState<'all' | MemoryCategory>('all');
  const [adding, setAdding] = useState(false);

  const all = useMemo<ShownMemory[]>(() => {
    const builtIn = memories.map((m) => ({
      id: m.id,
      title: m.title,
      note: m.note,
      date: m.date,
      sortTime: Date.parse(m.date) || 0,
      category: m.category,
      stockImage: m.image,
      hasMusic: m.hasMusic,
      addedHere: false,
      favoriteByDefault: m.isFavorited
    }));
    const own = added.map((m) => {
      const day = fromIsoDay(m.date);
      return {
        id: m.id,
        title: m.title,
        note: m.note,
        date: day.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
        sortTime: day.getTime(),
        category: m.category,
        addedHere: true,
        favoriteByDefault: false
      };
    });
    return [...own, ...builtIn].sort((a, b) => b.sortTime - a.sortTime);
  }, [added]);

  const shown = filter === 'all' ? all : all.filter((m) => m.category === filter);
  const favoriteCount = all.filter((m) => favorites[m.id] ?? m.favoriteByDefault).length;

  return (
    <div className="min-h-screen pt-8 pb-8 px-4 relative overflow-hidden">
      <header className="text-center mb-8">
        <h1 className="font-display text-5xl md:text-6xl text-primary mb-4">Our Love Story</h1>
        <p className="text-2xl text-muted-foreground max-w-md mx-auto mb-6">
          Every snapshot of our love story
        </p>

        <div className="flex justify-center gap-8 mb-6">
          <div className="text-center">
            <div className="font-display text-2xl text-primary">{all.length}</div>
            <div className="text-sm text-muted-foreground">Memories</div>
          </div>
          <div className="text-center">
            <div className="font-display text-2xl text-primary">{favoriteCount}</div>
            <div className="text-sm text-muted-foreground">Favourites</div>
          </div>
        </div>

        <button
          onClick={() => setAdding(true)}
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium hover:bg-primary/90 mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Plus size={18} aria-hidden />
          Add a memory
        </button>

        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter memories">
          {(['all', ...CATEGORIES] as const).map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              aria-pressed={filter === category}
              className={`px-4 py-2 rounded-full text-sm capitalize transition-colors ${
                filter === category
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-card/60 text-muted-foreground hover:bg-card/80 border border-primary/20'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-6xl mx-auto">
        <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6">
          {shown.map((memory, index) => (
            <MemoryCard key={memory.id} memory={memory} index={index} />
          ))}
        </div>
      </div>

      {shown.length === 0 && (
        <div className="text-center mt-12">
          <Seal icon={Camera} size="lg" tone="muted" className="mb-4" />
          <p className="text-xl text-muted-foreground mb-4">No memories in this category yet.</p>
          <button
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
          >
            <Plus size={16} aria-hidden />
            Add one
          </button>
        </div>
      )}

      <div className="text-center mt-12">
        <div className="bg-card rounded-2xl p-6 max-w-md mx-auto shadow-lg border border-muted/30">
          <p className="text-xl text-primary mb-2">Keep capturing moments...</p>
          <p className="font-sans text-sm text-muted-foreground">
            Every photo tells our story. Every memory is a treasure worth keeping.
          </p>
        </div>
      </div>

      <AddMemoryDialog open={adding} onOpenChange={setAdding} />
    </div>
  );
};

export default Memories;
