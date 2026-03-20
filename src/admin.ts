import './index.css';

interface WorkflowResponse {
  formatted_result?: {
    summary?: {
      total_count: number;
      description: string;
    };
    stocks?: Array<{
      stock_name: string;
      stock_code: string;
      subscription_date: string;
      issue_date: string;
      issue_price: string;
      max_subscription_amount: string;
      threshold_amount: string;
      issue_quantity: string;
      listing_date: string;
      pe_ratio: string;
      company_intro: string;
    }>;
  };
  markdown_content?: string;
  docx_url?: string;
}

export function initAdmin(): void {
  const app = document.getElementById('app');

  if (!app) {
    console.error('App element not found');
    return;
  }

  // 检查环境
  const hostname = window.location.hostname;
  const isProduction = hostname !== 'localhost' && !hostname.includes('dev');

  // 获取今天的日期，格式为YYYY-MM-DD
  const today = new Date();
  const defaultDate = today.toISOString().split('T')[0];

  app.innerHTML = `
    <div class="min-h-screen bg-gray-50">
      <!-- 顶部导航栏 -->
      <header class="bg-white shadow-sm border-b border-gray-200">
        <div class="max-w-6xl mx-auto px-6 py-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mr-3">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
              </div>
              <div>
                <h1 class="text-xl font-bold text-gray-800">后台管理</h1>
                <p class="text-sm text-gray-500">北交所打新公告生成</p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              ${isProduction ? '' : `
              <a href="/?isManage=true" class="text-blue-600 hover:text-blue-700 text-sm font-medium">
                查看前台页面 →
              </a>
              `}
            </div>
          </div>
        </div>
      </header>

      <!-- 主内容区 -->
      <main class="max-w-6xl mx-auto px-6 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <!-- 左侧：输入配置 -->
          <div class="space-y-6">
            <!-- 输入区 -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="px-6 py-4 border-b border-gray-100 bg-gray-50">
                <div class="flex items-center">
                  <div class="w-1 h-5 bg-blue-500 rounded-full mr-3"></div>
                  <h2 class="text-lg font-semibold text-gray-800">输入配置</h2>
                </div>
              </div>
              
              <div class="p-6 space-y-5">
                <!-- 日期输入 -->
                <div>
                  <label for="currentDate" class="block text-sm font-medium text-gray-700 mb-2">
                    当前日期
                  </label>
                  <input 
                    type="date" 
                    id="currentDate" 
                    value="${defaultDate}"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900"
                  />
                  <p class="mt-2 text-xs text-gray-500">作为工作流的入参 current_date 的值</p>
                </div>

                <!-- API配置 -->
                <div>
                  <label for="apiKey" class="block text-sm font-medium text-gray-700 mb-2">
                    API Key
                  </label>
                  <input 
                    type="password" 
                    id="apiKey" 
                    placeholder="请输入扣子 API Key"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900"
                  />
                </div>

                <div>
                  <label for="workflowId" class="block text-sm font-medium text-gray-700 mb-2">
                    Workflow ID
                  </label>
                  <input 
                    type="text" 
                    id="workflowId" 
                    placeholder="请输入工作流 ID"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900"
                  />
                </div>
              </div>
            </div>

            <!-- 启动按钮 -->
            <button 
              id="runWorkflow" 
              class="w-full py-3 px-6 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span id="buttonText">启动工作流</span>
            </button>
          </div>

          <!-- 右侧：输出结果 -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="px-6 py-4 border-b border-gray-100 bg-gray-50">
              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <div class="w-1 h-5 bg-green-500 rounded-full mr-3"></div>
                  <h2 class="text-lg font-semibold text-gray-800">输出结果</h2>
                </div>
                <button 
                  id="copyResult" 
                  class="text-sm text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled
                >
                  复制内容
                </button>
              </div>
            </div>
            
            <div class="p-6">
              <!-- 状态提示 -->
              <div id="statusMessage" class="hidden mb-4 p-3 rounded-lg text-sm"></div>
              
              <!-- 输出文本区域 -->
              <textarea 
                id="outputContent" 
                rows="16"
                placeholder="工作流输出结果将显示在这里..."
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-700 text-sm font-mono resize-none bg-gray-50"
                readonly
              ></textarea>
            </div>
          </div>

        </div>
      </main>
    </div>
  `;

  // 获取元素
  const runButton = document.getElementById('runWorkflow') as HTMLButtonElement;
  const buttonText = document.getElementById('buttonText') as HTMLSpanElement;
  const currentDateInput = document.getElementById('currentDate') as HTMLInputElement;
  const apiKeyInput = document.getElementById('apiKey') as HTMLInputElement;
  const workflowIdInput = document.getElementById('workflowId') as HTMLInputElement;
  const outputContent = document.getElementById('outputContent') as HTMLTextAreaElement;
  const statusMessage = document.getElementById('statusMessage') as HTMLDivElement;
  const copyButton = document.getElementById('copyResult') as HTMLButtonElement;

  // 显示状态消息
  function showStatus(message: string, type: 'success' | 'error' | 'info') {
    statusMessage.textContent = message;
    statusMessage.className = `mb-4 p-3 rounded-lg text-sm ${
      type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' :
      type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' :
      'bg-blue-50 text-blue-700 border border-blue-200'
    }`;
    statusMessage.classList.remove('hidden');
  }

  // 隐藏状态消息
  function hideStatus() {
    statusMessage.classList.add('hidden');
  }

  // 启动工作流
  runButton.addEventListener('click', async () => {
    const currentDate = currentDateInput.value;
    const apiKey = apiKeyInput.value;
    const workflowId = workflowIdInput.value;

    // 验证输入
    if (!currentDate) {
      showStatus('请选择日期', 'error');
      return;
    }

    if (!apiKey) {
      showStatus('请输入 API Key', 'error');
      return;
    }

    if (!workflowId) {
      showStatus('请输入 Workflow ID', 'error');
      return;
    }

    // 禁用按钮，显示加载状态
    runButton.disabled = true;
    buttonText.textContent = '执行中...';
    hideStatus();
    outputContent.value = '';

    try {
      showStatus('正在调用工作流...', 'info');

      // 调用后端API
      const response = await fetch('/api/workflow/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_date: currentDate,
          api_key: apiKey,
          workflow_id: workflowId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || '工作流调用失败');
      }

      // 解析返回结果
      const workflowResult: WorkflowResponse = result.data;
      
      if (workflowResult.markdown_content) {
        outputContent.value = workflowResult.markdown_content;
        showStatus('工作流执行成功！', 'success');
        copyButton.disabled = false;
      } else {
        outputContent.value = JSON.stringify(workflowResult, null, 2);
        showStatus('工作流执行成功，但未找到 markdown_content', 'success');
        copyButton.disabled = false;
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      showStatus(`执行失败: ${errorMessage}`, 'error');
      outputContent.value = `错误: ${errorMessage}`;
    } finally {
      runButton.disabled = false;
      buttonText.textContent = '启动工作流';
    }
  });

  // 复制结果
  copyButton.addEventListener('click', () => {
    if (outputContent.value) {
      navigator.clipboard.writeText(outputContent.value)
        .then(() => {
          const originalText = copyButton.textContent;
          copyButton.textContent = '已复制！';
          setTimeout(() => {
            copyButton.textContent = originalText;
          }, 2000);
        })
        .catch(() => {
          showStatus('复制失败', 'error');
        });
    }
  });
}

initAdmin();
