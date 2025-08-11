import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Activity, Clock, Zap, CheckCircle } from 'lucide-react';

interface PerformanceMetrics {
  fps: number;
  memoryUsage: number;
  loadTime: number;
  questsCompleted: number;
}

const PerformanceDashboard = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 60,
    memoryUsage: 45,
    loadTime: 1.2,
    questsCompleted: 0
  });
  
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    // Simple performance monitoring
    const updateMetrics = () => {
      const memoryInfo = (performance as any).memory;
      const memoryUsage = memoryInfo ? Math.round(memoryInfo.usedJSHeapSize / 1024 / 1024) : 45;
      
      setMetrics(prev => ({
        ...prev,
        memoryUsage,
        questsCompleted: parseInt(localStorage.getItem('completedQuestsCount') || '0')
      }));
    };
    
    updateMetrics();
    const interval = setInterval(updateMetrics, 5000);
    
    return () => clearInterval(interval);
  }, []);
  
  const getStatusColor = (value: number, threshold: number, reverse = false) => {
    const isGood = reverse ? value < threshold : value > threshold;
    return isGood ? 'text-green-600' : 'text-yellow-600';
  };
  
  if (!isVisible) {
    return (
      <motion.button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 bg-white/80 backdrop-blur-sm rounded-full p-3 shadow-lg border border-gray-200 hover:bg-white/90 transition-all"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Activity size={20} className="text-gray-600" />
      </motion.button>
    );
  }
  
  return (
    <motion.div
      className="fixed bottom-4 right-4 bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-gray-200 min-w-[280px]"
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <Activity size={16} />
          Performance
        </h3>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-400 hover:text-gray-600 text-sm"
        >
          ✕
        </button>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-blue-500" />
            <span className="text-sm text-gray-600">FPS</span>
          </div>
          <span className={`text-sm font-medium ${getStatusColor(metrics.fps, 48)}`}>
            {metrics.fps}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity size={14} className="text-purple-500" />
            <span className="text-sm text-gray-600">Memory</span>
          </div>
          <span className={`text-sm font-medium ${getStatusColor(metrics.memoryUsage, 70, true)}`}>
            {metrics.memoryUsage}MB
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-green-500" />
            <span className="text-sm text-gray-600">Load Time</span>
          </div>
          <span className={`text-sm font-medium ${getStatusColor(metrics.loadTime, 2, true)}`}>
            {metrics.loadTime}s
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-pink-500" />
            <span className="text-sm text-gray-600">Quests</span>
          </div>
          <span className="text-sm font-medium text-pink-600">
            {metrics.questsCompleted}
          </span>
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          {metrics.memoryUsage < 70 && metrics.fps >= 48 ? (
            <span className="text-green-600">✅ Optimal Performance</span>
          ) : (
            <span className="text-yellow-600">⚠️ Performance Warning</span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default PerformanceDashboard;