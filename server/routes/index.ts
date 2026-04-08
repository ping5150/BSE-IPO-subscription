import { Router } from 'express';
import { getSupabaseClient } from '../src/storage/database/supabase-client';
import { formatBeijingTime, formatBeijingTimeShort, getCurrentBeijingDate } from '../utils/formatTime';

const router = Router();

// API 路由示例
router.get('/api/hello', (req, res) => {
  res.json({
    message: 'Hello from Express + Vite!',
    timestamp: new Date().toISOString(),
  });
});

router.post('/api/data', (req, res) => {
  const requestData = req.body;
  res.json({
    success: true,
    data: requestData,
    receivedAt: new Date().toISOString(),
  });
});

// 健康检查接口
router.get('/api/health', async (req, res) => {
  try {
    const client = getSupabaseClient();
    // 尝试简单查询来验证数据库连接
    const { error } = await client.from('workflow_configs').select('id').limit(1);
    
    res.json({
      status: 'ok',
      env: process.env.COZE_PROJECT_ENV,
      timestamp: new Date().toISOString(),
      database: error ? `error: ${error.message}` : 'connected',
      supabaseUrl: process.env.COZE_SUPABASE_URL ? 'configured' : 'missing',
    });
  } catch (error) {
    res.json({
      status: 'error',
      env: process.env.COZE_PROJECT_ENV,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'unknown',
      supabaseUrl: process.env.COZE_SUPABASE_URL ? 'configured' : 'missing',
    });
  }
});

// ==================== 外部定时触发接口 ====================

// 外部定时触发接口（供 cron-job.org 等外部服务调用）
router.get('/api/external/trigger', async (req, res) => {
  const apiKey = req.query.key as string;
  
  // 简单的 API Key 验证
  // 从环境变量读取配置的 API Key
  const validKey = process.env.EXTERNAL_TRIGGER_KEY;
  
  if (validKey && apiKey !== validKey) {
    return res.status(401).json({ error: '无效的 API Key' });
  }
  
  try {
    const client = getSupabaseClient();
    
    // 获取活跃的工作流配置
    const { data: configs, error: configError } = await client
      .from('workflow_configs')
      .select('*')
      .eq('is_active', true)
      .limit(1);
    
    if (configError || !configs || configs.length === 0) {
      return res.status(404).json({ error: '未找到活跃的工作流配置' });
    }
    
    const config = configs[0];
    const currentDate = getCurrentBeijingDate();
    
    // 创建执行日志
    const { data: logData, error: logError } = await client
      .from('workflow_logs')
      .insert({
        input_date: currentDate,
        input_config_id: config.id,
        execution_type: 'external',
        status: 'running',
        input_params: JSON.stringify({
          current_date: currentDate,
          source: 'external_trigger',
        }),
      })
      .select()
      .single();
    
    if (logError) {
      console.error('[External Trigger] 创建日志失败:', logError);
      return res.status(500).json({ error: '创建执行日志失败' });
    }
    
    console.log(`[External Trigger] 触发工作流执行，日期: ${currentDate}，logId: ${logData.id}`);
    
    // 异步执行工作流
    executeWorkflowAsync({
      logId: logData.id,
      currentDate,
      apiKey: config.api_key,
      webhookUrl: config.webhook_url || undefined,
      workflowId: config.workflow_id || undefined,
    }).catch(err => {
      console.error('[External Trigger] 工作流执行失败:', err);
    });
    
    res.json({
      success: true,
      message: '工作流已触发',
      logId: logData.id,
      executionDate: currentDate,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[External Trigger] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '触发失败' });
  }
});

// ==================== 工作流配置管理 ====================

// 获取工作流配置列表
router.get('/api/workflow/configs', async (req, res) => {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('workflow_configs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[Workflow Configs] Error:', error);
      return res.status(500).json({ error: '获取配置失败' });
    }

    res.json({ success: true, data });
  } catch (error) {
    console.error('[Workflow Configs] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '获取配置失败' });
  }
});

// 获取单个工作流配置
router.get('/api/workflow/configs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('workflow_configs')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('[Workflow Config] Error:', error);
      return res.status(404).json({ error: '配置不存在' });
    }

    res.json({ success: true, data });
  } catch (error) {
    console.error('[Workflow Config] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '获取配置失败' });
  }
});

