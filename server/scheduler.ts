import cron, { type ScheduledTask } from 'node-cron';
import { getSupabaseClient } from './src/storage/database/supabase-client';
import { formatBeijingTimeShort, getCurrentBeijingDate } from './utils/formatTime';

// 工作流调用超时时间（10分钟）
const WORKFLOW_TIMEOUT_MS = 10 * 60 * 1000;

/**
 * 带超时的 fetch 调用
 */
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number = WORKFLOW_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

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

interface BuiltinSchedulerState {
  id: number;
  last_run_at: string | null;
  last_run_date: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * 定时任务调度器
 * 包含：
 * 1. 内置定时任务：每天 6:00、8:30、18:00 执行（不可配置）
 * 2. 可配置定时任务：从数据库读取配置
 */
export class WorkflowScheduler {
  // 内置定时任务（多个时间点）
  private builtInTasks: ScheduledTask[] = [];
  private builtInSchedules = [
    { cron: '0 6 * * *', name: '早班 06:00' },
    { cron: '30 8 * * *', name: '上午 08:30' },
    { cron: '0 18 * * *', name: '晚班 18:00' },
  ];
  private builtInConfig = {
    timezone: 'Asia/Shanghai',
    lastRunAt: null as Date | null,
    nextRunAt: null as Date | null,
  };
  private builtInState: BuiltinSchedulerState | null = null;

  // 可配置定时任务
  private scheduledTask: ScheduledTask | null = null;
  private config: SchedulerConfig | null = null;
  private dbConfig: SchedulerDBConfig | null = null;
  private refreshInterval: NodeJS.Timeout | null = null;

  /**
   * 初始化定时任务
   */
  async init(config: SchedulerConfig) {
    this.config = config;
    
    // 加载内置任务状态并启动
    await this.loadBuiltInStateAndStart();
    
    // 加载并启动可配置定时任务
    await this.loadConfigAndSchedule();
    
    // 每5分钟检查一次配置是否更新
    this.refreshInterval = setInterval(() => {
      this.checkConfigUpdate();
    }, 5 * 60 * 1000);
  }

  /**
   * 加载内置任务状态并启动
   */
  private async loadBuiltInStateAndStart() {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('builtin_scheduler_state')
        .select('*')
        .eq('id', 1)
        .single();

      if (error) {
        console.error('[BuiltIn Scheduler] 加载状态失败:', error);
      } else {
        this.builtInState = data as BuiltinSchedulerState;
        if (this.builtInState?.last_run_at) {
          this.builtInConfig.lastRunAt = new Date(this.builtInState.last_run_at);
        }
        console.log('[BuiltIn Scheduler] 已从数据库加载上次执行时间:', 
          this.builtInState?.last_run_date || '无记录');
      }
    } catch (error) {
      console.error('[BuiltIn Scheduler] 加载状态出错:', error);
    }

    // 启动多个内置定时任务
    await this.startBuiltInTasks();
  }

  /**
   * 启动多个内置定时任务
   */
  private async startBuiltInTasks() {
    const timezone = this.builtInConfig.timezone;
    
    // 检查是否需要在启动时立即执行（补执行）
    await this.checkAndExecuteOnStartup();
    
    // 为每个时间点创建定时任务
    for (const schedule of this.builtInSchedules) {
      const task = cron.schedule(schedule.cron, async () => {
        const now = new Date();
        const nowInTz = now.toLocaleString('zh-CN', { timeZone: timezone });
        console.log(`[BuiltIn Scheduler] ===== ${schedule.name} 触发 =====`);
        console.log(`[BuiltIn Scheduler] 触发时间(${timezone}): ${nowInTz}`);
        
        await this.executeBuiltInTask();
      }, {
        timezone: timezone,
      });
      
      this.builtInTasks.push(task);
      console.log(`[BuiltIn Scheduler] 已注册 ${schedule.name} 定时任务`);
    }

    // 计算下次执行时间
    this.builtInConfig.nextRunAt = this.getNextRunTime(this.builtInSchedules[0].cron, timezone);
    const nextRunInTz = this.builtInConfig.nextRunAt?.toLocaleString('zh-CN', { timeZone: timezone });
    console.log(`[BuiltIn Scheduler] ===== 内置定时任务已启动 =====`);
    console.log(`[BuiltIn Scheduler] 时区: ${timezone}`);
    console.log(`[BuiltIn Scheduler] 执行时间点: 06:00、08:30、18:00`);
    console.log(`[BuiltIn Scheduler] 下次执行: ${nextRunInTz}`);
  }

