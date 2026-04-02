export function initApp(): void {
  const app = document.getElementById('app');

  if (!app) {
    console.error('App element not found');
    return;
  }

  // 检查URL参数
  const urlParams = new URLSearchParams(window.location.search);
  const isManage = urlParams.get('isManage');
  
  // 判断是否显示管理后台按钮
  // 生产环境：只有 ?isManage=true 时才显示
  // 开发环境：默认显示，除非 ?isManage=false
  const isDev = import.meta.env.VITE_COZE_PROJECT_ENV !== 'PROD';
  const showManageBtn = isDev ? isManage !== 'false' : isManage === 'true';

  // 获取今天的日期
  const today = new Date();
  const defaultDate = today.toISOString().split('T')[0];

  // 前台页面（默认显示）
  app.innerHTML = `
    <div class="min-h-screen flex flex-col" style="background: linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%);">
      
      ${showManageBtn ? `
      <!-- 管理后台入口按钮 -->
      <div class="absolute top-3 right-3 z-20">
        <a 
          href="/admin" 
          class="inline-flex items-center px-3 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white text-xs font-medium rounded-lg transition-all"
        >
          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
          </svg>
          管理
        </a>
      </div>
      ` : ''}
      
      <!-- 顶部标题区 -->
      <header class="px-4 pt-4 pb-2 flex-shrink-0 relative overflow-visible">
        <div class="flex items-center justify-between">
          <h1 class="text-white font-bold self-center" style="font-size: 1.25rem; letter-spacing: 0.25em;">
            北交所打新公告
          </h1>
            
            <!-- 右上角图片（底部与标题区底部重叠，在卡片下层） -->
            <div class="flex-shrink-0 relative" style="margin-bottom: -20px;">
              <img 
                src="/logo.png" 
                alt="北交所打新" 
                class="object-contain"
                style="width: 104px; height: 104px; filter: drop-shadow(0 4px 12px rgba(0,0,0,0.15));"
              />
            </div>
          </div>
      </header>

      <!-- 中部核心内容区 -->
      <main class="px-4 pb-2 flex-shrink-0 relative">
        <div class="bg-white rounded-xl overflow-hidden shadow-lg relative">
          
          <!-- 日期选择和更新按钮 -->
          <div class="p-3 border-b border-gray-100 bg-gray-50">
            <div class="flex items-end gap-2">
              <div class="flex-1">
                <label class="block text-xs text-gray-500 mb-1">选择日期</label>
                <input 
                  type="date" 
                  id="currentDate" 
                  value="${defaultDate}"
                  class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
                />
              </div>
              <button 
                id="updateBtn"
                class="px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium rounded-lg transition-all shadow-md flex items-center justify-center"
              >
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                <span id="updateBtnText">更新</span>
              </button>
            </div>
            <!-- 状态提示 -->
            <div id="statusMessage" class="hidden mt-3 p-2 rounded-lg text-xs"></div>
          </div>

          <!-- 公告内容 -->
          <div id="announcementContent" class="p-4">
            <div class="flex items-center mb-3">
              <div class="w-1 h-4 rounded-full bg-gradient-to-b from-blue-500 to-blue-600"></div>
              <h2 class="text-sm font-bold ml-2 text-gray-800">📌 本周新股</h2>
            </div>
            
            <div id="stockList" class="space-y-3">
              <!-- 加载中状态 -->
              <div class="text-center text-gray-400 py-8">
                <div class="animate-pulse">
                  <div class="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
                  <div class="h-3 bg-gray-200 rounded w-1/2 mx-auto"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 分隔装饰 -->
          <div class="py-2">
            <div class="flex items-center justify-center">
              <div class="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
              <div class="mx-3 flex items-center space-x-1.5">
                <div class="w-1 h-1 rounded-full bg-amber-400"></div>
                <div class="w-1.5 h-1.5 rounded-full bg-gradient-to-br from-amber-300 to-amber-500"></div>
                <div class="w-1 h-1 rounded-full bg-amber-400"></div>
              </div>
              <div class="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
            </div>
          </div>

          <!-- 温馨提示 -->
          <div class="p-4">
            <div class="flex items-center mb-2">
              <div class="w-1 h-4 rounded-full bg-gradient-to-b from-amber-400 to-amber-500"></div>
              <h2 class="text-sm font-bold ml-2 text-gray-800">💡 温馨提示</h2>
            </div>
            <div id="tipsContent" class="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 border border-amber-100/50">
              <p class="text-xs text-gray-700 leading-relaxed">
                加载中...
              </p>
            </div>
          </div>

        </div>
      </main>

      <!-- 一键复制按钮 -->
      <div class="px-4 py-3 flex-shrink-0">
        <button 
          id="copyAllBtn"
          class="w-full py-3 px-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white text-sm font-medium rounded-xl transition-all shadow-lg flex items-center justify-center border border-white/30"
        >
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/>
          </svg>
          <span id="copyAllBtnText">一键复制公告内容</span>
        </button>
      </div>

    </div>
  `;

  // 添加交互事件
  const updateBtn = document.getElementById('updateBtn') as HTMLButtonElement;
  const updateBtnText = document.getElementById('updateBtnText') as HTMLSpanElement;
  const currentDateInput = document.getElementById('currentDate') as HTMLInputElement;
  const stockList = document.getElementById('stockList') as HTMLDivElement;
  const tipsContent = document.getElementById('tipsContent') as HTMLDivElement;
  const statusMessage = document.getElementById('statusMessage') as HTMLDivElement;
  const copyAllBtn = document.getElementById('copyAllBtn') as HTMLButtonElement;
  const copyAllBtnText = document.getElementById('copyAllBtnText') as HTMLSpanElement;

  // 存储最新的公告内容
  let latestMarkdownContent = '';

  // 显示状态消息
  function showStatus(message: string, type: 'success' | 'error' | 'info') {
    statusMessage.textContent = message;
    statusMessage.className = `mt-3 p-2 rounded-lg text-xs ${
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

  // 渲染公告内容
  function renderAnnouncement(markdownContent: string) {
    // 保存最新内容用于复制
    latestMarkdownContent = markdownContent;
    
    // 股票数据结构
    interface StockInfo {
      weekday: string;
      name: string;
      code: string;
      date: string;
      maxAmount: string;
      threshold: string;
      companyIntro: string;
    }
    
    const stocks: StockInfo[] = [];
    
    // 按股票分段解析（以"周X："开头的行作为分隔）
    const lines = markdownContent.split('\n');
    let currentStock: StockInfo | null = null;
    let inCompanyIntro = false;
    let companyIntroLines: string[] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // 匹配股票标题行：周三：晨光电机 (920011,2026 年 3 月 25 日 申购)
      const stockMatch = line.match(/(周[一二三四五六日])：(.+?)\s*\((\d+),\s*(.+?)\s*申购\)/);
      if (stockMatch) {
        // 保存上一个股票的信息
        if (currentStock) {
          currentStock.companyIntro = companyIntroLines.join(' ').trim();
          stocks.push(currentStock);
        }
        
        // 开始新股票
        currentStock = {
          weekday: stockMatch[1],
          name: stockMatch[2].trim(),
          code: stockMatch[3],
          date: stockMatch[4].replace(/\s+/g, ''), // 去除日期中的空格
          maxAmount: '',
          threshold: '',
          companyIntro: ''
        };
        inCompanyIntro = false;
        companyIntroLines = [];
        continue;
      }
      
      // 如果还没有匹配到股票，跳过
      if (!currentStock) continue;
      
      // 匹配顶格申购金额
      const maxMatch = line.match(/顶格申购金额\s*(.+)/);
      if (maxMatch) {
        currentStock.maxAmount = maxMatch[1].trim();
        continue;
      }
      
      // 匹配门槛金额
      const thresholdMatch = line.match(/预测门槛金额\s*(.+)/);
      if (thresholdMatch) {
        currentStock.threshold = thresholdMatch[1].trim();
        continue;
      }
      
      // 匹配公司简介开始
      const introMatch = line.match(/公司简介[：:]\s*(.*)/);
      if (introMatch) {
        inCompanyIntro = true;
        if (introMatch[1]) {
          companyIntroLines.push(introMatch[1].trim());
        }
        continue;
      }
      
      // 收集公司简介内容（遇到温馨提示或空行则结束）
      if (inCompanyIntro) {
        if (line.startsWith('温馨提示') || line === '') {
          inCompanyIntro = false;
        } else {
          companyIntroLines.push(line);
        }
        continue;
      }
    }
    
    // 保存最后一个股票
    if (currentStock) {
      currentStock.companyIntro = companyIntroLines.join(' ').trim();
      stocks.push(currentStock);
    }

    // 解析申购日期，判断是否已过期
    function parseSubscriptionDate(dateStr: string): Date | null {
      // 格式：2026年3月25日 或 2026年03月25日
      const match = dateStr.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
      if (match) {
        const year = parseInt(match[1]);
        const month = parseInt(match[2]) - 1; // 月份从0开始
        const day = parseInt(match[3]);
        return new Date(year, month, day);
      }
      return null;
    }

    // 判断申购日期是否已过期（申购日当天仍可申购，次日才算过期）
    function isSubscriptionExpired(dateStr: string): boolean {
      const subDate = parseSubscriptionDate(dateStr);
      if (!subDate) return false;
      
      const today = new Date();
      today.setHours(0, 0, 0, 0); // 只比较日期
      subDate.setHours(0, 0, 0, 0);
      
      // 申购日次日才算过期
      return subDate < today;
    }

    // 渲染股票列表
    if (stocks.length > 0) {
      stockList.innerHTML = stocks.map((stock, index) => {
        const isExpired = isSubscriptionExpired(stock.date);
        const textColorClass = isExpired ? 'text-gray-500' : 'text-gray-800';
        const subTextColorClass = isExpired ? 'text-gray-400' : 'text-gray-500';
        const borderClass = isExpired ? 'border-blue-200' : 'border-blue-100';
        const introBgClass = isExpired ? 'bg-white/50' : 'bg-white/70';
        
        return `
        <div class="bg-blue-50 rounded-xl p-3 mb-3 last:mb-0 ${isExpired ? 'opacity-60' : ''}">
          <div class="flex items-center mb-2">
            <span class="inline-block bg-blue-500 text-white text-xs px-2 py-0.5 rounded font-medium">${stock.weekday}</span>
            <span class="ml-2 font-semibold ${textColorClass} text-sm">${stock.name}</span>
            ${isExpired ? '<span class="ml-2 px-1.5 py-0.5 bg-gray-300 text-gray-600 text-xs rounded">已过期</span>' : ''}
          </div>
          <p class="${subTextColorClass} text-xs mb-2">${stock.code} · ${stock.date} 申购</p>
          <div class="space-y-1 text-xs mb-2">
            ${stock.maxAmount ? `
            <p class="${subTextColorClass}">
              <span>💰</span> 顶格 <span class="font-medium ${isExpired ? 'text-gray-500' : 'text-gray-900'}">${stock.maxAmount}</span>
            </p>
            ` : ''}
            ${stock.threshold ? `
            <p class="${subTextColorClass}">
              <span>🎯</span> 门槛 <span class="font-medium ${isExpired ? 'text-gray-500' : 'text-gray-900'}">${stock.threshold}</span>
            </p>
            ` : ''}
          </div>
          ${stock.companyIntro ? `
          <div class="border-t ${borderClass} pt-2">
            <div class="flex items-center justify-between cursor-pointer select-none py-1" onclick="toggleCompanyIntro(${index})">
              <span class="text-xs font-medium ${subTextColorClass}">📋 公司简介</span>
              <span id="introToggle${index}" class="text-xs ${isExpired ? 'text-gray-400' : 'text-blue-500'}">展开 ▼</span>
            </div>
            <div id="companyIntro${index}" class="hidden mt-2 ${introBgClass} rounded-lg p-2.5 text-xs ${subTextColorClass} leading-relaxed">
              ${stock.companyIntro}
            </div>
          </div>
          ` : ''}
        </div>
      `}).join('');
      
      // 添加展开/收起函数到全局
      (window as unknown as { toggleCompanyIntro: (index: number) => void }).toggleCompanyIntro = (index: number) => {
        const introEl = document.getElementById(`companyIntro${index}`);
        const toggleEl = document.getElementById(`introToggle${index}`);
        if (introEl && toggleEl) {
          if (introEl.classList.contains('hidden')) {
            introEl.classList.remove('hidden');
            toggleEl.textContent = '收起 ▲';
          } else {
            introEl.classList.add('hidden');
            toggleEl.textContent = '展开 ▼';
          }
        }
      };
    } else {
      // 如果解析失败，显示原始内容
      stockList.innerHTML = `
        <div class="bg-gray-50 rounded-xl p-3">
          <pre class="text-xs text-gray-700 whitespace-pre-wrap">${markdownContent}</pre>
        </div>
      `;
    }

    // 提取温馨提示
    const tipsMatch = markdownContent.match(/温馨提示[：:](.+?)(?=\n\n|$)/s);
    if (tipsMatch) {
      tipsContent.innerHTML = `
        <p class="text-xs text-gray-700 leading-relaxed">
          ${tipsMatch[1].trim().replace(/\[.+?\]/g, '')}
        </p>
      `;
    }
  }

  // 更新按钮点击事件
  updateBtn.addEventListener('click', async () => {
    const currentDate = currentDateInput.value;

    if (!currentDate) {
      showStatus('请选择日期', 'error');
      return;
    }

    // 禁用按钮，显示加载状态
    updateBtn.disabled = true;
    updateBtnText.textContent = '更新中...';
    hideStatus();
    stockList.innerHTML = `
      <div class="text-center py-6">
        <div class="inline-block animate-spin rounded-full h-6 w-6 border-4 border-blue-500 border-t-transparent"></div>
        <p class="text-gray-400 mt-3 text-xs">正在获取最新公告...</p>
      </div>
    `;

    try {
      // 先尝试从数据库获取配置
      const configsResponse = await fetch('/api/workflow/configs');
      const configsResult = await configsResponse.json();
      
      let configId: string | undefined;
      
      if (configsResult.success && configsResult.data && configsResult.data.length > 0) {
        // 使用第一个启用的配置
        const activeConfig = configsResult.data.find((c: { is_active: boolean }) => c.is_active);
        if (activeConfig) {
          configId = activeConfig.id;
        }
      }

      if (!configId) {
        showStatus('请先在管理后台配置工作流参数', 'error');
        stockList.innerHTML = `
          <div class="text-center text-gray-400 py-6 text-xs">
            <p>请先在管理后台配置工作流参数</p>
          </div>
        `;
        return;
      }

      showStatus('正在启动工作流...', 'info');

      // 调用工作流API（异步模式）
      const response = await fetch('/api/workflow/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_date: currentDate,
          config_id: configId,
          execution_type: 'manual',
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || '工作流调用失败');
      }

      // 异步模式：开始轮询状态
      if (result.async && result.logId) {
        const logId = result.logId;
        showStatus('工作流已启动，正在执行中（约需4-5分钟）...', 'info');
        
        // 轮询查询状态，每5秒查询一次
        const pollInterval = 5000;
        const maxAttempts = 120; // 最多轮询120次（10分钟）
        let attempts = 0;

        const pollStatus = async (): Promise<void> => {
          attempts++;
          
          try {
            const statusResponse = await fetch(`/api/workflow/status/${logId}`);
            const statusResult = await statusResponse.json();

            if (!statusResult.success) {
              throw new Error('查询状态失败');
            }

            const { status, errorMessage, outputData } = statusResult.data;

            if (status === 'success') {
              // 执行成功
              const markdownContent = outputData?.markdown_content;
              if (markdownContent) {
                renderAnnouncement(markdownContent);
                showStatus('更新成功！', 'success');
              } else {
                stockList.innerHTML = `
                  <div class="bg-gray-50 rounded-xl p-3">
                    <pre class="text-xs text-gray-700 whitespace-pre-wrap">${JSON.stringify(outputData, null, 2)}</pre>
                  </div>
                `;
                showStatus('工作流执行成功，但未找到公告内容', 'success');
              }
              updateBtn.disabled = false;
              updateBtnText.textContent = '更新';
              return;
            }

            if (status === 'failed') {
              throw new Error(errorMessage || '工作流执行失败');
            }

            // 仍在执行中
            if (attempts < maxAttempts) {
              const elapsedMinutes = Math.floor((attempts * pollInterval) / 60000);
              const elapsedSeconds = Math.floor(((attempts * pollInterval) % 60000) / 1000);
              showStatus(`执行中... 已等待 ${elapsedMinutes}分${elapsedSeconds}秒`, 'info');
              setTimeout(pollStatus, pollInterval);
            } else {
              throw new Error('轮询超时（超过10分钟），请检查日志');
            }
          } catch (error) {
            const errorMsg = error instanceof Error ? error.message : '查询状态失败';
            showStatus(`错误: ${errorMsg}`, 'error');
            stockList.innerHTML = `
              <div class="text-center text-red-400 py-6 text-xs">
                <p>${errorMsg}</p>
              </div>
            `;
            updateBtn.disabled = false;
            updateBtnText.textContent = '更新';
          }
        };

        // 开始轮询
        setTimeout(pollStatus, pollInterval);
        return;
      }

      // 兼容旧的同步模式（如果服务器返回了数据）
      const markdownContent = result.data?.markdown_content;
      
      if (markdownContent) {
        renderAnnouncement(markdownContent);
        showStatus('更新成功！', 'success');
      } else {
        stockList.innerHTML = `
          <div class="bg-gray-50 rounded-xl p-3">
            <pre class="text-xs text-gray-700 whitespace-pre-wrap">${JSON.stringify(result.data, null, 2)}</pre>
          </div>
        `;
        showStatus('工作流执行成功，但未找到公告内容', 'success');
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      showStatus(`更新失败: ${errorMessage}`, 'error');
      stockList.innerHTML = `
        <div class="text-center text-red-400 py-6 text-xs">
          <p>${errorMessage}</p>
        </div>
      `;
    } finally {
      // 注意：异步模式下不在 finally 中启用按钮，而是在轮询结束后处理
      // updateBtn.disabled = false;
      // updateBtnText.textContent = '更新';
    }
  });

  // 页面加载时自动获取最新公告
  async function loadLatestAnnouncement() {
    try {
      const response = await fetch('/api/announcements/latest');
      const result = await response.json();
      
      if (result.success && result.data && result.data.markdown_content) {
        renderAnnouncement(result.data.markdown_content);
      } else {
        // 无数据时显示空状态
        stockList.innerHTML = `
          <div class="text-center text-gray-400 py-8">
            <p class="text-sm">暂无公告数据</p>
            <p class="text-xs mt-2">请点击"更新"按钮获取最新数据</p>
          </div>
        `;
        tipsContent.innerHTML = `<p class="text-xs text-gray-700 leading-relaxed">暂无提示</p>`;
      }
    } catch (error) {
      // 加载失败时显示空状态
      stockList.innerHTML = `
        <div class="text-center text-gray-400 py-8">
          <p class="text-sm">加载失败</p>
          <p class="text-xs mt-2">请点击"更新"按钮重试</p>
        </div>
      `;
      tipsContent.innerHTML = `<p class="text-xs text-gray-700 leading-relaxed">暂无提示</p>`;
    }
  }

  // 自动加载最新公告
  loadLatestAnnouncement();

  // 一键复制功能
  copyAllBtn.addEventListener('click', async () => {
    if (!latestMarkdownContent) {
      showStatus('暂无公告内容可复制', 'error');
      return;
    }

    try {
      // 禁用按钮，显示处理中
      copyAllBtn.disabled = true;
      copyAllBtnText.textContent = '复制中...';

      // 尝试使用现代 Clipboard API
      let copySuccess = false;
      
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(latestMarkdownContent);
          copySuccess = true;
        } catch {
          // Clipboard API 失败，使用 fallback
          copySuccess = false;
        }
      }
      
      // Fallback: 使用传统的 execCommand 方法（兼容更多移动浏览器）
      if (!copySuccess) {
        const textArea = document.createElement('textarea');
        textArea.value = latestMarkdownContent;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        textArea.style.top = '0';
        textArea.style.width = '2em';
        textArea.style.height = '2em';
        textArea.style.padding = '0';
        textArea.style.border = 'none';
        textArea.style.outline = 'none';
        textArea.style.boxShadow = 'none';
        textArea.style.background = 'transparent';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
          const successful = document.execCommand('copy');
          document.body.removeChild(textArea);
          if (!successful) {
            throw new Error('execCommand failed');
          }
          copySuccess = true;
        } catch {
          document.body.removeChild(textArea);
          copySuccess = false;
        }
      }
      
      if (copySuccess) {
        // 显示成功状态
        copyAllBtnText.textContent = '已复制到剪贴板！';
        showStatus('公告内容已复制到剪贴板', 'success');

        // 2秒后恢复按钮状态
        setTimeout(() => {
          copyAllBtn.disabled = false;
          copyAllBtnText.textContent = '一键复制公告内容';
        }, 2000);
      } else {
        throw new Error('复制失败');
      }

    } catch (error) {
      copyAllBtn.disabled = false;
      copyAllBtnText.textContent = '一键复制公告内容';
      showStatus('复制失败，请手动选择内容复制', 'error');
    }
  });
}
