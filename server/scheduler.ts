import cron, { type ScheduledTask } from 'node-cron';
import { getSupabaseClient } from './src/storage/database/supabase-client';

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
 * 支持动态配置定时任务时间
 */
export class WorkflowScheduler {
  private scheduledTask: ScheduledTask | null = null;
  private config: SchedulerConfig | null = null;
  private dbConfig: SchedulerDBConfig | null = null;
  private refreshInterval: NodeJS.Timeout | null = null;

  /**
   * 初始化定时任务
   */
  init(config: SchedulerConfig) {
    this.config = config;
    this.loadConfigAndSchedule();
    
    // 每5分钟检查一次配置是否更新
    this.refreshInterval = setInterval(() => {
      this.checkConfigUpdate();
    }, 5 * 60 * 1000);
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
        console.error('[Scheduler] 加载配置失败:', error);
        return;
      }

      this.dbConfig = data as SchedulerDBConfig;
      this.scheduleTask();
    } catch (error) {
      console.error('[Scheduler] 加载配置出错:', error);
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
        console.log('[Scheduler] 检测到配置更新，重新加载定时任务');
        this.dbConfig = newConfig;
        this.scheduleTask();
      } else {
        this.dbConfig = newConfig;
      }
    } catch (error) {
      console.error('[Scheduler] 检查配置更新失败:', error);
    }
  }

  /**
   * 启动定时任务
   */
  private scheduleTask() {
    // 停止现有任务
    if (this.scheduledTask) {
      this.scheduledTask.stop();
      this.scheduledTask = null;
    }

    if (!this.dbConfig) {
      console.warn('[Scheduler] 无配置，跳过定时任务');
      return;
    }

    if (!this.dbConfig.is_enabled) {
      console.log('[Scheduler] 定时任务已禁用');
      this.updateNextRunTime(null);
      return;
    }

    const cronExpression = this.dbConfig.cron_expression;
    const timezone = this.dbConfig.timezone || 'Asia/Shanghai';

    // 验证 cron 表达式
    if (!cron.validate(cronExpression)) {
      console.error('[Scheduler] 无效的 cron 表达式:', cronExpression);
      return;
    }

    this.scheduledTask = cron.schedule(cronExpression, async () => {
      const now = new Date();
      console.log(`[Scheduler] 开始执行定时任务 - ${now.toLocaleString('zh-CN', { timeZone: timezone })}`);
      await this.executeWorkflow();
    }, {
      timezone: timezone,
    });

    // 计算下次执行时间
    this.calculateAndSaveNextRunTime(cronExpression, timezone);

    console.log(`[Scheduler] 定时任务已启动，cron: ${cronExpression}, 时区: ${timezone}`);
  }

  /**
   * 计算并保存下次执行时间
   */
  private async calculateAndSaveNextRunTime(cronExpression: string, timezone: string) {
    try {
      // 使用 cron-parser 计算下次执行时间（如果没有安装，使用简单估算）
      const nextRun = this.getNextRunTime(cronExpression, timezone);
      await this.updateNextRunTime(nextRun);
    } catch (error) {
      console.error('[Scheduler] 计算下次执行时间失败:', error);
    }
  }

  /**
   * 计算下次执行时间（简化版）
   */
  private getNextRunTime(cronExpression: string, timezone: string): Date | null {
    try {
      // 解析 cron 表达式（简化处理：假设是 '分 时 * * *' 格式）
      const parts = cronExpression.split(' ');
      if (parts.length < 2) return null;

      const minute = parseInt(parts[0]) || 0;
      const hour = parseInt(parts[1]) || 0;

      // 使用指定时区计算当前时间和下次执行时间
      const now = new Date();
      const nowInTz = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
      const tzOffset = nowInTz.getTime() - now.getTime();

      const next = new Date(now);
      next.setHours(hour, minute, 0, 0);
      next.setTime(next.getTime() + tzOffset);

      // 如果今天的执行时间已过，设为明天
      if (next <= now) {
        next.setDate(next.getDate() + 1);
      }

      return next;
    } catch {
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
      console.error('[Scheduler] 更新下次执行时间失败:', error);
    }
  }

  /**
   * 执行工作流
   */
  private async executeWorkflow() {
    const startTime = Date.now();

    try {
      // 每次执行时从数据库获取最新的工作流配置
      const client = getSupabaseClient();
      const { data: workflowConfig, error } = await client
        .from('workflow_configs')
        .select('*')
        .eq('is_active', true)
        .limit(1)
        .single();

      if (error || !workflowConfig) {
        console.error('[Scheduler] 未找到有效的工作流配置');
        await this.updateRunStatus('failed', 0);
        return;
      }

      const today = new Date();
      const currentDate = today.toISOString().split('T')[0];

      console.log(`[Scheduler] 执行日期: ${currentDate}`);

      // 调用内部API执行工作流，使用数据库中最新的配置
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
          execution_type: 'scheduled',
        }),
      });

      const result = await response.json();
      const executionTimeMs = Date.now() - startTime;

      if (result.success) {
        console.log('[Scheduler] 工作流执行成功');
        await this.updateRunStatus('success', executionTimeMs);
      } else {
        console.error('[Scheduler] 工作流执行失败:', result.error);
        await this.updateRunStatus('failed', executionTimeMs);
      }
    } catch (error) {
      const executionTimeMs = Date.now() - startTime;
      console.error('[Scheduler] 执行出错:', error);
      await this.updateRunStatus('error', executionTimeMs);
    }
  }

  /**
   * 更新执行状态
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

      // 更新本地缓存
      this.dbConfig.last_run_at = now.toISOString();
      this.dbConfig.last_run_status = status;

      // 重新计算下次执行时间
      if (this.dbConfig.is_enabled) {
        this.calculateAndSaveNextRunTime(
          this.dbConfig.cron_expression,
          this.dbConfig.timezone
        );
      }
    } catch (error) {
      console.error('[Scheduler] 更新执行状态失败:', error);
    }
  }

  /**
   * 停止定时任务
   */
  stop() {
    if (this.scheduledTask) {
      this.scheduledTask.stop();
      this.scheduledTask = null;
    }
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
    console.log('[Scheduler] 定时任务已停止');
  }

  /**
   * 手动触发一次执行
   */
  async triggerManually() {
    console.log('[Scheduler] 手动触发执行');
    await this.executeWorkflow();
  }

  /**
   * 立即重新加载配置并重启定时任务
   */
  async reloadConfig() {
    console.log('[Scheduler] 立即重新加载配置');
    await this.loadConfigAndSchedule();
  }

  /**
   * 获取当前配置
   */
  getConfig(): SchedulerDBConfig | null {
    return this.dbConfig;
  }

  /**
   * 获取任务状态
   */
  getStatus(): {
    isRunning: boolean;
    isEnabled: boolean;
    cronExpression: string;
    timezone: string;
    nextRunAt: string | null;
    lastRunAt: string | null;
    lastRunStatus: string | null;
  } {
    return {
      isRunning: this.scheduledTask !== null,
      isEnabled: this.dbConfig?.is_enabled ?? false,
      cronExpression: this.dbConfig?.cron_expression ?? '0 8 * * *',
      timezone: this.dbConfig?.timezone ?? 'Asia/Shanghai',
      nextRunAt: this.dbConfig?.next_run_at ?? null,
      lastRunAt: this.dbConfig?.last_run_at ?? null,
      lastRunStatus: this.dbConfig?.last_run_status ?? null,
    };
  }
}

// 导出单例实例
export const workflowScheduler = new WorkflowScheduler();