// 创建工作流配置
router.post('/api/workflow/configs', async (req, res) => {
  try {
    const { name, apiKey, workflowId, webhookUrl, description } = req.body;

    if (!name || !apiKey) {
      return res.status(400).json({ error: '缺少必要参数：name 和 apiKey' });
    }

    if (!workflowId && !webhookUrl) {
      return res.status(400).json({ error: '必须提供 workflowId 或 webhookUrl' });
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('workflow_configs')
      .insert({
        name,
        api_key: apiKey,
        workflow_id: workflowId || null,
        webhook_url: webhookUrl || null,
        description: description || '',
        is_active: true,
      })
      .select()
      .single();

    if (error) {
      console.error('[Create Workflow Config] Error:', error);
      return res.status(500).json({ error: '创建配置失败' });
    }

    res.json({ success: true, data });
  } catch (error) {
    console.error('[Create Workflow Config] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '创建配置失败' });
  }
});

// 更新工作流配置
router.put('/api/workflow/configs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, apiKey, workflowId, description, isActive } = req.body;

    const client = getSupabaseClient();
    const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() };
    
    if (name) updateData.name = name;
    if (apiKey) updateData.api_key = apiKey;
    if (workflowId) updateData.workflow_id = workflowId;
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.is_active = isActive;

    const { data, error } = await client
      .from('workflow_configs')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[Update Workflow Config] Error:', error);
      return res.status(500).json({ error: '更新配置失败' });
    }

    res.json({ success: true, data });
  } catch (error) {
    console.error('[Update Workflow Config] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '更新配置失败' });
  }
});

// 删除工作流配置
router.delete('/api/workflow/configs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const client = getSupabaseClient();
    const { error } = await client
      .from('workflow_configs')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('[Delete Workflow Config] Error:', error);
      return res.status(500).json({ error: '删除配置失败' });
    }

    res.json({ success: true, message: '配置已删除' });
  } catch (error) {
    console.error('[Delete Workflow Config] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '删除配置失败' });
  }
});

// ==================== 工作流执行 ====================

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

/**
 * 异步执行工作流的内部函数
 */
