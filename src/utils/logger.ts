/**
 * 🎯 LOVEQUEST COMPREHENSIVE LOGGING SYSTEM 🎯
 * Detailed, descriptive logging for debugging and monitoring
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  CRITICAL = 4
}

class LoveQuestLogger {
  private isDevelopment = import.meta.env.DEV;
  private sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  private logBuffer: string[] = [];
  private maxBufferSize = 100;

  constructor() {
    this.initializeLogger();
    this.setupPeriodicFlush();
  }

  private initializeLogger(): void {
    const initMessage = `
🎯 ═══════════════════════════════════════════════════════════════
   LOVEQUEST COMPREHENSIVE LOGGING SYSTEM INITIALIZED
   Session: ${this.sessionId}
   Environment: ${this.isDevelopment ? 'DEVELOPMENT' : 'PRODUCTION'}
   Time: ${new Date().toISOString()}
═══════════════════════════════════════════════════════════════ 🎯
    `;
    console.log(initMessage);
    this.writeToLogFile('SYSTEM', 'Logger Initialized', { sessionId: this.sessionId });
  }

  private setupPeriodicFlush(): void {
    // Flush logs every 5 seconds
    setInterval(() => {
      this.flushLogs();
    }, 5000);

    // Flush on page unload
    window.addEventListener('beforeunload', () => {
      this.flushLogs();
    });
  }

  private writeToLogFile(category: string, message: string, data?: any): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      sessionId: this.sessionId,
      category,
      message,
      data: data || {},
      url: window.location.href,
      userAgent: navigator.userAgent.substring(0, 100) // Truncate for storage
    };

    const logString = JSON.stringify(logEntry);
    this.logBuffer.push(logString);

    // Flush if buffer is full
    if (this.logBuffer.length >= this.maxBufferSize) {
      this.flushLogs();
    }
  }

  private flushLogs(): void {
    if (this.logBuffer.length === 0) return;

    try {
      // Get existing logs
      const existingLogs = localStorage.getItem('lovequest-logs') || '';
      const newLogs = this.logBuffer.join('\n');
      const combinedLogs = existingLogs ? `${existingLogs}\n${newLogs}` : newLogs;
      
      // Keep only last 1000 lines to prevent storage overflow
      const lines = combinedLogs.split('\n');
      const trimmedLogs = lines.slice(-1000).join('\n');
      
      localStorage.setItem('lovequest-logs', trimmedLogs);
      
      // Clear buffer
      this.logBuffer = [];
      
      console.log(`📝 Flushed ${newLogs.split('\n').length} log entries to localStorage`);
    } catch (error) {
      console.error('Failed to flush logs to localStorage:', error);
    }
  }

  private formatLog(level: LogLevel, category: string, message: string, data?: any): void {
    const levelNames = ['🔍 DEBUG', '📘 INFO', '⚠️ WARN', '🚨 ERROR', '💥 CRITICAL'];
    const colors = ['#888888', '#2196F3', '#FF9800', '#F44336', '#9C27B0'];
    const timestamp = new Date().toISOString();
    
    // Always write to log file
    this.writeToLogFile(category, `${levelNames[level]} ${message}`, data);
    
    // ENHANCED CONSOLE OUTPUT - Always show important categories
    const alwaysShowCategories = [
      'QUEST_GENERATION', 'FIREBASE_RESPONSE', 'PERSONALITY_ANALYSIS', 
      'KAT_ENGINE', 'USER', 'NAVIGATION', 'PAGE_LOAD', 'BIRTHDAY_EVENT'
    ];
    const showInConsole = this.isDevelopment || level >= LogLevel.WARN || alwaysShowCategories.includes(category);
    
    if (showInConsole) {
      // STRUCTURED CONSOLE OUTPUT matching comprehensive spec
      console.log(`%c${levelNames[level]} %c[${category}] %c${message}`, 
        `color: ${colors[level]}; font-weight: bold; background: rgba(${level * 50}, ${level * 30}, ${level * 20}, 0.1); padding: 2px 6px; border-radius: 3px;`,
        `color: #4CAF50; font-weight: bold; background: rgba(76, 175, 80, 0.1); padding: 2px 6px; border-radius: 3px; margin-left: 4px;`,
        'color: #333; font-weight: 500;'
      );
      
      // Detailed structured data output
      if (data && Object.keys(data).length > 0) {
        console.log(`%c📊 STRUCTURED DATA:`, 'color: #9C27B0; font-weight: bold;');
        console.log(JSON.stringify(data, null, 2));
      }
      
      // Timestamp and session info
      console.log(`%c⏰ ${timestamp} | 🔗 Session: ${this.sessionId}`, 'color: #666; font-size: 11px;');
      console.log(''); // Spacing
    }
  }

  // Core logging methods
  debug(category: string, message: string, data?: any): void {
    this.formatLog(LogLevel.DEBUG, category, message, data);
  }

  info(category: string, message: string, data?: any): void {
    this.formatLog(LogLevel.INFO, category, message, data);
  }

  warn(category: string, message: string, data?: any): void {
    this.formatLog(LogLevel.WARN, category, message, data);
  }

  error(category: string, message: string, error?: Error, data?: any): void {
    this.formatLog(LogLevel.ERROR, category, message, { ...data, error: error?.message, stack: error?.stack });
  }

  critical(category: string, message: string, error?: Error, data?: any): void {
    this.formatLog(LogLevel.CRITICAL, category, message, { ...data, error: error?.message, stack: error?.stack });
  }

  // System lifecycle
  systemStart(component: string, version?: string, config?: any): void {
    this.info('SYSTEM', `🚀 ${component} initialized${version ? ` (v${version})` : ''}`, { component, version, config });
  }

  systemError(component: string, error: Error, context?: any): void {
    this.critical('SYSTEM', `💥 ${component} system error: ${error.message}`, error, { component, context });
  }

  // Quest system
  questGenerated(questData: any): void {
    this.info('QUEST_GEN', `🎯 Quest generated: "${questData.title || questData.id}"`, {
      questId: questData.id,
      title: questData.title,
      type: questData.completion_type || questData.completionType,
      coins: questData.coins || questData.coinReward,
      difficulty: questData.difficulty
    });
  }

  questStarted(questId: string, questTitle: string, questType: string): void {
    this.info('QUEST', `🎯 Quest Started: "${questTitle}"`, { questId, questType });
  }

  questProgress(questId: string, questTitle: string, progress: number): void {
    this.debug('QUEST', `📈 Progress: "${questTitle}" (${progress}%)`, { questId, progress });
  }

  questCompleted(questId: string, questTitle: string, coinsEarned: number, data?: any): void {
    this.info('QUEST', `✅ Quest Completed: "${questTitle}" (+${coinsEarned} coins)`, { questId, coinsEarned, data });
  }

  questFailed(questId: string, questTitle: string, reason: string): void {
    this.warn('QUEST', `❌ Quest Failed: "${questTitle}" - ${reason}`, { questId, reason });
  }

  questValidation(questId: string, validationData: any): void {
    this.debug('QUEST_VAL', `🔍 Validation: ${questId}`, { questId, ...validationData });
  }

  // Currency system
  currencyInitialized(initialBalance: number, source: string): void {
    this.info('CURRENCY', `💰 Currency initialized: ${initialBalance} coins`, { initialBalance, source });
  }

  coinsEarned(amount: number, source: string, newBalance: number, transactionId?: string, context?: any): void {
    this.info('CURRENCY', `💰 Earned: +${amount} from ${source} (Balance: ${newBalance})`, {
      amount, source, newBalance, transactionId, context
    });
  }

  coinsSpent(amount: number, item: string, newBalance: number, transactionId?: string, context?: any): void {
    this.info('CURRENCY', `💸 Spent: -${amount} on "${item}" (Balance: ${newBalance})`, {
      amount, item, newBalance, transactionId, context
    });
  }

  insufficientFunds(attempted: number, available: number, item: string): void {
    this.warn('CURRENCY', `💳 Insufficient funds: Need ${attempted}, have ${available} for "${item}"`, {
      attempted, available, deficit: attempted - available, item
    });
  }

  // Store system
  storeInitialized(couponCount: number, categories?: string[]): void {
    this.info('STORE', `🏪 Store initialized: ${couponCount} coupons`, { couponCount, categories });
  }

  couponPurchased(couponId: string, couponTitle: string, cost: number): void {
    this.info('STORE', `🎫 Coupon Purchased: "${couponTitle}" (${cost} coins)`, { couponId, cost });
  }

  couponRedeemed(couponId: string, couponTitle: string): void {
    this.info('STORE', `🎁 Coupon Redeemed: "${couponTitle}"`, { couponId });
  }

  // API logging
  apiRequest(endpoint: string, method: string, data?: any, requestId?: string): void {
    this.debug('API', `🌐 ${method} ${endpoint}`, { endpoint, method, data, requestId });
  }

  apiResponse(endpoint: string, status: number, data?: any, requestId?: string, duration?: number): void {
    const level = status >= 400 ? LogLevel.ERROR : LogLevel.DEBUG;
    const emoji = status >= 400 ? '🚨' : '✅';
    this.formatLog(level, 'API', `📡 ${emoji} ${status} from ${endpoint}${duration ? ` (${duration}ms)` : ''}`, {
      endpoint, status, data, requestId, duration
    });
  }

  apiError(endpoint: string, error: Error, requestId?: string): void {
    this.error('API', `🚨 API Error: ${endpoint}`, error, { endpoint, requestId });
  }

  // Performance
  performanceStart(operation: string, context?: any): string {
    const id = `${operation}_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;
    this.debug('PERF', `⏱️ Started: ${operation}`, { operationId: id, context });
    return id;
  }

  performanceEnd(operationId: string, operation: string, data?: any): void {
    const startTime = parseInt(operationId.split('_')[1]);
    const duration = Date.now() - startTime;
    const level = duration > 1000 ? LogLevel.WARN : LogLevel.DEBUG;
    const emoji = duration > 1000 ? '🐌' : '✅';
    
    this.formatLog(level, 'PERF', `${emoji} Completed: ${operation} (${duration}ms)`, {
      operationId, duration, data
    });
  }

  // KatEngine specific
  katEngineRequest(operation: string, data?: any, requestId?: string): void {
    this.info('KAT_ENGINE', `🧠 Request: ${operation}`, { operation, data, requestId });
  }

  katEngineResponse(operation: string, data?: any, requestId?: string, duration?: number): void {
    // Check for token usage in response data
    let tokenInfo = '';
    if (data && data.token_usage) {
      tokenInfo = ` | 💰 ${data.token_usage.total_tokens} tokens ($${data.token_usage.cost_usd.toFixed(4)})`;
    }
    
    this.info('KAT_ENGINE', `🧠 Response: ${operation}${duration ? ` (${duration}ms)` : ''}${tokenInfo}`, {
      operation, data, requestId, duration
    });
  }

  katEngineError(operation: string, error: Error, data?: any): void {
    this.error('KAT_ENGINE', `🚨 KatEngine Error: ${operation}`, error, { operation, data });
  }

  // User interactions
  userAction(action: string, component: string, data?: any): void {
    this.info('USER', `👆 ${action} in ${component}`, { action, component, data });
  }

  // Data persistence
  dataLoaded(dataType: string, source: string, count?: number): void {
    this.info('DATA', `📥 Loaded ${dataType} from ${source}${count ? ` (${count} items)` : ''}`, {
      dataType, source, count
    });
  }

  dataSaved(dataType: string, destination: string, count?: number): void {
    this.info('DATA', `💾 Saved ${dataType} to ${destination}${count ? ` (${count} items)` : ''}`, {
      dataType, destination, count
    });
  }

  // Utility methods
  group(label: string): void {
    if (this.isDevelopment) {
      console.group(`🎯 ${label}`);
    }
  }

  groupEnd(): void {
    if (this.isDevelopment) {
      console.groupEnd();
    }
  }

  table(data: any, label?: string): void {
    if (this.isDevelopment) {
      if (label) console.log(`📊 ${label}:`);
      console.table(data);
    }
  }

  // Log management methods
  exportLogs(): string {
    this.flushLogs(); // Ensure all logs are written
    return localStorage.getItem('lovequest-logs') || '';
  }

  clearLogs(): void {
    localStorage.removeItem('lovequest-logs');
    this.logBuffer = [];
    this.info('SYSTEM', 'Logs cleared');
  }

  getLogStats(): { totalLines: number; sessionId: string; oldestLog: string; newestLog: string } {
    const logs = this.exportLogs();
    const lines = logs.split('\n').filter(line => line.trim());
    
    return {
      totalLines: lines.length,
      sessionId: this.sessionId,
      oldestLog: lines[0] || 'No logs',
      newestLog: lines[lines.length - 1] || 'No logs'
    };
  }

  // Navigation specific logging
  navigationClick(from: string, to: string, path: string): void {
    this.userAction(`Navigate: ${from} → ${to}`, 'NAVIGATION', { from, to, path });
  }

  pageLoad(page: string, loadTime?: number): void {
    this.info('PAGE_LOAD', `Page loaded: ${page}`, { page, loadTime });
  }
}

export const logger = new LoveQuestLogger();

// Initialize the logger
logger.systemStart('LoveQuest Logger', '2.0.0');