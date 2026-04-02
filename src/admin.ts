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
const DEFAULT_API_KEY = 'eyJhbGciOiJSUzI1NiIsImtpZCI6Ijg0YzBiNDJiLTE3NTktNDljZS05MGNkLTQ0ZmI1ZjM4ODMxNSJ9.eyJpc3MiOiJodHRwczovL2FwaS5jb3plLmNuIiwiYXVkIjpbIkd0T3ZOWVBkU2xPd005Q2I3U0c5eUlKZmVQNmp1V2pLIl0sImV4cCI6ODIxMDI2Njg3Njc5OSwiaWF0IjoxNzc0MjI5NDcyLCJzdWIiOiJzcGlmZmU6Ly9hcGkuY296ZS5jbi93b3JrbG9hZF9pZGVudGl0eS9pZDo3NjE2NjMwMjcxNzcyNzIxMjAyIiwic3JjIjoiaW5ib3VuZF9hdXRoX2FjY2Vzc190b2tlbl9pZDo3NjIwMjU3NTYxNTMwMzM1MjU5In0.XxGhPVZZZzN9afot9mzTNZgqy0V4HwTn9WUvzVCaI7D-lJLBuStc19QoTrl7U9B3DjuS9x_hP73ygWu3Vvnn0SiasdhwCAucTotrCwldC1RMd_NnRUl5sJvIjSZbUcLvCV8knAhNb8I8MNBaf5Io83CWp11ZelrDaDqEyfOpWQwZXqWVl65H3u1CDtdfH0SGxRmKcQ-AxaZNkLkLZN9KDG6wcrEPMLVIVQ9YLkmtP4Xz0YDdXihFgSpGydJ1ZZVPLzqEXYkzOPFjxx4ihc46vPE6OTsVNDvuj7f9viMeJpcTfnL2LgjrW32PfwL6bu26eT0lt_kqmret_LTiXQaGGg';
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
        <div class="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mr-2 sm:mr-3">
                <svg class="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
              </div>
              <div>
                <h1 class="text-lg sm:text-xl font-bold text-gray-800">后台管理</h1>
                <p class="text-xs sm:text-sm text-gray-500 hidden sm:block">北交所打新公告生成</p>
              </div>
            </div>
            <div class="flex items-center gap-2 sm:gap-3">
              <button 
                id="showHistoryBtn"
                class="inline-flex items-center px-3 py-1.5 sm:px-4 sm:py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs sm:text-sm font-medium rounded-lg transition-all"
              >
                <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1 sm:mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <span class="hidden sm:inline">执行日志</span>
                <span class="sm:hidden">日志</span>
              </button>
              <a href="/" class="text-blue-600 hover:text-blue-700 text-xs sm:text-sm font-medium whitespace-nowrap">
                前台 →
              </a>
            </div>
          </div>
        </div>
      </header>

      <!-- 主内容区 -->
      <main class="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <!-- 状态消息 -->
        <div id="status-message" class="hidden mb-4 p-3 rounded-lg text-sm"></div>
        
        <div class="max-w-4xl mx-auto space-y-4 sm:space-y-6">
          
          <!-- 左侧：配置管理 -->
          <div class="space-y-4 sm:space-y-6">
            
            <!-- 配置列表 -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 bg-gray-50">
                <div class="flex items-center justify-between">
                  <div class="flex items-center">
                    <div class="w-1 h-4 sm:h-5 bg-blue-500 rounded-full mr-2 sm:mr-3"></div>
                    <h2 class="text-base sm:text-lg font-semibold text-gray-800">工作流配置</h2>
                  </div>
                  <button 
                    id="addConfigBtn"
                    class="text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    + 新增
                  </button>
                </div>
              </div>
              
              <div class="p-3 sm:p-4">
                <div id="configList" class="space-y-2 sm:space-y-3">
                  <!-- 配置列表将动态加载 -->
                  <div class="text-center text-gray-400 py-4 text-xs sm:text-sm">加载中...</div>
                </div>
              </div>
            </div>

            <!-- 内置定时任务（每天6点） -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 bg-green-50">
                <div class="flex items-center justify-between">
                  <div class="flex items-center">
                    <div class="w-1 h-4 sm:h-5 bg-green-500 rounded-full mr-2 sm:mr-3"></div>
                    <h2 class="text-base sm:text-lg font-semibold text-gray-800">内置定时任务</h2>
                    <span class="ml-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">固定</span>
                  </div>
                </div>
              </div>
              
              <div class="p-4 sm:p-6">
                <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg mb-3">
                  <div class="flex items-center">
                    <div id="builtInIndicator" class="w-3 h-3 rounded-full bg-green-500 mr-2 animate-pulse"></div>
                    <span class="text-sm text-gray-600">每天 06:00 自动执行</span>
                  </div>
                  <span class="text-xs text-gray-500">不可修改</span>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div class="p-3 bg-gray-50 rounded-lg">
                    <p class="text-xs text-gray-500">上次执行</p>
                    <p id="builtInLastRun" class="text-sm font-medium text-gray-800 mt-1">-</p>
                  </div>
                  <div class="p-3 bg-gray-50 rounded-lg">
                    <p class="text-xs text-gray-500">下次执行</p>
                    <p id="builtInNextRun" class="text-sm font-medium text-gray-800 mt-1">-</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- 可配置定时任务 -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div class="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 bg-gray-50">
                <div class="flex items-center justify-between">
                  <div class="flex items-center">
                    <div class="w-1 h-4 sm:h-5 bg-purple-500 rounded-full mr-2 sm:mr-3"></div>
                    <h2 class="text-base sm:text-lg font-semibold text-gray-800">可配置定时任务</h2>
                  </div>
                  <div id="schedulerStatus" class="flex items-center gap-2">
                    <!-- 状态指示器 -->
                  </div>
                </div>
              </div>
              
              <div class="p-4 sm:p-6 space-y-4 sm:space-y-5">
                <!-- 任务状态 -->
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div class="flex items-center">
                    <div id="schedulerIndicator" class="w-3 h-3 rounded-full bg-gray-300 mr-2"></div>
                    <span id="schedulerStatusText" class="text-sm text-gray-600">加载中...</span>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" id="schedulerToggle" class="sr-only peer" />
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <!-- 执行时间 -->
                <div>
                  <label class="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                    执行时间
                  </label>
                  
                  <!-- 预设选项 -->
                  <div class="mb-3">
                    <label class="block text-xs text-gray-500 mb-1.5">快速选择</label>
                    <div class="grid grid-cols-3 gap-2">
                      <button type="button" data-time="6" class="preset-btn px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-gray-700">
                        每天 06:00
                      </button>
                      <button type="button" data-time="8" class="preset-btn px-3 py-2 text-xs sm:text-sm border border-blue-500 bg-blue-50 rounded-lg transition-all text-blue-600 font-medium">
                        每天 08:00
                      </button>
                      <button type="button" data-time="9" class="preset-btn px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-gray-700">
                        每天 09:00
                      </button>
                      <button type="button" data-time="12" class="preset-btn px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-gray-700">
                        每天 12:00
                      </button>
                      <button type="button" data-time="18" class="preset-btn px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-gray-700">
                        每天 18:00
                      </button>
                      <button type="button" data-time="custom" class="preset-btn px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-gray-700">
                        自定义
                      </button>
                    </div>
                  </div>
                  
                  <!-- 自定义时间选择 -->
                  <div id="customTimePicker" class="hidden">
                    <label class="block text-xs text-gray-500 mb-1.5">自定义时间</label>
                    <div class="flex items-center gap-2">
                      <select 
                        id="scheduleHour" 
                        class="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
                      >
                        ${Array.from({length: 24}, (_, i) => `<option value="${i}">${i.toString().padStart(2, '0')}点</option>`).join('')}
                      </select>
                      <span class="text-gray-500">:</span>
                      <select 
                        id="scheduleMinute" 
                        class="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
                      >
                        ${Array.from({length: 60}, (_, i) => i % 5 === 0 ? `<option value="${i}">${i.toString().padStart(2, '0')}分</option>` : '').join('')}
                      </select>
                    </div>
                  </div>
                  
                  <!-- 隐藏的 cron 表达式输入 -->
                  <input type="hidden" id="cronExpression" value="0 8 * * *" />
                  
                  <!-- 当前设置显示 -->
                  <div class="mt-3 p-2 bg-gray-50 rounded-lg">
                    <p class="text-xs text-gray-500">当前设置：<span id="cronDescription" class="font-medium text-gray-700">每天 08:00 执行</span></p>
                  </div>
                </div>

                <!-- 时区 -->
                <div>
                  <label for="timezone" class="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                    时区
                  </label>
                  <select 
                    id="timezone" 
                    class="w-full px-3 sm:px-4 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm text-gray-900"
                  >
                    <option value="Asia/Shanghai">中国标准时间 (Asia/Shanghai)</option>
                    <option value="Asia/Tokyo">日本标准时间 (Asia/Tokyo)</option>
                    <option value="America/New_York">美国东部时间 (America/New_York)</option>
                    <option value="Europe/London">英国时间 (Europe/London)</option>
                  </select>
                </div>

                <!-- 执行记录 -->
                <div class="grid grid-cols-2 gap-3">
                  <div class="p-3 bg-gray-50 rounded-lg">
                    <p class="text-xs text-gray-500">上次执行</p>
                    <p id="lastRunTime" class="text-sm font-medium text-gray-800 mt-1">-</p>
                    <p id="lastRunStatus" class="text-xs mt-1">-</p>
                  </div>
                  <div class="p-3 bg-gray-50 rounded-lg">
                    <p class="text-xs text-gray-500">下次执行</p>
                    <p id="nextRunTime" class="text-sm font-medium text-gray-800 mt-1">-</p>
                  </div>
                </div>

                <!-- 保存配置按钮 -->
                <button 
                  id="saveSchedulerBtn" 
                  class="w-full py-2.5 sm:py-3 px-4 sm:px-6 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white text-sm sm:text-base font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center"
                >
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  <span id="saveSchedulerText">保存定时配置</span>
                </button>

                <!-- 手动触发按钮 -->
                <button 
                  id="triggerSchedulerBtn" 
                  class="w-full py-2 sm:py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-all flex items-center justify-center"
                >
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  <span id="triggerSchedulerText">立即执行一次</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </main>

      <!-- 配置详情模态框 -->
      <div id="configModal" class="fixed inset-0 z-50 hidden">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" onclick="closeConfigModal()"></div>
        <div class="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl overflow-hidden">
          <div class="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gray-50">
            <div class="flex items-center">
              <div class="w-1 h-4 sm:h-5 bg-blue-500 rounded-full mr-2 sm:mr-3"></div>
              <h2 id="configModalTitle" class="text-base sm:text-lg font-semibold text-gray-800">配置详情</h2>
            </div>
            <button 
              onclick="closeConfigModal()"
              class="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg class="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <div class="p-4 sm:p-6 overflow-y-auto" style="height: calc(100vh - 60px);">
            <div class="space-y-4">
              <!-- 配置名称 -->
              <div>
                <label for="modalConfigName" class="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                  配置名称
                </label>
                <input 
                  type="text" 
                  id="modalConfigName" 
                  placeholder="例如：北交所工作流"
                  class="w-full px-3 sm:px-4 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm text-gray-900"
                />
              </div>

              <!-- API配置 -->
              <div>
                <label for="modalApiKey" class="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                  API Key
                </label>
                <div class="relative">
                  <input 
                    type="password" 
                    id="modalApiKey" 
                    placeholder="请输入扣子 API Key"
                    class="w-full px-3 sm:px-4 py-2 sm:py-2.5 pr-10 sm:pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm text-gray-900"
                  />
                  <button 
                    type="button"
                    id="modalToggleApiKeyBtn"
                    class="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="显示/隐藏 API Key"
                  >
                    <svg id="modalEyeOffIcon" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                    </svg>
                    <svg id="modalEyeOnIcon" class="w-5 h-5 hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                    </svg>
                  </button>
                </div>
              </div>

              <div>
                <label for="modalWebhookUrl" class="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                  Webhook URL
                </label>
                <input 
                  type="text" 
                  id="modalWebhookUrl" 
                  placeholder="请输入工作流 Webhook URL"
                  class="w-full px-3 sm:px-4 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm text-gray-900"
                />
              </div>

              <div>
                <label for="modalDescription" class="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                  描述（可选）
                </label>
                <input 
                  type="text" 
                  id="modalDescription" 
                  placeholder="配置描述"
                  class="w-full px-3 sm:px-4 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm text-gray-900"
                />
              </div>

              <!-- 保存配置按钮 -->
              <button 
                id="modalSaveConfigBtn" 
                class="w-full py-2.5 sm:py-3 px-4 sm:px-6 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white text-sm sm:text-base font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center"
              >
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
                <span id="modalSaveConfigText">保存配置</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 执行日志模态框 -->
      <div id="historyModal" class="fixed inset-0 z-50 hidden">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" onclick="closeHistoryModal()"></div>
        <div class="absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl overflow-hidden">
          <div class="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gray-50">
            <div class="flex items-center">
              <div class="w-1 h-4 sm:h-5 bg-purple-500 rounded-full mr-2 sm:mr-3"></div>
              <h2 class="text-base sm:text-lg font-semibold text-gray-800">执行日志</h2>
            </div>
            <button 
              onclick="closeHistoryModal()"
              class="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg class="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <div id="historyList" class="p-4 sm:p-6 overflow-y-auto" style="height: calc(100vh - 60px);">
            <div class="text-center text-gray-400 py-6 sm:py-8 text-sm">加载中...</div>
          </div>
        </div>
      </div>

    </div>
  `;

  // 获取元素
  const statusMessage = document.getElementById('status-message') as HTMLDivElement;
  const configList = document.getElementById('configList') as HTMLDivElement;
  const showHistoryBtn = document.getElementById('showHistoryBtn') as HTMLButtonElement;
  const addConfigBtn = document.getElementById('addConfigBtn') as HTMLButtonElement;

  // 配置详情模态框元素
  const configModal = document.getElementById('configModal') as HTMLDivElement;
  const configModalTitle = document.getElementById('configModalTitle') as HTMLHeadingElement;
  const modalConfigName = document.getElementById('modalConfigName') as HTMLInputElement;
  const modalApiKey = document.getElementById('modalApiKey') as HTMLInputElement;
  const modalWebhookUrl = document.getElementById('modalWebhookUrl') as HTMLInputElement;
  const modalDescription = document.getElementById('modalDescription') as HTMLInputElement;
  const modalSaveConfigBtn = document.getElementById('modalSaveConfigBtn') as HTMLButtonElement;
  const modalSaveConfigText = document.getElementById('modalSaveConfigText') as HTMLSpanElement;
  const modalToggleApiKeyBtn = document.getElementById('modalToggleApiKeyBtn') as HTMLButtonElement;
  const modalEyeOffIcon = document.getElementById('modalEyeOffIcon') as HTMLElement;
  const modalEyeOnIcon = document.getElementById('modalEyeOnIcon') as HTMLElement;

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

  // ==================== 工作流日志管理 ====================

  // 显示日志模态框
  function showHistoryModal() {
    const modal = document.getElementById('historyModal') as HTMLDivElement;
    modal.classList.remove('hidden');
    loadWorkflowLogs();
  }

  // 关闭日志模态框
  function closeHistoryModal() {
    const modal = document.getElementById('historyModal') as HTMLDivElement;
    modal.classList.add('hidden');
  }

  // 加载工作流日志
  async function loadWorkflowLogs() {
    const historyList = document.getElementById('historyList') as HTMLDivElement;
    
    try {
      const response = await fetch('/api/workflow/logs?limit=20');
      const result = await response.json();
      
      if (result.success && result.data && result.data.length > 0) {
        renderLogList(result.data);
      } else {
        historyList.innerHTML = `
          <div class="text-center text-gray-400 py-12">
            <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            <p>暂无执行日志</p>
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

  // 渲染日志列表
  function renderLogList(logs: any[]) {
    const historyList = document.getElementById('historyList') as HTMLDivElement;
    
    historyList.innerHTML = logs.map((log) => {
      const statusColor = log.status === 'success' ? 'bg-green-100 text-green-600' :
                         log.status === 'failed' ? 'bg-red-100 text-red-600' :
                         'bg-yellow-100 text-yellow-600';
      
      const statusText = log.status === 'success' ? '成功' :
                        log.status === 'failed' ? '失败' :
                        log.status === 'running' ? '运行中' : '待执行';
      
      const typeText = log.execution_type === 'scheduled' ? '定时' : '手动';
      const typeColor = log.execution_type === 'scheduled' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600';
      
      return `
        <div class="mb-3 sm:mb-4 p-3 sm:p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-all">
          <div class="flex items-center justify-between mb-2 sm:mb-3">
            <div class="flex items-center gap-1.5 sm:gap-2">
              <span class="inline-flex items-center justify-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-xs font-semibold ${typeColor}">
                ${typeText}
              </span>
              <span class="inline-flex items-center justify-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-xs font-semibold ${statusColor}">
                ${statusText}
              </span>
            </div>
            <div class="text-xs text-gray-500">
              ${new Date(log.created_at).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}
            </div>
          </div>
          
          <div class="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
            <div class="flex items-center text-gray-600">
              <span class="font-medium mr-1 sm:mr-2">日期:</span>
              <span>${log.input_date}</span>
            </div>
            
            ${log.execution_time_ms ? `
            <div class="flex items-center text-gray-600">
              <span class="font-medium mr-1 sm:mr-2">耗时:</span>
              <span>${(log.execution_time_ms / 1000).toFixed(2)}秒</span>
            </div>
            ` : ''}
            
            ${log.error_message ? `
            <div class="bg-red-50 border border-red-200 rounded p-2 text-xs text-red-700">
              <div class="font-medium mb-1">错误信息:</div>
              <div class="font-mono break-all">${log.error_message}</div>
            </div>
            ` : ''}
            
            ${log.output_data ? `
            <button 
              onclick="toggleOutput(${log.id})"
              class="text-blue-600 hover:text-blue-700 text-xs font-medium"
            >
              查看输出详情 ▼
            </button>
            <div id="output-${log.id}" class="hidden mt-2 bg-gray-100 rounded p-2 sm:p-3 text-xs font-mono text-gray-700 max-h-48 overflow-auto">
              <pre class="whitespace-pre-wrap break-all">${JSON.stringify(JSON.parse(log.output_data), null, 2)}</pre>
            </div>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    // 添加全局函数
    (window as any).toggleOutput = (logId: number) => {
      const outputDiv = document.getElementById(`output-${logId}`);
      if (outputDiv) {
        outputDiv.classList.toggle('hidden');
      }
    };
  }

  // 保存历史记录（已废弃，由后端自动记录）
  async function saveHistory(markdownContent: string, currentDate: string) {
    // 后端会自动记录日志，此处无需手动保存
    console.log('[Admin] 日志由后端自动记录');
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
      configList.innerHTML = '<div class="text-center text-gray-400 py-4 text-xs sm:text-sm">暂无配置，点击"新增"添加</div>';
      return;
    }

    configList.innerHTML = configs.map(config => `
      <div class="flex items-center justify-between p-2.5 sm:p-3 rounded-lg border ${config.is_active ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-gray-50'} hover:shadow-sm transition-all cursor-pointer" data-id="${config.id}">
        <div class="flex items-center flex-1 min-w-0" onclick="selectConfig(${config.id})">
          <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-full ${config.is_active ? 'bg-blue-500' : 'bg-gray-400'} flex items-center justify-center text-white text-xs font-bold mr-2 sm:mr-3 flex-shrink-0">
            ${config.is_active ? '✓' : config.name.charAt(0)}
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-medium text-gray-800 text-xs sm:text-sm truncate">${config.name}</div>
            <div class="text-xs text-gray-500 truncate">${config.webhook_url ? 'Webhook' : 'ID: ' + config.workflow_id}</div>
          </div>
        </div>
        <button onclick="event.stopPropagation(); deleteConfig(${config.id})" class="text-red-500 hover:text-red-700 text-xs sm:text-sm px-2 py-1 flex-shrink-0">
          删除
        </button>
      </div>
    `).join('');

    // 添加全局函数
    (window as any).selectConfig = selectConfig;
    (window as any).deleteConfig = deleteConfig;
  }

  // 打开配置详情模态框
  function openConfigModal(config?: WorkflowConfig) {
    if (config) {
      currentConfigId = config.id;
      configModalTitle.textContent = '编辑配置';
      modalConfigName.value = config.name;
      modalApiKey.value = config.api_key;
      modalWebhookUrl.value = config.webhook_url || '';
      modalDescription.value = config.description || '';
    } else {
      currentConfigId = null;
      configModalTitle.textContent = '新增配置';
      modalConfigName.value = '';
      modalApiKey.value = DEFAULT_API_KEY;
      modalWebhookUrl.value = DEFAULT_WEBHOOK_URL;
      modalDescription.value = '';
    }
    configModal.classList.remove('hidden');
  }

  // 关闭配置详情模态框
  function closeConfigModal() {
    configModal.classList.add('hidden');
  }

  // 选择配置 - 打开详情模态框并激活
  async function selectConfig(id: number) {
    const config = configs.find(c => c.id === id);
    if (!config) return;

    // 打开模态框
    openConfigModal(config);

    // 激活配置
    try {
      await fetch(`/api/workflow/configs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: true }),
      });
      
      // 重新加载列表
      await loadConfigs();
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
          closeConfigModal();
          currentConfigId = null;
        }
        showStatus('配置已删除', 'success');
      }
    } catch (error) {
      showStatus('删除失败', 'error');
    }
  }

  // 添加全局关闭函数
  (window as any).closeConfigModal = closeConfigModal;

  // API Key 显示/隐藏切换
  modalToggleApiKeyBtn.addEventListener('click', () => {
    const isPassword = modalApiKey.type === 'password';
    modalApiKey.type = isPassword ? 'text' : 'password';
    modalEyeOffIcon.classList.toggle('hidden', isPassword);
    modalEyeOnIcon.classList.toggle('hidden', !isPassword);
  });

  // 新增配置
  addConfigBtn.addEventListener('click', () => {
    openConfigModal();
  });

  // 保存配置
  modalSaveConfigBtn.addEventListener('click', async () => {
    const name = modalConfigName.value.trim();
    const apiKey = modalApiKey.value.trim();
    const webhookUrl = modalWebhookUrl.value.trim();
    const description = modalDescription.value.trim();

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

    modalSaveConfigBtn.disabled = true;
    modalSaveConfigText.textContent = '保存中...';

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
        
        // 成功反馈
        modalSaveConfigText.textContent = '已保存 ✓';
        modalSaveConfigBtn.classList.remove('from-green-500', 'to-green-600', 'hover:from-green-600', 'hover:to-green-700');
        modalSaveConfigBtn.classList.add('from-emerald-500', 'to-emerald-600');
        
        // 2秒后恢复按钮状态并关闭模态框
        setTimeout(() => {
          modalSaveConfigText.textContent = '保存配置';
          modalSaveConfigBtn.classList.remove('from-emerald-500', 'to-emerald-600');
          modalSaveConfigBtn.classList.add('from-green-500', 'to-green-600', 'hover:from-green-600', 'hover:to-green-700');
          modalSaveConfigBtn.disabled = false;
          closeConfigModal();
        }, 1500);
      } else {
        showStatus(result.error || '保存失败', 'error');
        modalSaveConfigBtn.disabled = false;
        modalSaveConfigText.textContent = '保存配置';
      }
    } catch (error) {
      showStatus('保存失败', 'error');
      modalSaveConfigBtn.disabled = false;
      modalSaveConfigText.textContent = '保存配置';
    }
  });

  // 初始化加载配置
  loadConfigs();

  // ==================== 定时任务配置管理 ====================

  // 获取定时任务相关元素
  const schedulerToggle = document.getElementById('schedulerToggle') as HTMLInputElement;
  const cronExpressionInput = document.getElementById('cronExpression') as HTMLInputElement;
  const timezoneSelect = document.getElementById('timezone') as HTMLSelectElement;
  const schedulerIndicator = document.getElementById('schedulerIndicator') as HTMLDivElement;
  const schedulerStatusText = document.getElementById('schedulerStatusText') as HTMLSpanElement;
  const lastRunTimeEl = document.getElementById('lastRunTime') as HTMLParagraphElement;
  const lastRunStatusEl = document.getElementById('lastRunStatus') as HTMLParagraphElement;
  const nextRunTimeEl = document.getElementById('nextRunTime') as HTMLParagraphElement;
  const cronDescriptionEl = document.getElementById('cronDescription') as HTMLSpanElement;
  const saveSchedulerBtn = document.getElementById('saveSchedulerBtn') as HTMLButtonElement;
  const saveSchedulerText = document.getElementById('saveSchedulerText') as HTMLSpanElement;
  const triggerSchedulerBtn = document.getElementById('triggerSchedulerBtn') as HTMLButtonElement;
  const triggerSchedulerText = document.getElementById('triggerSchedulerText') as HTMLSpanElement;
  
  // 新增时间选择相关元素
  const customTimePicker = document.getElementById('customTimePicker') as HTMLDivElement;
  const scheduleHourSelect = document.getElementById('scheduleHour') as HTMLSelectElement;
  const scheduleMinuteSelect = document.getElementById('scheduleMinute') as HTMLSelectElement;
  const presetBtns = document.querySelectorAll('.preset-btn');

  // 当前选中的时间
  let selectedHour = 8;
  let selectedMinute = 0;

  // 更新预设按钮样式
  function updatePresetBtnStyle(selectedTime: string) {
    presetBtns.forEach(btn => {
      const time = btn.getAttribute('data-time');
      if (time === selectedTime) {
        btn.classList.remove('border-gray-300', 'text-gray-700');
        btn.classList.add('border-blue-500', 'bg-blue-50', 'text-blue-600', 'font-medium');
      } else {
        btn.classList.add('border-gray-300', 'text-gray-700');
        btn.classList.remove('border-blue-500', 'bg-blue-50', 'text-blue-600', 'font-medium');
      }
    });
  }

  // 更新 cron 表达式和描述
  function updateCronExpression() {
    const cronExp = `${selectedMinute} ${selectedHour} * * *`;
    cronExpressionInput.value = cronExp;
    cronDescriptionEl.textContent = `每天 ${selectedHour.toString().padStart(2, '0')}:${selectedMinute.toString().padStart(2, '0')} 执行`;
  }

  // 预设按钮点击事件
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const time = btn.getAttribute('data-time');
      
      if (time === 'custom') {
        // 显示自定义时间选择器
        customTimePicker.classList.remove('hidden');
        updatePresetBtnStyle('custom');
      } else {
        // 隐藏自定义时间选择器
        customTimePicker.classList.add('hidden');
        selectedHour = parseInt(time || '8');
        selectedMinute = 0;
        updateCronExpression();
        updatePresetBtnStyle(time || '8');
      }
    });
  });

  // 自定义时间选择器变化事件
  scheduleHourSelect.addEventListener('change', () => {
    selectedHour = parseInt(scheduleHourSelect.value);
    updateCronExpression();
  });

  scheduleMinuteSelect.addEventListener('change', () => {
    selectedMinute = parseInt(scheduleMinuteSelect.value);
    updateCronExpression();
  });

  // 加载定时任务配置
  async function loadSchedulerConfig() {
    try {
      // 获取所有定时任务状态
      const statusResponse = await fetch('/api/scheduler/status');
      const statusResult = await statusResponse.json();
      
      if (statusResult.success && statusResult.data) {
        const { builtIn, configurable } = statusResult.data;
        
        // 更新内置定时任务状态
        const builtInLastRunEl = document.getElementById('builtInLastRun');
        const builtInNextRunEl = document.getElementById('builtInNextRun');
        const builtInIndicator = document.getElementById('builtInIndicator');
        
        if (builtInIndicator) {
          builtInIndicator.className = builtIn.isRunning 
            ? 'w-3 h-3 rounded-full bg-green-500 mr-2 animate-pulse'
            : 'w-3 h-3 rounded-full bg-gray-400 mr-2';
        }
        if (builtInLastRunEl) {
          builtInLastRunEl.textContent = builtIn.lastRunAt ? formatDateTime(builtIn.lastRunAt) : '从未执行';
        }
        if (builtInNextRunEl) {
          builtInNextRunEl.textContent = builtIn.nextRunAt ? formatDateTime(builtIn.nextRunAt) : '-';
        }
        
        // 更新可配置定时任务状态
        if (configurable) {
          schedulerToggle.checked = configurable.isEnabled;
          updateSchedulerStatus(configurable.isEnabled);
          
          if (configurable.last_run_at) {
            lastRunTimeEl.textContent = formatDateTime(configurable.last_run_at);
          }
          if (configurable.last_run_status) {
            const statusColor = configurable.last_run_status === 'success' ? 'text-green-600' :
                               configurable.last_run_status === 'failed' ? 'text-red-600' : 'text-gray-600';
            const statusText = configurable.last_run_status === 'success' ? '执行成功' :
                              configurable.last_run_status === 'failed' ? '执行失败' : '未知';
            lastRunStatusEl.innerHTML = `<span class="${statusColor}">${statusText}</span>`;
          }
          if (configurable.next_run_at) {
            nextRunTimeEl.textContent = formatDateTime(configurable.next_run_at);
          }
        }
      }
      
      // 获取可配置定时任务配置详情
      const response = await fetch('/api/scheduler/config');
      const result = await response.json();
      
      if (result.success && result.data) {
        const config = result.data;
        const cronExp = config.cron_expression || '0 8 * * *';
        cronExpressionInput.value = cronExp;
        timezoneSelect.value = config.timezone || 'Asia/Shanghai';
        schedulerToggle.checked = config.is_enabled;
        
        // 解析 cron 表达式，更新时间选择器
        const parts = cronExp.split(' ');
        if (parts.length >= 2) {
          selectedMinute = parseInt(parts[0]) || 0;
          selectedHour = parseInt(parts[1]) || 8;
          
          scheduleHourSelect.value = selectedHour.toString();
          scheduleMinuteSelect.value = selectedMinute.toString();
          
          // 更新描述
          cronDescriptionEl.textContent = `每天 ${selectedHour.toString().padStart(2, '0')}:${selectedMinute.toString().padStart(2, '0')} 执行`;
          
          // 检查是否是预设时间
          const presetTime = ['6', '8', '9', '12', '18'].includes(selectedHour.toString()) && selectedMinute === 0;
          if (presetTime) {
            customTimePicker.classList.add('hidden');
            updatePresetBtnStyle(selectedHour.toString());
          } else {
            customTimePicker.classList.remove('hidden');
            updatePresetBtnStyle('custom');
          }
        }
        
        updateSchedulerStatus(config.is_enabled);
        
        if (config.last_run_at) {
          lastRunTimeEl.textContent = formatDateTime(config.last_run_at);
        }
        if (config.last_run_status) {
          const statusColor = config.last_run_status === 'success' ? 'text-green-600' :
                             config.last_run_status === 'failed' ? 'text-red-600' : 'text-gray-600';
          const statusText = config.last_run_status === 'success' ? '执行成功' :
                            config.last_run_status === 'failed' ? '执行失败' : '未知';
          lastRunStatusEl.innerHTML = `<span class="${statusColor}">${statusText}</span>`;
        }
        if (config.next_run_at) {
          nextRunTimeEl.textContent = formatDateTime(config.next_run_at);
        }
      }
    } catch (error) {
      console.error('加载定时任务配置失败:', error);
    }
  }

  // 更新定时任务状态显示
  function updateSchedulerStatus(isEnabled: boolean) {
    if (isEnabled) {
      schedulerIndicator.className = 'w-3 h-3 rounded-full bg-green-500 mr-2 animate-pulse';
      schedulerStatusText.textContent = '已启用';
      schedulerStatusText.className = 'text-sm text-green-600';
    } else {
      schedulerIndicator.className = 'w-3 h-3 rounded-full bg-gray-400 mr-2';
      schedulerStatusText.textContent = '已禁用';
      schedulerStatusText.className = 'text-sm text-gray-500';
    }
  }

  // 格式化日期时间
  function formatDateTime(isoString: string): string {
    try {
      const date = new Date(isoString);
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Shanghai'
      });
    } catch {
      return '-';
    }
  }

  // 开关切换事件
  schedulerToggle.addEventListener('change', () => {
    updateSchedulerStatus(schedulerToggle.checked);
  });

  // 保存定时任务配置
  saveSchedulerBtn.addEventListener('click', async () => {
    const cronExpression = cronExpressionInput.value.trim();
    const timezone = timezoneSelect.value;
    const isEnabled = schedulerToggle.checked;

    if (!cronExpression) {
      showStatus('请选择执行时间', 'error');
      return;
    }

    saveSchedulerBtn.disabled = true;
    saveSchedulerText.textContent = '保存中...';

    try {
      // 保存配置
      const response = await fetch('/api/scheduler/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cronExpression,
          timezone,
          isEnabled,
        }),
      });

      const result = await response.json();

      if (result.success) {
        showStatus(result.message || '定时任务配置已保存', 'success');
        // 重新加载配置
        await loadSchedulerConfig();
        
        // 成功反馈
        saveSchedulerText.textContent = '已保存 ✓';
        saveSchedulerBtn.classList.remove('from-purple-500', 'to-purple-600', 'hover:from-purple-600', 'hover:to-purple-700');
        saveSchedulerBtn.classList.add('from-emerald-500', 'to-emerald-600');
        
        // 2秒后恢复按钮状态
        setTimeout(() => {
          saveSchedulerText.textContent = '保存定时配置';
          saveSchedulerBtn.classList.remove('from-emerald-500', 'to-emerald-600');
          saveSchedulerBtn.classList.add('from-purple-500', 'to-purple-600', 'hover:from-purple-600', 'hover:to-purple-700');
          saveSchedulerBtn.disabled = false;
        }, 2000);
      } else {
        showStatus(result.error || '保存失败', 'error');
        saveSchedulerBtn.disabled = false;
        saveSchedulerText.textContent = '保存定时配置';
      }
    } catch (error) {
      showStatus('保存失败', 'error');
      saveSchedulerBtn.disabled = false;
      saveSchedulerText.textContent = '保存定时配置';
    }
  });

  // 手动触发定时任务
  triggerSchedulerBtn.addEventListener('click', async () => {
    if (!confirm('确定要立即执行一次定时任务吗？')) return;

    triggerSchedulerBtn.disabled = true;
    triggerSchedulerText.textContent = '执行中...';

    try {
      const response = await fetch('/api/scheduler/trigger', {
        method: 'POST',
      });

      const result = await response.json();

      if (result.success) {
        showStatus('定时任务已触发执行', 'success');
        // 如果日志模态框已打开，刷新日志列表
        const historyModal = document.getElementById('historyModal') as HTMLDivElement;
        if (!historyModal.classList.contains('hidden')) {
          // 显示加载中，稍后刷新
          setTimeout(() => loadWorkflowLogs(), 2000);
        }
      } else {
        showStatus(result.error || '触发失败', 'error');
      }
    } catch (error) {
      showStatus('触发失败', 'error');
    } finally {
      triggerSchedulerBtn.disabled = false;
      triggerSchedulerText.textContent = '立即执行一次';
    }
  });

  // 初始化加载定时任务配置
  loadSchedulerConfig();

  // 历史记录按钮事件
  showHistoryBtn.addEventListener('click', showHistoryModal);

  // 添加全局函数供 onclick 调用
  (window as any).closeHistoryModal = closeHistoryModal;
}

initAdmin();