async function executeWorkflowAsync(params: {
  logId: number;
  currentDate: string;
  apiKey: string;
  webhookUrl?: string;
  workflowId?: string;
}) {
  const startTime = Date.now();
  const { logId, currentDate, apiKey, webhookUrl, workflowId } = params;

  try {
    // 优先使用Webhook方式
    if (webhookUrl) {
      console.log(`[Workflow Async] Calling webhook ${webhookUrl} with date: ${currentDate}`);
      
      const response = await fetchWithTimeout(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          query: '',
          current_date: currentDate,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`工作流Webhook调用失败: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const result = await response.json();
      console.log('[Workflow Async] Webhook response received');
      await saveWorkflowResult(logId, result, currentDate, Date.now() - startTime);
      return;
    }

    // 传统方式：使用workflow_id
    if (!workflowId) {
      throw new Error('缺少Workflow ID或Webhook URL');
    }

    console.log(`[Workflow Async] Calling workflow ${workflowId} with date: ${currentDate}`);

    const response = await fetchWithTimeout('https://api.coze.cn/v1/workflow/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        workflow_id: workflowId,
        parameters: {
          input: {
            current_date: currentDate,
          },
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`工作流API调用失败: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const result = await response.json();
    console.log('[Workflow Async] Response received');
    await saveWorkflowResult(logId, result, currentDate, Date.now() - startTime);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '工作流调用失败';
    const executionTimeMs = Date.now() - startTime;
    console.error('[Workflow Async] Error:', errorMessage);
    
    // 更新日志记录为失败
    try {
      const client = getSupabaseClient();
      await client
        .from('workflow_logs')
        .update({
          status: 'failed',
          error_message: errorMessage,
          execution_time_ms: executionTimeMs,
        })
        .eq('id', logId);
    } catch (logError) {
      console.error('[Workflow Log] Failed to update log:', logError);
    }
  }
}

/**
 * 保存工作流执行结果
 */
async function saveWorkflowResult(logId: number, result: any, currentDate: string, executionTimeMs: number) {
  // 自动保存结果到数据库
  const markdownContent = result.data?.markdown_content || result.markdown_content;
  if (markdownContent) {
    try {
      const client = getSupabaseClient();
      await client
        .from('announcements')
        .insert({
          content: markdownContent,
          markdown_content: markdownContent,
          current_date: currentDate,
        });
      console.log('[Workflow] Result saved to database');
    } catch (saveError) {
      console.error('[Workflow] Failed to save result:', saveError);
    }
  }

  // 更新日志记录为成功
  try {
    const client = getSupabaseClient();
    await client
      .from('workflow_logs')
      .update({
        status: 'success',
        output_data: JSON.stringify(result.data || result),
        execution_time_ms: executionTimeMs,
      })
      .eq('id', logId);
  } catch (error) {
    console.error('[Workflow Log] Failed to update log:', error);
  }
}

// 扣子工作流调用接口（异步模式）
router.post('/api/workflow/run', async (req, res) => {
  const { current_date, api_key, workflow_id, webhook_url, config_id, execution_type = 'manual' } = req.body;

  let apiKey = api_key;
  let workflowId = workflow_id;
  let webhookUrl = webhook_url;
  let logId: number | null = null;

  // 验证必要参数
  if (!current_date) {
    return res.status(400).json({ error: '缺少必要参数：current_date' });
  }

  try {
    // 如果提供了config_id，从数据库读取配置
    if (config_id) {
      const client = getSupabaseClient();
      const { data: config, error } = await client
        .from('workflow_configs')
        .select('*')
        .eq('id', config_id)
        .eq('is_active', true)
        .single();

      if (error || !config) {
        return res.status(400).json({ error: '配置不存在或未启用' });
      }

      apiKey = config.api_key;
      workflowId = config.workflow_id;
      webhookUrl = config.webhook_url;
    }

    if (!apiKey) {
      return res.status(400).json({ error: '缺少API Key' });
    }

    // 创建初始日志记录（状态为 running）
    const inputParams = JSON.stringify({ current_date, config_id });
    const client = getSupabaseClient();
    
    // 确保 config_id 是整数或 null
    const configIdValue = config_id 
      ? (typeof config_id === 'number' ? config_id : parseInt(config_id as string))
      : null;
    
    console.log('[Workflow Run] 创建日志, input_date:', current_date, ', config_id:', configIdValue);
    
    const { data: logData, error: logError } = await client
      .from('workflow_logs')
      .insert({
        input_date: current_date,
        input_config_id: configIdValue,
        execution_type: execution_type,
        status: 'running',
        input_params: inputParams,
      })
      .select()
      .single();
    
    if (logError) {
      console.error('[Workflow Run] 创建日志失败:', logError);
      console.error('[Workflow Run] 错误详情:', JSON.stringify(logError, null, 2));
      return res.status(500).json({ 
        error: '创建执行日志失败', 
        detail: logError.message || '数据库操作失败',
        code: logError.code 
      });
    }
    
    logId = logData?.id;

    if (!logId) {
      console.error('[Workflow Run] 日志ID为空，logData:', logData);
      return res.status(500).json({ error: '创建执行日志失败：无法获取日志ID' });
    }

    // 立即返回，告诉前端任务已创建
    res.json({
      success: true,
      async: true,
      logId: logId,
      status: 'running',
      message: '工作流已开始执行，请轮询查询状态',
    });

    // 在后台异步执行工作流（不阻塞响应）
    executeWorkflowAsync({
      logId,
      currentDate: current_date,
      apiKey,
      webhookUrl,
      workflowId,
    }).catch(err => {
      console.error('[Workflow Async] Uncaught error:', err);
    });

  } catch (error) {
    console.error('[Workflow Run] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '启动工作流失败' });
  }
});

// 查询工作流执行状态
router.get('/api/workflow/status/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const client = getSupabaseClient();
    
    const { data, error } = await client
      .from('workflow_logs')
      .select('id, status, error_message, execution_time_ms, created_at, output_data')
      .eq('id', id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: '执行记录不存在' });
    }

    // 解析输出数据
    let outputData = null;
    if (data.output_data) {
      try {
        outputData = JSON.parse(data.output_data);
      } catch {
        outputData = data.output_data;
      }
    }

    res.json({
      success: true,
      data: {
        id: data.id,
        status: data.status,
        errorMessage: data.error_message,
        executionTimeMs: data.execution_time_ms,
        createdAt: data.created_at,
        outputData: outputData,
      },
    });
  } catch (error) {
    console.error('[Workflow Status] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '查询状态失败' });
  }
});

