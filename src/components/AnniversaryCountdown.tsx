import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Heart, Calendar } from 'lucide-react';
import { upcomingAnniversary, numberWord } from '@/utils/specialDays';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const AnniversaryCountdown = () => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  // The next October 16 in Jakarta, or today's while it is the day itself.
  const [anniversary, setAnniversary] = useState(() => upcomingAnniversary(new Date()));
  
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const next = upcomingAnniversary(now);
      setAnniversary(prev =>
        prev.year === next.year && prev.isToday === next.isToday ? prev : next
      );
      const difference = next.isToday ? 0 : next.start.getTime() - now.getTime();
      
      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      });
    };
    
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    
    return () => clearInterval(timer);
  }, []);
  
  return (
    <motion.div
      className="bg-accent rounded-2xl p-6 shadow-lg border border-border"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Heart className="text-primary" size={24} />
          <h3 className="font-display text-2xl text-primary">Our {anniversary.number}-Year Anniversary</h3>
          <Heart className="text-primary" size={24} />
        </div>
        <p className="font-hand text-lg text-primary">October 16, {anniversary.year}</p>
      </div>
      
      {anniversary.isToday ? (
        <motion.p
          className="text-center font-display text-2xl text-primary py-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          🎉 It's today! Happy {numberWord(anniversary.number)}-year anniversary, my love! 🎉
        </motion.p>
      ) : (
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Days', value: timeLeft.days },
          { label: 'Hours', value: timeLeft.hours },
          { label: 'Minutes', value: timeLeft.minutes },
          { label: 'Seconds', value: timeLeft.seconds }
        ].map((item, index) => (
          <motion.div
            key={item.label}
            className="bg-card rounded-xl p-3 text-center shadow-md"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="font-bold text-2xl text-primary">{item.value}</div>
            <div className="text-sm text-primary font-medium">{item.label}</div>
          </motion.div>
        ))}
      </div>
      )}
      
      <motion.div
        className="text-center mt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <p className="font-display italic text-lg text-primary">
          Can't wait to celebrate {numberWord(anniversary.number)} amazing years with you, princess! 💕
        </p>
      </motion.div>
    </motion.div>
  );
};

export default AnniversaryCountdown;