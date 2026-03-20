import { Router } from 'express';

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

// 扣子工作流调用接口
router.post('/api/workflow/run', async (req, res) => {
  try {
    const { current_date, api_key, workflow_id } = req.body;

    // 验证参数
    if (!current_date || !api_key || !workflow_id) {
      return res.status(400).json({
        error: '缺少必要参数：current_date, api_key, workflow_id',
      });
    }

    console.log(`[Workflow] Calling workflow ${workflow_id} with date: ${current_date}`);

    // 调用扣子工作流API
    const response = await fetch('https://api.coze.cn/v1/workflow/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${api_key}`,
      },
      body: JSON.stringify({
        workflow_id: workflow_id,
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

    // 返回工作流结果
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

export default router;
