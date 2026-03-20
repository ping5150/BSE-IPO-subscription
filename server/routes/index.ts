import { Router } from 'express';
import { getSupabaseClient } from '../src/storage/database/supabase-client';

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
router.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    env: process.env.COZE_PROJECT_ENV,
    timestamp: new Date().toISOString(),
  });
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

// 扣子工作流调用接口
router.post('/api/workflow/run', async (req, res) => {
  try {
    const { current_date, api_key, workflow_id, webhook_url, config_id } = req.body;

    let apiKey = api_key;
    let workflowId = workflow_id;
    let webhookUrl = webhook_url;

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
        return res.status(404).json({ error: '配置不存在或未启用' });
      }

      apiKey = config.api_key;
      workflowId = config.workflow_id;
      webhookUrl = config.webhook_url;
    }

    // 验证参数
    if (!current_date) {
      return res.status(400).json({ error: '缺少必要参数：current_date' });
    }

    if (!apiKey) {
      return res.status(400).json({ error: '缺少API Key' });
    }

    // 优先使用Webhook方式
    if (webhookUrl) {
      console.log(`[Workflow] Calling webhook ${webhookUrl} with date: ${current_date}`);
      
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          query: '',
          current_date: current_date,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[Workflow] Webhook error: ${response.status} - ${errorText}`);
        return res.status(response.status).json({
          error: `工作流Webhook调用失败: ${response.status} ${response.statusText}`,
          details: errorText,
        });
      }

      const result = await response.json();
      console.log('[Workflow] Webhook response received:', JSON.stringify(result, null, 2));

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
              current_date: current_date,
            });
          console.log('[Workflow] Result saved to database');
        } catch (saveError) {
          console.error('[Workflow] Failed to save result:', saveError);
          // 保存失败不影响返回结果
        }
      }

      return res.json({
        success: true,
        data: result.data || result,
      });
    }

    // 传统方式：使用workflow_id
    if (!workflowId) {
      return res.status(400).json({ error: '缺少Workflow ID或Webhook URL' });
    }

    console.log(`[Workflow] Calling workflow ${workflowId} with date: ${current_date}`);

    const response = await fetch('https://api.coze.cn/v1/workflow/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        workflow_id: workflowId,
        parameters: {
          input: {
            current_date: current_date,
          },
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Workflow] API error: ${response.status} - ${errorText}`);
      return res.status(response.status).json({
        error: `工作流API调用失败: ${response.status} ${response.statusText}`,
        details: errorText,
      });
    }

    const result = await response.json();
    console.log('[Workflow] Response received:', JSON.stringify(result, null, 2));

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
            current_date: current_date,
          });
        console.log('[Workflow] Result saved to database');
      } catch (saveError) {
        console.error('[Workflow] Failed to save result:', saveError);
        // 保存失败不影响返回结果
      }
    }

    res.json({
      success: true,
      data: result.data || result,
    });
  } catch (error) {
    console.error('[Workflow] Error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : '工作流调用失败',
    });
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

export default router;
