import cron, { type ScheduledTask } from 'node-cron';
import { getSupabaseClient } from './src/storage/database/supabase-client';
import { formatBeijingTimeShort, getCurrentBeijingDate } from './utils/formatTime';

interface SchedulerConfig {
  workflowUrl: string;
  apiKey: string;
  webhookUrl?: string;
  workflowId?: string;
}

interface SchedulerDBConfig {
  id: number;
  name: string;
  cron_expression: string;
  timezone: string;
  is_enabled: boolean;
  last_run_at: string | null;
  next_run_at: string | null;
  last_run_status: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * 定时任务调度器
 * 包含：
 * 1. 内置定时任务：固定每天6点执行（不可配置）
 * 2. 可配置定时任务：从数据库读取配置
 */
export class WorkflowScheduler {
  // 内置定时任务（每天6点）
  private builtInTask: ScheduledTask | null = null;
  private builtInConfig = {
    cronExpression: '0 6 * * *',
    timezone: 'Asia/Shanghai',
    lastRunAt: null as Date | null,
    nextRunAt: null as Date | null,
  };

  // 可配置定时任务
  private scheduledTask: ScheduledTask | null = null;
  private config: SchedulerConfig | null = null;
  private dbConfig: SchedulerDBConfig | null = null;
  private refreshInterval: NodeJS.Timeout | null = null;

  /**
   * 初始化定时任务
   */
  init(config: SchedulerConfig) {
    this.config = config;
    
    // 启动内置定时任务（每天6点）
    this.startBuiltInTask();
    
    // 加载并启动可配置定时任务
    this.loadConfigAndSchedule();
    
    // 每5分钟检查一次配置是否更新
    this.refreshInterval = setInterval(() => {
      this.checkConfigUpdate();
    }, 5 * 60 * 1000);
  }

  /**
   * 启动内置定时任务（每天6点）
   */
  private startBuiltInTask() {
    console.log('[BuiltIn Scheduler] ===== 开始启动内置定时任务 =====');
    const { cronExpression, timezone } = this.builtInConfig;
    
    console.log('[BuiltIn Scheduler] Cron 表达式:', cronExpression);
    console.log('[BuiltIn Scheduler] 时区:', timezone);
    
    // 计算下次执行时间
    this.builtInConfig.nextRunAt = this.getNextRunTime(cronExpression, timezone);
    const nextRunInTz = this.builtInConfig.nextRunAt?.toLocaleString('zh-CN', { timeZone: timezone });
    console.log('[BuiltIn Scheduler] 计算的下次执行时间:', nextRunInTz);
    
    console.log('[BuiltIn Scheduler] 正在创建 cron 任务...');
    this.builtInTask = cron.schedule(cronExpression, async () => {
      const now = new Date();
      const nowInTz = now.toLocaleString('zh-CN', { timeZone: timezone });
      console.log(`[BuiltIn Scheduler] ===== 内置定时任务触发 =====`);
      console.log(`[BuiltIn Scheduler] 触发时间(${timezone}): ${nowInTz}`);
      
      this.builtInConfig.lastRunAt = now;
      await this.executeWorkflow('built-in');
      
      // 更新下次执行时间
      this.builtInConfig.nextRunAt = this.getNextRunTime(cronExpression, timezone);
      const nextRunInTz2 = this.builtInConfig.nextRunAt?.toLocaleString('zh-CN', { timeZone: timezone });
      console.log(`[BuiltIn Scheduler] 下次执行时间: ${nextRunInTz2}`);
    }, {
      timezone: timezone,
    });

    console.log('[BuiltIn Scheduler] Cron 任务创建完成');
    console.log(`[BuiltIn Scheduler] ===== 内置定时任务已启动 =====`);
    console.log(`[BuiltIn Scheduler] Cron: ${cronExpression}`);
    console.log(`[BuiltIn Scheduler] 时区: ${timezone}`);
    console.log(`[BuiltIn Scheduler] 下次执行: ${nextRunInTz}`);
  }

