import './index.css';

interface WorkflowConfig {
  id: number;
  name: string;
  api_key: string;
  workflow_id?: string;
  webhook_url?: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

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

// 默认配置
const DEFAULT_API_KEY = 'eyJhbGciOiJSUzI1NiIsImtpZCI6ImI4MGIwYzhkLTQzZmYtNDgwYS04Y2VkLWU1ZmNkYjNlN2JkNCJ9.eyJpc3MiOiJodHRwczovL2FwaS5jb3plLmNuIiwiYXVkIjpbIkd0T3ZOWVBkU2xPd005Q2I3U0c5eUlKZmVQNmp1V2pLIl0sImV4cCI6ODIxMDI2Njg3Njc5OSwiaWF0IjoxNzczOTg4NDQzLCJzdWIiOiJzcGlmZmU6Ly9hcGkuY296ZS5jbi93b3JrbG9hZF9pZGVudGl0eS9pZDo3NjE2NjMwMjcxNzcyNzIxMjAyIiwic3JjIjoiaW5ib3VuZF9hdXRoX2FjY2Vzc190b2tlbl9pZDo3NjE5MjIyMzQ3ODExMTI3MzM0In0.e1scTqRdB-9QfACajQr7m4NOmtxL2Gvh7Fit1bWghcvspaiofcHVqkM6NZy6K1tMTl1iMLPikPMv9gCMXQvS2ymxp-S5xfkciAlLnFhIjYDRYBDpa5HVmRInIKdCw0XsPWoESljvJ0e4fLyfJFfVLqhXuO-ivTmwkFMQMbU-aEWUC7Q7ImWmzqe5m7sSqJOY-FP3rZhpqeYHCwq9X_SkhtAktRvemb6bn0BzBHg7RMRkvJg7_rv4EK1U6gSE_r83v8mqXw0usNbn3wiHIVmyEvL86u3li4jPG6bGeSKkvMyHAVQ7xWcNT2GO5Oc-wY503i7Yq-gW1kD0OyfoSdc_4A';
const DEFAULT_WEBHOOK_URL = 'https://fdw99xk8j4.coze.site/run';

export function initAdmin(): void {
  const app = document.getElementById('app');

  if (!app) {
    console.error('App element not found');
    return;
  }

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
              <button 
                id="showHistoryBtn"
                class="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-all"
              >
                <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                历史记录
              </button>
              <a href="/?view=front" class="text-blue-600 hover:text-blue-700 text-sm font-medium">
                查看前台页面 →
              </a>
            </div>
          </div>
        </div>
      </header>

      <!-- 主内容区 -->
      <main class="max-w-6xl mx-auto px-6 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <!-- 左侧：配置管理 -->
          <div class="space-y-6">
            
            <!-- 配置列表 -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="px-6 py-4 border-b border-gray-100 bg-gray-50">
                <div class="flex items-center justify-between">
                  <div class="flex items-center">
                    <div class="w-1 h-5 bg-blue-500 rounded-full mr-3"></div>
                    <h2 class="text-lg font-semibold text-gray-800">工作流配置</h2>
                  </div>
                  <button 
                    id="addConfigBtn"
                    class="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    + 新增配置
                  </button>
                </div>
              </div>
              
              <div class="p-4">
                <div id="configList" class="space-y-3">
                  <!-- 配置列表将动态加载 -->
                  <div class="text-center text-gray-400 py-4 text-sm">加载中...</div>
                </div>
              </div>
            </div>

            <!-- 当前配置 -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="px-6 py-4 border-b border-gray-100 bg-gray-50">
                <div class="flex items-center">
                  <div class="w-1 h-5 bg-green-500 rounded-full mr-3"></div>
                  <h2 class="text-lg font-semibold text-gray-800">当前配置</h2>
                </div>
              </div>
              
              <div class="p-6 space-y-5">
                <!-- 配置名称 -->
                <div>
                  <label for="configName" class="block text-sm font-medium text-gray-700 mb-2">
                    配置名称
                  </label>
                  <input 
                    type="text" 
                    id="configName" 
                    placeholder="例如：生产环境"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900"
                  />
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
                    value="${DEFAULT_API_KEY}"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900"
                  />
                </div>

                <div>
                  <label for="webhookUrl" class="block text-sm font-medium text-gray-700 mb-2">
                    Webhook URL
                  </label>
                  <input 
                    type="text" 
                    id="webhookUrl" 
                    placeholder="请输入工作流 Webhook URL"
                    value="${DEFAULT_WEBHOOK_URL}"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900"
                  />
                </div>

                <div>
                  <label for="description" class="block text-sm font-medium text-gray-700 mb-2">
                    描述（可选）
                  </label>
                  <input 
                    type="text" 
                    id="description" 
                    placeholder="配置描述"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-900"
                  />
                </div>

                <!-- 保存配置按钮 -->
                <button 
                  id="saveConfigBtn" 
                  class="w-full py-2.5 px-6 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center"
                >
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  <span id="saveConfigText">保存配置</span>
                </button>
              </div>
            </div>
          </div>

          <!-- 右侧：工作流执行 -->
          <div class="space-y-6">
            <!-- 执行配置 -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="px-6 py-4 border-b border-gray-100 bg-gray-50">
                <div class="flex items-center">
                  <div class="w-1 h-5 bg-blue-500 rounded-full mr-3"></div>
                  <h2 class="text-lg font-semibold text-gray-800">执行工作流</h2>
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
            </div>

            <!-- 输出结果 -->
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
                  rows="12"
                  placeholder="工作流输出结果将显示在这里..."
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-700 text-sm font-mono resize-none bg-gray-50"
                  readonly
                ></textarea>
              </div>
            </div>
          </div>

        </div>
      </main>

      <!-- 历史记录模态框 -->
      <div id="historyModal" class="fixed inset-0 z-50 hidden">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" onclick="closeHistoryModal()"></div>
        <div class="absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl overflow-hidden">
          <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div class="flex items-center">
              <div class="w-1 h-5 bg-purple-500 rounded-full mr-3"></div>
              <h2 class="text-lg font-semibold text-gray-800">历史记录</h2>
            </div>
            <button 
              onclick="closeHistoryModal()"
              class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <div id="historyList" class="p-6 overflow-y-auto" style="height: calc(100vh - 73px);">
            <div class="text-center text-gray-400 py-8">加载中...</div>
          </div>
        </div>
      </div>

    </div>
  `;

  // 获取元素
  const runButton = document.getElementById('runWorkflow') as HTMLButtonElement;
  const buttonText = document.getElementById('buttonText') as HTMLSpanElement;
  const currentDateInput = document.getElementById('currentDate') as HTMLInputElement;
  const configNameInput = document.getElementById('configName') as HTMLInputElement;
  const apiKeyInput = document.getElementById('apiKey') as HTMLInputElement;
  const webhookUrlInput = document.getElementById('webhookUrl') as HTMLInputElement;
  const descriptionInput = document.getElementById('description') as HTMLInputElement;
  const outputContent = document.getElementById('outputContent') as HTMLTextAreaElement;
  const statusMessage = document.getElementById('statusMessage') as HTMLDivElement;
  const copyButton = document.getElementById('copyResult') as HTMLButtonElement;
  const saveConfigBtn = document.getElementById('saveConfigBtn') as HTMLButtonElement;
  const saveConfigText = document.getElementById('saveConfigText') as HTMLSpanElement;
  const addConfigBtn = document.getElementById('addConfigBtn') as HTMLButtonElement;
  const configList = document.getElementById('configList') as HTMLDivElement;
  const showHistoryBtn = document.getElementById('showHistoryBtn') as HTMLButtonElement;

  let currentConfigId: number | null = null;
  let configs: WorkflowConfig[] = [];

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

  // ==================== 历史记录管理 ====================

  // 显示历史记录模态框
  function showHistoryModal() {
    const modal = document.getElementById('historyModal') as HTMLDivElement;
    modal.classList.remove('hidden');
    loadHistory();
  }

  // 关闭历史记录模态框
  function closeHistoryModal() {
    const modal = document.getElementById('historyModal') as HTMLDivElement;
    modal.classList.add('hidden');
  }

  // 加载历史记录
  async function loadHistory() {
    const historyList = document.getElementById('historyList') as HTMLDivElement;
    
    try {
      const response = await fetch('/api/announcements');
      const result = await response.json();
      
      if (result.success && result.data && result.data.length > 0) {
        renderHistoryList(result.data);
      } else {
        historyList.innerHTML = `
          <div class="text-center text-gray-400 py-12">
            <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            <p>暂无历史记录</p>
          </div>
        `;
      }
    } catch (error) {
      historyList.innerHTML = `
        <div class="text-center text-red-400 py-12">
          <p>加载失败，请重试</p>
        </div>
      `;
    }
  }

  // 渲染历史记录列表
  function renderHistoryList(records: any[]) {
    const historyList = document.getElementById('historyList') as HTMLDivElement;
    
    historyList.innerHTML = records.map((record, index) => `
      <div class="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-all">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center">
            <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 text-sm font-semibold mr-3">
              ${index + 1}
            </span>
            <div>
              <div class="text-sm font-medium text-gray-800">日期: ${record.current_date}</div>
              <div class="text-xs text-gray-500">${new Date(record.created_at).toLocaleString('zh-CN')}</div>
            </div>
          </div>
          <button 
            onclick="viewHistoryDetail(${index})"
            class="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            查看详情 →
          </button>
        </div>
        <div class="text-sm text-gray-600 line-clamp-2">
          ${record.markdown_content ? record.markdown_content.substring(0, 100) + '...' : '无内容'}
        </div>
      </div>
    `).join('');

    // 存储记录供详情查看
    (window as any).historyRecords = records;
    (window as any).viewHistoryDetail = (idx: number) => {
      const record = records[idx];
      if (record && record.markdown_content) {
        outputContent.value = record.markdown_content;
        closeHistoryModal();
        showStatus('已加载历史记录', 'success');
      }
    };
  }

  // 保存历史记录
  async function saveHistory(markdownContent: string, currentDate: string) {
    try {
      await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: markdownContent,
          markdownContent: markdownContent,
          currentDate: currentDate,
        }),
      });
    } catch (error) {
      console.error('保存历史记录失败:', error);
    }
  }

  // ==================== 配置管理 ====================


  // 加载配置列表
  async function loadConfigs() {
    try {
      const response = await fetch('/api/workflow/configs');
      const result = await response.json();
      
      if (result.success) {
        configs = result.data || [];
        renderConfigList();
      }
    } catch (error) {
      console.error('加载配置失败:', error);
      configList.innerHTML = '<div class="text-center text-red-400 py-4 text-sm">加载失败</div>';
    }
  }

  // 渲染配置列表
  function renderConfigList() {
    if (configs.length === 0) {
      configList.innerHTML = '<div class="text-center text-gray-400 py-4 text-sm">暂无配置，请先保存配置</div>';
      return;
    }

    configList.innerHTML = configs.map(config => `
      <div class="flex items-center justify-between p-3 rounded-lg border ${config.is_active ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-gray-50'} hover:shadow-sm transition-all cursor-pointer" data-id="${config.id}">
        <div class="flex items-center flex-1" onclick="selectConfig(${config.id})">
          <div class="w-8 h-8 rounded-full ${config.is_active ? 'bg-blue-500' : 'bg-gray-400'} flex items-center justify-center text-white text-xs font-bold mr-3">
            ${config.is_active ? '✓' : config.name.charAt(0)}
          </div>
          <div class="flex-1">
            <div class="font-medium text-gray-800 text-sm">${config.name}</div>
            <div class="text-xs text-gray-500">${config.webhook_url ? 'Webhook' : 'ID: ' + config.workflow_id}</div>
          </div>
        </div>
        <button onclick="deleteConfig(${config.id})" class="text-red-500 hover:text-red-700 text-sm px-2 py-1">
          删除
        </button>
      </div>
    `).join('');

    // 添加全局函数
    (window as any).selectConfig = selectConfig;
    (window as any).deleteConfig = deleteConfig;
  }

  // 选择配置
  async function selectConfig(id: number) {
    const config = configs.find(c => c.id === id);
    if (!config) return;

    currentConfigId = id;
    configNameInput.value = config.name;
    apiKeyInput.value = config.api_key;
    webhookUrlInput.value = config.webhook_url || config.workflow_id || '';
    descriptionInput.value = config.description || '';

    // 激活配置
    try {
      await fetch(`/api/workflow/configs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: true }),
      });
      
      // 重新加载列表
      await loadConfigs();
      showStatus('已切换到配置: ' + config.name, 'success');
    } catch (error) {
      console.error('激活配置失败:', error);
    }
  }

  // 删除配置
  async function deleteConfig(id: number) {
    if (!confirm('确定要删除此配置吗？')) return;

    try {
      const response = await fetch(`/api/workflow/configs/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      if (result.success) {
        await loadConfigs();
        if (currentConfigId === id) {
          currentConfigId = null;
          configNameInput.value = '';
          apiKeyInput.value = DEFAULT_API_KEY;
          webhookUrlInput.value = DEFAULT_WEBHOOK_URL;
          descriptionInput.value = '';
        }
        showStatus('配置已删除', 'success');
      }
    } catch (error) {
      showStatus('删除失败', 'error');
    }
  }

  // 新增配置
  addConfigBtn.addEventListener('click', () => {
    currentConfigId = null;
    configNameInput.value = '';
    apiKeyInput.value = DEFAULT_API_KEY;
    webhookUrlInput.value = DEFAULT_WEBHOOK_URL;
    descriptionInput.value = '';
    configNameInput.focus();
  });

  // 保存配置
  saveConfigBtn.addEventListener('click', async () => {
    const name = configNameInput.value.trim();
    const apiKey = apiKeyInput.value.trim();
    const webhookUrl = webhookUrlInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!name) {
      showStatus('请输入配置名称', 'error');
      return;
    }

    if (!apiKey) {
      showStatus('请输入 API Key', 'error');
      return;
    }

    if (!webhookUrl) {
      showStatus('请输入 Webhook URL', 'error');
      return;
    }

    saveConfigBtn.disabled = true;
    saveConfigText.textContent = '保存中...';

    try {
      const url = currentConfigId 
        ? `/api/workflow/configs/${currentConfigId}`
        : '/api/workflow/configs';
      
      const method = currentConfigId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          apiKey,
          webhookUrl,
          description,
          isActive: true,
        }),
      });

      const result = await response.json();

      if (result.success) {
        showStatus(currentConfigId ? '配置已更新' : '配置已保存', 'success');
        await loadConfigs();
        currentConfigId = result.data.id;
      } else {
        showStatus(result.error || '保存失败', 'error');
      }
    } catch (error) {
      showStatus('保存失败', 'error');
    } finally {
      saveConfigBtn.disabled = false;
      saveConfigText.textContent = '保存配置';
    }
  });

  // 启动工作流
  runButton.addEventListener('click', async () => {
    const currentDate = currentDateInput.value;
    const apiKey = apiKeyInput.value;
    const webhookUrl = webhookUrlInput.value;

    // 验证输入
    if (!currentDate) {
      showStatus('请选择日期', 'error');
      return;
    }

    if (!apiKey) {
      showStatus('请输入 API Key', 'error');
      return;
    }

    if (!webhookUrl) {
      showStatus('请输入 Webhook URL', 'error');
      return;
    }

    // 禁用按钮，显示加载状态
    runButton.disabled = true;
    buttonText.textContent = '执行中...';
    hideStatus();
    outputContent.value = '';

    try {
      showStatus('正在调用工作流...', 'info');

      // 调用后端API（优先使用config_id）
      const body: Record<string, string> = { current_date: currentDate };
      
      if (currentConfigId) {
        body.config_id = String(currentConfigId);
      } else {
        body.api_key = apiKey;
        body.webhook_url = webhookUrl;
      }

      const response = await fetch('/api/workflow/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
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
        
        // 保存历史记录
        await saveHistory(workflowResult.markdown_content, currentDate);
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

  // 初始化加载配置
  loadConfigs();

  // 历史记录按钮事件
  showHistoryBtn.addEventListener('click', showHistoryModal);

  // 添加全局函数供 onclick 调用
  (window as any).closeHistoryModal = closeHistoryModal;
}

initAdmin();
