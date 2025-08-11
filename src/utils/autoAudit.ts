/**
 * 🔍 AUTO-AUDIT SYSTEM
 * Automatically scans codebase and features for problems
 */

interface AuditIssue {
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  description: string;
  location?: string;
  fix?: string;
}

interface AuditReport {
  timestamp: string;
  totalIssues: number;
  criticalIssues: number;
  issues: AuditIssue[];
  systemHealth: 'HEALTHY' | 'WARNING' | 'CRITICAL';
}

class AutoAuditSystem {
  private issues: AuditIssue[] = [];

  async runFullAudit(): Promise<AuditReport> {
    console.log('🔍 AUTO-AUDIT SYSTEM: Starting comprehensive scan...');
    
    this.issues = [];
    
    // Check navigation links
    await this.auditNavigation();
    
    // Check for missing event logs
    await this.auditEventLogging();
    
    // Check UI components
    await this.auditUIComponents();
    
    // Check for deleted critical events
    await this.auditCriticalEvents();
    
    // Check quest system
    await this.auditQuestSystem();
    
    const report = this.generateReport();
    this.saveReport(report);
    
    return report;
  }

  private async auditNavigation(): Promise<void> {
    console.log('🔍 Auditing navigation system...');
    
    // Check if navigation elements exist
    const navButtons = document.querySelectorAll('nav button');
    if (navButtons.length === 0) {
      this.addIssue('CRITICAL', 'NAVIGATION', 'No navigation buttons found in DOM');
    }
    
    // Check for broken nav links
    const expectedRoutes = ['/home', '/quests', '/store', '/timeline', '/memories', '/keepsakes'];
    expectedRoutes.forEach(route => {
      const button = Array.from(navButtons).find(btn => 
        btn.getAttribute('aria-label')?.toLowerCase().includes(route.slice(1))
      );
      if (!button) {
        this.addIssue('HIGH', 'NAVIGATION', `Missing navigation button for ${route}`);
      }
    });
    
    // Check for pointer-events blocking
    const nav = document.querySelector('nav');
    if (nav) {
      const computedStyle = window.getComputedStyle(nav);
      if (computedStyle.pointerEvents === 'none') {
        this.addIssue('CRITICAL', 'NAVIGATION', 'Navigation has pointer-events: none - will be unclickable');
      }
    }
  }

  private async auditEventLogging(): Promise<void> {
    console.log('🔍 Auditing event logging...');
    
    // Check if logger is available
    if (typeof window !== 'undefined' && !(window as any).logger) {
      this.addIssue('HIGH', 'LOGGING', 'Logger not available globally for debugging');
    }
    
    // Check localStorage for logs
    const logs = localStorage.getItem('lovequest-logs');
    if (!logs || logs.length < 100) {
      this.addIssue('MEDIUM', 'LOGGING', 'Very few logs in localStorage - logging may not be working');
    }
    
    // Check for required log categories
    const requiredCategories = ['USER', 'NAVIGATION', 'QUEST_GENERATION', 'PAGE_LOAD'];
    if (logs) {
      requiredCategories.forEach(category => {
        if (!logs.includes(category)) {
          this.addIssue('MEDIUM', 'LOGGING', `Missing logs for category: ${category}`);
        }
      });
    }
  }

  private async auditUIComponents(): Promise<void> {
    console.log('🔍 Auditing UI components...');
    
    // Check for error boundaries
    const errorBoundaries = document.querySelectorAll('[data-error-boundary]');
    if (errorBoundaries.length === 0) {
      this.addIssue('MEDIUM', 'UI_COMPONENTS', 'No error boundaries detected');
    }
    
    // Check for accessibility issues
    const buttons = document.querySelectorAll('button');
    buttons.forEach((button, index) => {
      if (!button.getAttribute('aria-label') && !button.textContent?.trim()) {
        this.addIssue('MEDIUM', 'ACCESSIBILITY', `Button ${index} missing aria-label and text content`);
      }
    });
    
    // Check for missing loading states
    const loadingElements = document.querySelectorAll('[class*="loading"], [class*="spinner"]');
    if (loadingElements.length === 0) {
      this.addIssue('LOW', 'UI_COMPONENTS', 'No loading indicators found - may cause poor UX');
    }
  }