  /**
   * 从数据库加载配置并启动定时任务
   */
  private async loadConfigAndSchedule() {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('scheduler_configs')
        .select('*')
        .limit(1)
        .single();

      if (error) {
        console.error('[Configurable Scheduler] 加载配置失败:', error);
        return;
      }

      this.dbConfig = data as SchedulerDBConfig;
      this.scheduleTask();
    } catch (error) {
      console.error('[Configurable Scheduler] 加载配置出错:', error);
    }
  }

  /**
   * 检查配置是否更新
   */
  private async checkConfigUpdate() {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('scheduler_configs')
        .select('*')
        .limit(1)
        .single();

      if (error || !data) return;

      const newConfig = data as SchedulerDBConfig;
      
      // 检查配置是否有变化
      if (
        this.dbConfig?.cron_expression !== newConfig.cron_expression ||
        this.dbConfig?.timezone !== newConfig.timezone ||
        this.dbConfig?.is_enabled !== newConfig.is_enabled
      ) {
        console.log('[Configurable Scheduler] 检测到配置更新，重新加载定时任务');
        this.dbConfig = newConfig;
        this.scheduleTask();
      } else {
        this.dbConfig = newConfig;
      }
    } catch (error) {
      console.error('[Configurable Scheduler] 检查配置更新失败:', error);
    }
  }

  /**
   * 启动可配置定时任务
   */
  private scheduleTask() {
    // 停止现有任务
    if (this.scheduledTask) {
      this.scheduledTask.stop();
      this.scheduledTask = null;
    }

    if (!this.dbConfig) {
      console.warn('[Configurable Scheduler] 无配置，跳过定时任务');
      return;
    }

    if (!this.dbConfig.is_enabled) {
      console.log('[Configurable Scheduler] 定时任务已禁用');
      this.updateNextRunTime(null);
      return;
    }

    const cronExpression = this.dbConfig.cron_expression;
    const timezone = this.dbConfig.timezone || 'Asia/Shanghai';

    // 验证 cron 表达式
    if (!cron.validate(cronExpression)) {
      console.error('[Configurable Scheduler] 无效的 cron 表达式:', cronExpression);
      return;
    }

    this.scheduledTask = cron.schedule(cronExpression, async () => {
      const now = new Date();
      const nowInTz = now.toLocaleString('zh-CN', { timeZone: timezone });
      console.log(`[Configurable Scheduler] ===== 可配置定时任务触发 =====`);
      console.log(`[Configurable Scheduler] 触发时间(${timezone}): ${nowInTz}`);
      console.log(`[Configurable Scheduler] Cron表达式: ${cronExpression}`);
      await this.executeWorkflow('scheduled');
    }, {
      timezone: timezone,
    });

    // 异步计算下次执行时间并记录日志
    this.calculateAndSaveNextRunTime(cronExpression, timezone).then(nextRun => {
      const nextRunInTz = nextRun ? nextRun.toLocaleString('zh-CN', { timeZone: timezone }) : 'N/A';
      console.log(`[Configurable Scheduler] ===== 可配置定时任务已启动 =====`);
      console.log(`[Configurable Scheduler] Cron表达式: ${cronExpression}`);
      console.log(`[Configurable Scheduler] 时区: ${timezone}`);
      console.log(`[Configurable Scheduler] 下次执行时间: ${nextRunInTz}`);
    });
  }

  /**
   * 计算并保存下次执行时间
   */
  private async calculateAndSaveNextRunTime(cronExpression: string, timezone: string): Promise<Date | null> {
    try {
      const nextRun = this.getNextRunTime(cronExpression, timezone);
      await this.updateNextRunTime(nextRun);
      return nextRun;
    } catch (error) {
      console.error('[Configurable Scheduler] 计算下次执行时间失败:', error);
      return null;
    }
  }

  /**
   * 计算下次执行时间（使用正确时区）
   */
  private getNextRunTime(cronExpression: string, timezone: string): Date | null {
    try {
      const parts = cronExpression.split(' ');
      if (parts.length < 2) return null;

      const minute = parseInt(parts[0]) || 0;
      const hour = parseInt(parts[1]) || 0;

      const now = new Date();
      const nowInTzStr = now.toLocaleString('en-US', { 
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });

      const [datePart, timePart] = nowInTzStr.split(', ');
      const [month, day, year] = datePart.split('/');
      const [currentHour, currentMinute] = timePart.split(':');

      const todayRunTimeStr = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+08:00`;
      const todayRunTime = new Date(todayRunTimeStr);
      
      const currentMinutes = parseInt(currentHour) * 60 + parseInt(currentMinute);
      const targetMinutes = hour * 60 + minute;
      
      if (currentMinutes >= targetMinutes) {
        const tomorrow = new Date(todayRunTime);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow;
      }

      return todayRunTime;
    } catch (error) {
      console.error('[Scheduler] 计算下次执行时间出错:', error);
      return null;
    }
  }

  /**
   * 更新下次执行时间到数据库
   */
  private async updateNextRunTime(nextRun: Date | null) {
    if (!this.dbConfig) return;

    try {
      const client = getSupabaseClient();
      await client
        .from('scheduler_configs')
        .update({
          next_run_at: nextRun ? nextRun.toISOString() : null,
        })
        .eq('id', this.dbConfig.id);
    } catch (error) {
      console.error('[Configurable Scheduler] 更新下次执行时间失败:', error);
    }
  }

  /**
   * 执行工作流
   */
  private async executeWorkflow(executionType: 'built-in' | 'scheduled') {
    const startTime = Date.now();

    try {
      const client = getSupabaseClient();
      const { data: workflowConfig, error } = await client
        .from('workflow_configs')
        .select('*')
        .eq('is_active', true)
        .limit(1)
        .single();

      if (error || !workflowConfig) {
        console.error('[Scheduler] 未找到有效的工作流配置');
        if (executionType === 'scheduled' && this.dbConfig) {
          await this.updateRunStatus('failed', 0);
        }
        return;
      }

      // 使用服务器端北京时间获取当前日期
      const currentDate = getCurrentBeijingDate();
      const logPrefix = executionType === 'built-in' ? '[BuiltIn Scheduler]' : '[Configurable Scheduler]';
      console.log(`${logPrefix} 执行日期: ${currentDate}`);

      // 调用异步工作流接口
      const response = await fetch(`${this.config?.workflowUrl || `http://localhost:5000`}/api/workflow/run`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_date: currentDate,
          api_key: workflowConfig.api_key,
          webhook_url: workflowConfig.webhook_url,
          workflow_id: workflowConfig.workflow_id,
          execution_type: executionType === 'built-in' ? 'built-in' : 'scheduled',
        }),
      });

      const result = await response.json();

      if (result.success && result.async) {
        // 异步模式：工作流已启动，等待执行完成
        console.log(`${logPrefix} 工作流已异步启动，logId: ${result.logId}`);
        
        // 异步模式下，标记为成功（工作流正在后台执行）
        if (executionType === 'scheduled' && this.dbConfig) {
          await this.updateRunStatus('success', Date.now() - startTime);
        }
      } else if (result.success) {
        console.log(`${logPrefix} 工作流执行成功`);
        if (executionType === 'scheduled' && this.dbConfig) {
          await this.updateRunStatus('success', Date.now() - startTime);
        }
      } else {
        console.error(`${logPrefix} 工作流启动失败:`, result.error);
        if (executionType === 'scheduled' && this.dbConfig) {
          await this.updateRunStatus('failed', Date.now() - startTime);
        }
      }
    } catch (error) {
      const executionTimeMs = Date.now() - startTime;
      console.error('[Scheduler] 执行出错:', error);
      if (executionType === 'scheduled' && this.dbConfig) {
        await this.updateRunStatus('error', executionTimeMs);
      }
    }
  }

  /**
   * 更新执行状态（仅用于可配置定时任务）
   */
  private async updateRunStatus(status: string, _executionTimeMs: number) {
    if (!this.dbConfig) return;

    const now = new Date();

    try {
      const client = getSupabaseClient();
      await client
        .from('scheduler_configs')
        .update({
          last_run_at: now.toISOString(),
          last_run_status: status,
        })
        .eq('id', this.dbConfig.id);

      this.dbConfig.last_run_at = now.toISOString();
      this.dbConfig.last_run_status = status;

      if (this.dbConfig.is_enabled) {
        this.calculateAndSaveNextRunTime(
          this.dbConfig.cron_expression,
          this.dbConfig.timezone
        );
      }
    } catch (error) {
      console.error('[Configurable Scheduler] 更新执行状态失败:', error);
    }
  }

  /**
   * 停止所有定时任务
   */
  stop() {
    if (this.builtInTask) {
      this.builtInTask.stop();
      this.builtInTask = null;
    }
    if (this.scheduledTask) {
      this.scheduledTask.stop();
      this.scheduledTask = null;
    }
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
    console.log('[Scheduler] 所有定时任务已停止');
  }

  /**
   * 手动触发一次执行
   */
  async triggerManually() {
    console.log('[Scheduler] 手动触发执行');
    await this.executeWorkflow('scheduled');
  }

  /**
   * 立即重新加载配置并重启定时任务
   */
  async reloadConfig() {
    console.log('[Configurable Scheduler] 立即重新加载配置');
    await this.loadConfigAndSchedule();
  }

  /**
   * 获取当前配置
   */
  getConfig(): SchedulerDBConfig | null {
    return this.dbConfig;
  }

  /**
   * 获取所有任务状态
   */
  getStatus(): {
    // 内置定时任务
    builtIn: {
      isRunning: boolean;
      cronExpression: string;
      timezone: string;
      nextRunAt: string | null;
      lastRunAt: string | null;
      nextRunAtFormatted: string | null;
      lastRunAtFormatted: string | null;
    };
    // 可配置定时任务
    configurable: {
      isRunning: boolean;
      isEnabled: boolean;
      cronExpression: string;
      timezone: string;
      nextRunAt: string | null;
      lastRunAt: string | null;
      lastRunStatus: string | null;
      nextRunAtFormatted: string | null;
      lastRunAtFormatted: string | null;
    };
  } {
    return {
      builtIn: {
        isRunning: this.builtInTask !== null,
        cronExpression: this.builtInConfig.cronExpression,
        timezone: this.builtInConfig.timezone,
        nextRunAt: this.builtInConfig.nextRunAt?.toISOString() || null,
        lastRunAt: this.builtInConfig.lastRunAt?.toISOString() || null,
        nextRunAtFormatted: formatBeijingTimeShort(this.builtInConfig.nextRunAt),
        lastRunAtFormatted: formatBeijingTimeShort(this.builtInConfig.lastRunAt),
      },
      configurable: {
        isRunning: this.scheduledTask !== null,
        isEnabled: this.dbConfig?.is_enabled ?? false,
        cronExpression: this.dbConfig?.cron_expression ?? '0 8 * * *',
        timezone: this.dbConfig?.timezone ?? 'Asia/Shanghai',
        nextRunAt: this.dbConfig?.next_run_at ?? null,
        lastRunAt: this.dbConfig?.last_run_at ?? null,
        lastRunStatus: this.dbConfig?.last_run_status ?? null,
        nextRunAtFormatted: formatBeijingTimeShort(this.dbConfig?.next_run_at ?? null),
        lastRunAtFormatted: formatBeijingTimeShort(this.dbConfig?.last_run_at ?? null),
      },
    };
  }
}

// 导出单例实例
export const workflowScheduler = new WorkflowScheduler();
