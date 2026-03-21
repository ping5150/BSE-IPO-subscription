import cron, { type ScheduledTask } from 'node-cron';

interface SchedulerConfig {
  workflowUrl: string;
  apiKey: string;
  webhookUrl?: string;
  workflowId?: string;
}

/**
 * 定时任务调度器
 * 每天早上8点自动执行工作流，更新公告数据
 */
export class WorkflowScheduler {
  private scheduledTask: ScheduledTask | null = null;
  private config: SchedulerConfig | null = null;

  /**
   * 初始化定时任务
   */
  init(config: SchedulerConfig) {
    this.config = config;
    
    // 每天8点执行（北京时间）
    // cron格式：秒 分 时 日 月 星期
    // '0 8 * * *' = 每天8点0分
    this.scheduledTask = cron.schedule('0 8 * * *', async () => {
      console.log('[Scheduler] 开始执行定时任务 - ' + new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }));
      await this.executeWorkflow();
    }, {
      timezone: 'Asia/Shanghai',
    });

    console.log('[Scheduler] 定时任务已启动，每天8点自动执行');
  }

  /**
   * 执行工作流
   */
  private async executeWorkflow() {
    if (!this.config) {
      console.error('[Scheduler] 配置未初始化');
      return;
    }

    try {
      const today = new Date();
      const currentDate = today.toISOString().split('T')[0];

      console.log(`[Scheduler] 执行日期: ${currentDate}`);

      // 调用内部API执行工作流
      const response = await fetch(`${this.config.workflowUrl}/api/workflow/run`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_date: currentDate,
          api_key: this.config.apiKey,
          webhook_url: this.config.webhookUrl,
          workflow_id: this.config.workflowId,
          execution_type: 'scheduled', // 标记为定时任务
        }),
      });

      const result = await response.json();

      if (result.success) {
        console.log('[Scheduler] 工作流执行成功');
      } else {
        console.error('[Scheduler] 工作流执行失败:', result.error);
      }
    } catch (error) {
      console.error('[Scheduler] 执行出错:', error);
    }
  }

  /**
   * 停止定时任务
   */
  stop() {
    if (this.scheduledTask) {
      this.scheduledTask.stop();
      console.log('[Scheduler] 定时任务已停止');
    }
  }

  /**
   * 手动触发一次执行（用于测试）
   */
  async triggerManually() {
    console.log('[Scheduler] 手动触发执行');
    await this.executeWorkflow();
  }
}

// 导出单例实例
export const workflowScheduler = new WorkflowScheduler();