  /**
   * 检查是否需要在启动时立即执行
   * 条件：当前时间已过6点，且当天尚未执行
   */
  private async checkAndExecuteOnStartup() {
    const timezone = this.builtInConfig.timezone;
    const now = new Date();
    
    // 获取当前北京时间
    const nowInTz = now.toLocaleString('zh-CN', { 
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    
    // 解析当前时间
    const [datePart, timePart] = nowInTz.split(' ');
    const [year, month, day] = datePart.split('/');
    const [hour, minute] = timePart.split(':');
    
    const currentHour = parseInt(hour);
    const currentMinute = parseInt(minute);
    const todayDate = `${year}-${month}-${day}`;
    
    // 检查当前时间是否已过6点
    const isPastSixAM = currentHour > 6 || (currentHour === 6 && currentMinute > 0);
    
    // 检查今天是否已执行
    const lastRunDate = this.builtInState?.last_run_date;
    const hasRunToday = lastRunDate === todayDate;
    
    if (isPastSixAM && !hasRunToday) {
      console.log(`[BuiltIn Scheduler] 检测到当前时间已过6点且今天未执行，立即执行任务`);
      console.log(`[BuiltIn Scheduler] 当前时间: ${nowInTz}, 上次执行日期: ${lastRunDate || '无'}`);
      await this.executeBuiltInTask();
    } else if (hasRunToday) {
      console.log(`[BuiltIn Scheduler] 今天已执行过，无需重复执行`);
    } else {
      console.log(`[BuiltIn Scheduler] 当前时间未到6点，等待定时触发`);
    }
  }

  /**
   * 执行内置任务并更新数据库状态
   */
  private async executeBuiltInTask() {
    const now = new Date();
    const timezone = this.builtInConfig.timezone;
    const nowInTz = now.toLocaleString('zh-CN', { timeZone: timezone });
    
    this.builtInConfig.lastRunAt = now;
    
    // 执行工作流
    await this.executeWorkflow('built-in');
    
    // 更新数据库状态
    const todayDate = getCurrentBeijingDate();
    try {
      const client = getSupabaseClient();
      await client
        .from('builtin_scheduler_state')
        .update({
          last_run_at: now.toISOString(),
          last_run_date: todayDate,
          updated_at: new Date().toISOString(),
        })
        .eq('id', 1);
      
      console.log(`[BuiltIn Scheduler] 已更新数据库状态: last_run_date=${todayDate}`);
    } catch (error) {
      console.error('[BuiltIn Scheduler] 更新数据库状态失败:', error);
    }
    
    // 更新下次执行时间（使用第一个时间点）
    this.builtInConfig.nextRunAt = this.getNextRunTime(this.builtInSchedules[0].cron, timezone);
    const nextRunInTz = this.builtInConfig.nextRunAt?.toLocaleString('zh-CN', { timeZone: timezone });
    console.log(`[BuiltIn Scheduler] 下次执行时间: ${nextRunInTz}`);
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

      // 调用异步工作流接口（带超时控制）
      const response = await fetchWithTimeout(`${this.config?.workflowUrl || `http://localhost:5000`}/api/workflow/run`, {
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
    // 停止所有内置定时任务
    for (const task of this.builtInTasks) {
      task.stop();
    }
    this.builtInTasks = [];
    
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
      cronExpressions: string[];
      timezone: string;
      nextRunAt: string | null;
      lastRunAt: string | null;
      lastRunDate: string | null;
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
        isRunning: this.builtInTasks.length > 0,
        cronExpressions: this.builtInSchedules.map(s => s.cron),
        timezone: this.builtInConfig.timezone,
        nextRunAt: this.builtInConfig.nextRunAt?.toISOString() || null,
        lastRunAt: this.builtInConfig.lastRunAt?.toISOString() || null,
        lastRunDate: this.builtInState?.last_run_date || null,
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
