import { motion } from 'motion/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, BookOpen, Target, Camera, Flower2, ShoppingBag } from 'lucide-react';
import { logger } from '@/utils/logger';

interface NavigationProps {
  className?: string;
}

const navItems = [
  { id: 'home', icon: Home, label: 'Home', path: '/home' },
  { id: 'timeline', icon: BookOpen, label: 'Timeline', path: '/timeline' },
  { id: 'quests', icon: Target, label: 'Quests', path: '/quests' },
  { id: 'store', icon: ShoppingBag, label: 'Store', path: '/store' },
  { id: 'memories', icon: Camera, label: 'Memories', path: '/memories' },
  { id: 'garden', icon: Flower2, label: 'Garden', path: '/garden' },
];

export default function Navigation({ className = "" }: NavigationProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const getCurrentPage = () => {
    const path = location.pathname;
    if (path === '/' || path === '/home') return 'home';
    if (path.startsWith('/quest/')) return 'quests';
    return path.slice(1).split('/')[0]; // Remove leading slash
  };

  const currentPage = getCurrentPage();

  const handleNavigation = (item: typeof navItems[0]) => {
    console.log('[NAV_AUDIT] Navigation button clicked:', item.label, 'to', item.path);
    
    logger.userAction(`Navigate to ${item.label}`, 'Navigation', { 
      from: currentPage, 
      to: item.id, 
      path: item.path 
    });
    
    // BULLETPROOF NAVIGATION - Direct navigate, no complex logic
    navigate(item.path);
  };

  return (
    <nav
      aria-label="Main navigation"
      className={`fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 backdrop-blur-md ${className}`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto grid h-[var(--nav-height)] max-w-lg grid-cols-6 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <li key={item.id} className="flex">
              <button
                type="button"
                onClick={() => handleNavigation(item)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-11 flex-1 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-mark"
                    className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-primary"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                    aria-hidden="true"
                  />
                )}
                <Icon size={20} strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}