// ==================== 公告历史管理 ====================

// 获取公告历史列表
router.get('/api/announcements', async (req, res) => {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      console.error('[Announcements] Error:', error);
      return res.status(500).json({ error: '获取公告历史失败' });
    }

    res.json({ success: true, data });
  } catch (error) {
    console.error('[Announcements] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '获取公告历史失败' });
  }
});

// 保存公告
router.post('/api/announcements', async (req, res) => {
  try {
    const { content, markdownContent, currentDate } = req.body;

    if (!content || !markdownContent || !currentDate) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('announcements')
      .insert({
        content,
        markdown_content: markdownContent,
        current_date: currentDate,
      })
      .select()
      .single();

    if (error) {
      console.error('[Save Announcement] Error:', error);
      return res.status(500).json({ error: '保存公告失败' });
    }

    res.json({ success: true, data });
  } catch (error) {
    console.error('[Save Announcement] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '保存公告失败' });
  }
});

// 获取最新公告
router.get('/api/announcements/latest', async (req, res) => {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.error('[Latest Announcement] Error:', error);
      return res.status(404).json({ error: '暂无公告' });
    }

    res.json({ success: true, data });
  } catch (error) {
    console.error('[Latest Announcement] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '获取公告失败' });
  }
});

// ==================== 工作流日志管理 ====================

// 获取日志列表
router.get('/api/workflow/logs', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const client = getSupabaseClient();
    
    const { data, error } = await client
      .from('workflow_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('[Workflow Logs] Error:', error);
      return res.status(500).json({ error: '获取日志失败' });
    }

    // 添加格式化后的北京时间
    const formattedData = data?.map(log => ({
      ...log,
      created_at_formatted: formatBeijingTime(log.created_at),
    }));

    res.json({ success: true, data: formattedData });
  } catch (error) {
    console.error('[Workflow Logs] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '获取日志失败' });
  }
});

// 获取单个日志详情
router.get('/api/workflow/logs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const client = getSupabaseClient();
    
    const { data, error } = await client
      .from('workflow_logs')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('[Workflow Log] Error:', error);
      return res.status(404).json({ error: '日志不存在' });
    }

    // 添加格式化后的北京时间
    const formattedData = {
      ...data,
      created_at_formatted: formatBeijingTime(data.created_at),
    };

    res.json({ success: true, data: formattedData });
  } catch (error) {
    console.error('[Workflow Log] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '获取日志失败' });
  }
});