  private async auditCriticalEvents(): Promise<void> {
    console.log('🔍 Auditing critical events...');
    
    // Check for birthday event
    const birthdayElements = document.querySelectorAll('[class*="birthday"], [data-event="birthday"]');
    if (birthdayElements.length === 0) {
      this.addIssue('CRITICAL', 'BIRTHDAY_EVENT', 'Birthday event elements not found in DOM');
    }
    
    // Check for mega event quest
    const megaEventElements = document.querySelectorAll('[class*="mega"], [data-quest-type="mega"]');
    if (megaEventElements.length === 0) {
      this.addIssue('HIGH', 'BIRTHDAY_EVENT', 'Mega event quest not rendered');
    }
    
    // Check for active event indicators
    const activeEventElements = document.querySelectorAll('[class*="active"], [data-active="true"]');
    if (activeEventElements.length === 0) {
      this.addIssue('HIGH', 'BIRTHDAY_EVENT', 'No active event indicators found');
    }
  }

  private async auditQuestSystem(): Promise<void> {
    console.log('🔍 Auditing quest system...');
    
    // Check for quest elements
    const questElements = document.querySelectorAll('[class*="quest"], [data-quest]');
    if (questElements.length === 0) {
      this.addIssue('HIGH', 'QUEST_SYSTEM', 'No quest elements found in DOM');
    }
    
    // Check for hardcoded quest content
    const questTexts = Array.from(questElements).map(el => el.textContent?.toLowerCase() || '');
    const hasPlaceholders = questTexts.some(text => 
      text.includes('placeholder') || 
      text.includes('example') || 
      text.includes('lorem ipsum') ||
      text.includes('test quest')
    );
    
    if (hasPlaceholders) {
      this.addIssue('HIGH', 'QUEST_SYSTEM', 'Hardcoded placeholder quest content detected');
    }
    
    // Check for AI generation indicators
    const aiElements = document.querySelectorAll('[data-ai-generated], [class*="generated"]');
    if (aiElements.length === 0) {
      this.addIssue('MEDIUM', 'QUEST_SYSTEM', 'No AI-generated content indicators found');
    }
  }

  private addIssue(severity: AuditIssue['severity'], category: string, description: string, location?: string, fix?: string): void {
    this.issues.push({
      severity,
      category,
      description,
      location,
      fix
    });
  }

  private generateReport(): AuditReport {
    const criticalIssues = this.issues.filter(issue => issue.severity === 'CRITICAL').length;
    const highIssues = this.issues.filter(issue => issue.severity === 'HIGH').length;
    
    let systemHealth: AuditReport['systemHealth'] = 'HEALTHY';
    if (criticalIssues > 0) {
      systemHealth = 'CRITICAL';
    } else if (highIssues > 2) {
      systemHealth = 'WARNING';
    }

    const report: AuditReport = {
      timestamp: new Date().toISOString(),
      totalIssues: this.issues.length,
      criticalIssues,
      issues: this.issues,
      systemHealth
    };

    // Log to console
    console.log(`
🔍 ═══════════════════════════════════════════════════════════════
   AUTO-AUDIT SYSTEM REPORT
   Timestamp: ${report.timestamp}
   System Health: ${systemHealth}
═══════════════════════════════════════════════════════════════ 🔍

📊 ISSUE SUMMARY:
   Total Issues: ${report.totalIssues}
   Critical: ${criticalIssues}
   High: ${highIssues}
   Medium: ${this.issues.filter(i => i.severity === 'MEDIUM').length}
   Low: ${this.issues.filter(i => i.severity === 'LOW').length}

🚨 ISSUES FOUND:
${this.issues.map(issue => 
  `   [${issue.severity}] ${issue.category}: ${issue.description}`
).join('\n')}

═══════════════════════════════════════════════════════════════
    `);

    return report;
  }

  private saveReport(report: AuditReport): void {
    // Save to localStorage
    localStorage.setItem('auto-audit-report', JSON.stringify(report));
    
    // Also save to logs directory format
    const logEntry = {
      timestamp: report.timestamp,
      type: 'AUTO_AUDIT',
      data: report
    };
    
    const existingLogs = localStorage.getItem('logs/auto_audit.log') || '';
    const newLog = JSON.stringify(logEntry) + '\n';
    localStorage.setItem('logs/auto_audit.log', existingLogs + newLog);
    
    console.log('💾 Auto-audit report saved to localStorage');
  }
}

export const autoAudit = new AutoAuditSystem();