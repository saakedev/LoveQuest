import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Heart, Calendar } from 'lucide-react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const AnniversaryCountdown = () => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  
  useEffect(() => {
    const calculateTimeLeft = () => {
      // 2-year anniversary: October 16, 2025
      const anniversaryDate = new Date('2025-10-16T00:00:00+07:00'); // Indonesia timezone
      const now = new Date();
      const difference = anniversaryDate.getTime() - now.getTime();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };
    
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    
    return () => clearInterval(timer);
  }, []);
  
  return (
    <motion.div
      className="bg-gradient-to-r from-pink-100 to-purple-100 rounded-2xl p-6 shadow-lg border border-pink-200"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Heart className="text-pink-500" size={24} />
          <h3 className="font-playfair text-2xl text-pink-700">Our 2-Year Anniversary</h3>
          <Heart className="text-pink-500" size={24} />
        </div>
        <p className="font-caveat text-lg text-pink-600">October 16, 2025</p>
      </div>
      
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Days', value: timeLeft.days },
          { label: 'Hours', value: timeLeft.hours },
          { label: 'Minutes', value: timeLeft.minutes },
          { label: 'Seconds', value: timeLeft.seconds }
        ].map((item, index) => (
          <motion.div
            key={item.label}
            className="bg-white rounded-xl p-3 text-center shadow-md"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="font-bold text-2xl text-pink-700">{item.value}</div>
            <div className="text-sm text-pink-500 font-medium">{item.label}</div>
          </motion.div>
        ))}
      </div>
      
      <motion.div
        className="text-center mt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <p className="font-caveat text-lg text-pink-600">
          Can't wait to celebrate two amazing years with you, princess! 💕
        </p>
      </motion.div>
    </motion.div>
  );
};

export default AnniversaryCountdown;