// 保存日志
router.post('/api/workflow/logs', async (req, res) => {
  try {
    const { inputDate, inputConfigId, executionType, status, inputParams, outputData, errorMessage, executionTimeMs } = req.body;

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('workflow_logs')
      .insert({
        input_date: inputDate,
        input_config_id: inputConfigId,
        execution_type: executionType || 'manual',
        status: status || 'pending',
        input_params: inputParams,
        output_data: outputData,
        error_message: errorMessage,
        execution_time_ms: executionTimeMs,
      })
      .select()
      .single();

    if (error) {
      console.error('[Save Workflow Log] Error:', error);
      return res.status(500).json({ error: '保存日志失败' });
    }

    res.json({ success: true, data });
  } catch (error) {
    console.error('[Save Workflow Log] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '保存日志失败' });
  }
});

// ==================== 定时任务配置管理 ====================

import cron from 'node-cron';
import { workflowScheduler } from '../scheduler';

// 获取定时任务配置
router.get('/api/scheduler/config', async (req, res) => {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('scheduler_configs')
      .select('*')
      .limit(1)
      .single();

    // 如果没有配置，返回默认配置
    if (error || !data) {
      const defaultConfig = {
        id: null,
        name: '每日公告更新',
        cron_expression: '0 8 * * *',
        timezone: 'Asia/Shanghai',
        is_enabled: true,
        last_run_at: null,
        next_run_at: null,
        last_run_status: null,
        last_run_at_formatted: null,
        next_run_at_formatted: null,
      };
      return res.json({ success: true, data: defaultConfig });
    }

    // 添加格式化后的北京时间
    const formattedData = {
      ...data,
      last_run_at_formatted: formatBeijingTimeShort(data.last_run_at),
      next_run_at_formatted: formatBeijingTimeShort(data.next_run_at),
    };

    res.json({ success: true, data: formattedData });
  } catch (error) {
    console.error('[Scheduler Config] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '获取定时任务配置失败' });
  }
});

// 更新或创建定时任务配置（upsert）
router.put('/api/scheduler/config', async (req, res) => {
  try {
    const { cronExpression, timezone, isEnabled, name } = req.body;

    // 验证 cron 表达式
    if (cronExpression && !cron.validate(cronExpression)) {
      return res.status(400).json({ error: '无效的 cron 表达式' });
    }

    const client = getSupabaseClient();
    
    // 先获取现有配置
    const { data: existingConfig } = await client
      .from('scheduler_configs')
      .select('*')
      .limit(1)
      .single();

    let data, error;

    if (existingConfig) {
      // 更新现有配置
      const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (cronExpression !== undefined) updateData.cron_expression = cronExpression;
      if (timezone !== undefined) updateData.timezone = timezone;
      if (isEnabled !== undefined) updateData.is_enabled = isEnabled;
      if (name !== undefined) updateData.name = name;

      const result = await client
        .from('scheduler_configs')
        .update(updateData)
        .eq('id', existingConfig.id)
        .select()
        .single();
      data = result.data;
      error = result.error;
    } else {
      // 创建新配置
      const result = await client
        .from('scheduler_configs')
        .insert({
          name: name || '每日公告更新',
          cron_expression: cronExpression || '0 8 * * *',
          timezone: timezone || 'Asia/Shanghai',
          is_enabled: isEnabled !== undefined ? isEnabled : true,
        })
        .select()
        .single();
      data = result.data;
      error = result.error;
    }

    if (error) {
      console.error('[Update Scheduler Config] Error:', error);
      return res.status(500).json({ error: '保存定时任务配置失败' });
    }

    // 立即刷新调度器配置
    await workflowScheduler.reloadConfig();

    res.json({ success: true, data, message: '配置已保存并立即生效' });
  } catch (error) {
    console.error('[Update Scheduler Config] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '保存定时任务配置失败' });
  }
});

// 获取定时任务状态
router.get('/api/scheduler/status', (req, res) => {
  try {
    const status = workflowScheduler.getStatus();
    res.json({ success: true, data: status });
  } catch (error) {
    console.error('[Scheduler Status] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '获取定时任务状态失败' });
  }
});

// 手动触发定时任务
router.post('/api/scheduler/trigger', async (req, res) => {
  try {
    await workflowScheduler.triggerManually();
    res.json({ success: true, message: '定时任务已手动触发' });
  } catch (error) {
    console.error('[Scheduler Trigger] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '触发定时任务失败' });
  }
});

// 验证 cron 表达式
router.post('/api/scheduler/validate-cron', (req, res) => {
  try {
    const { cronExpression } = req.body;
    
    if (!cronExpression) {
      return res.status(400).json({ error: '缺少 cron 表达式' });
    }

    const isValid = cron.validate(cronExpression);
    
    // 解析 cron 表达式的含义
    const parts = cronExpression.split(' ');
    let description = '';
    
    if (parts.length === 5) {
      const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;
      
      if (dayOfMonth === '*' && month === '*' && dayOfWeek === '*') {
        if (minute === '0') {
          description = `每天 ${hour} 点执行`;
        } else {
          description = `每天 ${hour}:${minute.padStart(2, '0')} 执行`;
        }
      } else if (dayOfWeek !== '*') {
        const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        const dayNames = dayOfWeek.split(',').map((d: string) => weekdays[parseInt(d)] || d).join('、');
        description = `每${dayNames} ${hour}:${minute.padStart(2, '0')} 执行`;
      } else {
        description = `每月 ${dayOfMonth} 号 ${hour}:${minute.padStart(2, '0')} 执行`;
      }
    }

    res.json({ success: true, data: { isValid, description } });
  } catch (error) {
    console.error('[Validate Cron] Error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : '验证失败' });
  }
});

export default router;
