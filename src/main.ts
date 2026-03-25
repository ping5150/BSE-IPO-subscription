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
    <div class="relative overflow-x-hidden" style="background: linear-gradient(180deg, #1E3A8A 0%, #3B82F6 50%, #60A5FA 100%);">
      ${showManageBtn ? `
      <!-- 管理后台入口按钮 -->
      <div class="absolute top-2 right-2 z-20">
        <a 
          href="/admin" 
          class="inline-flex items-center px-2.5 py-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white text-xs font-medium rounded-lg transition-all"
        >
          <svg class="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
          </svg>
          管理
        </a>
      </div>
      ` : ''}
      
      <!-- 顶部标题区 -->
      <header class="relative z-10 px-4 pt-5 pb-2">
        <div class="flex items-end justify-between">
          <h1 class="text-white font-bold self-center" style="font-size: 1.125rem; letter-spacing: 0.2em;">
            北交所打新公告
          </h1>
          <!-- 右上角图片 -->
          <div class="relative flex-shrink-0" style="margin-bottom: -15px; z-index: 10;">
            <img 
              src="/logo.png" 
              alt="北交所打新" 
              class="object-contain"
              style="width: 72px; height: 72px; filter: drop-shadow(0 4px 12px rgba(0,0,0,0.2));"
            />
          </div>
        </div>
      </header>

      <!-- 中部核心内容区 -->
      <main class="relative z-10 px-3 pb-3">
        <div class="bg-white rounded-2xl overflow-hidden shadow-xl">
          
          <!-- 日期选择和更新按钮 -->
          <div class="p-3 border-b border-gray-100 bg-gray-50/80">
            <div class="flex items-end gap-2">
              <div class="flex-1">
                <label class="block text-xs text-gray-400 mb-1">选择日期</label>
                <input 
                  type="date" 
                  id="currentDate" 
                  value="${defaultDate}"
                  class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 text-sm text-gray-800 bg-white"
                />
              </div>
              <button 
                id="updateBtn"
                class="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-all shadow-sm flex items-center justify-center"
              >
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                <span id="updateBtnText">更新</span>
              </button>
            </div>
            <!-- 状态提示 -->
            <div id="statusMessage" class="hidden mt-2 p-2 rounded-lg text-xs"></div>
          </div>

          <!-- 公告内容 -->
          <div id="announcementContent" class="p-3">
            <div class="flex items-center mb-2.5">
              <div class="w-0.5 h-4 rounded-full bg-blue-500"></div>
              <h2 class="text-sm font-semibold ml-2 text-gray-700">📌 本周公告</h2>
            </div>
            
            <div id="stockList" class="space-y-2.5">
              <!-- 默认内容 -->
              <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 border border-blue-100/50">
                <div class="flex items-center mb-1.5">
                  <span class="inline-flex items-center justify-center bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded font-medium min-w-[32px]">周一</span>
                  <span class="ml-2 font-medium text-gray-800 text-sm">悦龙科技</span>
                </div>
                <p class="text-gray-400 text-xs mb-1.5">920188 · 2026年3月16日 申购</p>
                <div class="space-y-0.5 text-xs">
                  <p class="text-gray-600">
                    💰 预测门槛 <span class="font-semibold text-gray-800">1347.8 万元</span>
                  </p>
                </div>
              </div>
              
              <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 border border-blue-100/50">
                <div class="flex items-center mb-1.5">
                  <span class="inline-flex items-center justify-center bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded font-medium min-w-[32px]">周一</span>
                  <span class="ml-2 font-medium text-gray-800 text-sm">隆源股份</span>
                </div>
                <p class="text-gray-400 text-xs mb-1.5">920055 · 2026年3月23日 申购</p>
                <div class="space-y-0.5 text-xs">
                  <p class="text-gray-600">
                    💰 顶格 <span class="font-semibold text-gray-800">1889.55 万元</span>
                  </p>
                  <p class="text-gray-600">
                    🎯 门槛 <span class="font-semibold text-gray-800">588 - 627 万元</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- 分隔装饰 -->
          <div class="py-2 px-3">
            <div class="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
          </div>

          <!-- 温馨提示 -->
          <div class="p-3">
            <div class="flex items-center mb-2">
              <div class="w-0.5 h-4 rounded-full bg-amber-400"></div>
              <h2 class="text-sm font-semibold ml-2 text-gray-700">💡 温馨提示</h2>
            </div>
            <div id="tipsContent" class="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-2.5 border border-amber-100/60">
              <p class="text-xs text-gray-600 leading-relaxed">
                近期 2 次打新，请提前备好资金
              </p>
            </div>
            
            <!-- 一键复制按钮 -->
            <button 
              id="copyAllBtn"
              class="mt-2.5 w-full py-2.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-medium rounded-xl transition-all shadow-sm flex items-center justify-center"
            >
              <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/>
              </svg>
              <span id="copyAllBtnText">一键复制公告内容</span>
            </button>
          </div>

        </div>
      </main>

      <!-- 底部 -->
      <footer class="relative z-10 px-3 pb-2 pt-1 text-center">
        <p class="text-blue-100/80 text-xs">
          军师子牙
        </p>
      </footer>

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

    // 渲染股票列表
    if (stocks.length > 0) {
      stockList.innerHTML = stocks.map((stock, index) => `
        <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 border border-blue-100/50 overflow-hidden">
          <div class="flex items-center mb-1.5">
            <span class="inline-flex items-center justify-center bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded font-medium min-w-[32px]">${stock.weekday}</span>
            <span class="ml-2 font-medium text-gray-800 text-sm">${stock.name}</span>
          </div>
          <p class="text-gray-400 text-xs mb-1.5">${stock.code} · ${stock.date} 申购</p>
          <div class="space-y-0.5 text-xs mb-2">
            ${stock.maxAmount ? `
            <p class="text-gray-600">
              💰 顶格 <span class="font-semibold text-gray-800">${stock.maxAmount}</span>
            </p>
            ` : ''}
            ${stock.threshold ? `
            <p class="text-gray-600">
              🎯 门槛 <span class="font-semibold text-gray-800">${stock.threshold}</span>
            </p>
            ` : ''}
          </div>
          ${stock.companyIntro ? `
          <div class="border-t border-blue-100/60 pt-2">
            <div class="flex items-center justify-between cursor-pointer select-none py-1" onclick="toggleCompanyIntro(${index})">
              <span class="text-xs font-medium text-gray-600">📋 公司简介</span>
              <span id="introToggle${index}" class="text-xs text-blue-500">展开 ▼</span>
            </div>
            <div id="companyIntro${index}" class="hidden mt-2 bg-white/80 rounded-lg p-2.5 text-xs text-gray-600 leading-relaxed break-words overflow-hidden">
              ${stock.companyIntro}
            </div>
          </div>
          ` : ''}
        </div>
      `).join('');
      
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
        <div class="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-3 border border-gray-200/50">
          <pre class="text-xs text-gray-600 whitespace-pre-wrap">${markdownContent}</pre>
        </div>
      `;
    }

    // 提取温馨提示
    const tipsMatch = markdownContent.match(/温馨提示[：:](.+?)(?=\n\n|$)/s);
    if (tipsMatch) {
      tipsContent.innerHTML = `
        <p class="text-xs text-gray-600 leading-relaxed">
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
        <div class="inline-block animate-spin rounded-full h-6 w-6 border-4 border-blue-400 border-t-transparent"></div>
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

      showStatus('正在调用智能体，查询最新打新数据，稍等大约5分钟...', 'info');

      // 调用工作流API
      const response = await fetch('/api/workflow/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_date: currentDate,
          config_id: configId,
          execution_type: 'manual', // 标记为手动执行
        }),
      });

      const result = await response.json();


      if (!response.ok) {
        throw new Error(result.error || '工作流调用失败');
      }

      // 提取markdown_content
      const markdownContent = result.data?.markdown_content;
      
      if (markdownContent) {
        renderAnnouncement(markdownContent);
        showStatus('更新成功！', 'success');
      } else {
        stockList.innerHTML = `
          <div class="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-3 border border-gray-200/50">
            <pre class="text-xs text-gray-600 whitespace-pre-wrap">${JSON.stringify(result.data, null, 2)}</pre>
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
      updateBtn.disabled = false;
      updateBtnText.textContent = '更新';
    }
  });

  // 页面加载时自动获取最新公告
  async function loadLatestAnnouncement() {
    // 测试数据（当数据库无数据时使用）
    const testMarkdown = `【北交所打新 商机预告 / 公告】

周三：晨光电机 (920011,2026 年 3 月 25 日 申购)
顶格申购金额 1441.5 万元
预测门槛金额 480 万元左右至 485 万元左右
公司简介：发行价格 15.50 元 / 股。发行数量 2066.6667 万股。市盈率 14.96 倍。主营业务是微特电机的研发、生产和销售，主要产品有交流串激电机、直流无刷电机、直流有刷电机，是国家专精特新 "小巨人" 与浙江 "隐形冠军" 企业，超六成收入来自清洁电器领域，客户涵盖新宝股份、德尔玛等头部品牌

周一：隆源股份 (920055,2026-03-23 申购)
顶格申购金额 
预测门槛金额 569万元
公司简介：发行价格 15.50 元 / 股。发行数量 2066.6667 万股。市盈率 14.96 倍。主营业务是微特电机的研发、生产和销售，主要产品有交流串激电机、直流无刷电机、直流有刷电机，是国家专精特新 "小巨人" 与浙江 "隐形冠军" 企业，超六成收入来自清洁电器领域，客户涵盖新宝股份、德尔玛等头部品牌

温馨提示：近期 1 次打新，请提前备好资金`;
    
    try {
      const response = await fetch('/api/announcements/latest');
      const result = await response.json();
      
      if (result.success && result.data && result.data.markdown_content) {
        renderAnnouncement(result.data.markdown_content);
      } else {
        renderAnnouncement(testMarkdown);
      }
    } catch (error) {
      renderAnnouncement(testMarkdown);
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

      // 复制到剪贴板
      await navigator.clipboard.writeText(latestMarkdownContent);
      
      // 显示成功状态
      copyAllBtnText.textContent = '已复制到剪贴板！';
      copyAllBtn.classList.remove('from-emerald-500', 'to-teal-500', 'hover:from-emerald-600', 'hover:to-teal-600');
      copyAllBtn.classList.add('from-emerald-400', 'to-teal-400');
      
      showStatus('公告内容已复制到剪贴板', 'success');

      // 2秒后恢复按钮状态
      setTimeout(() => {
        copyAllBtn.disabled = false;
        copyAllBtnText.textContent = '一键复制公告内容';
        copyAllBtn.classList.remove('from-emerald-400', 'to-teal-400');
        copyAllBtn.classList.add('from-emerald-500', 'to-teal-500', 'hover:from-emerald-600', 'hover:to-teal-600');
      }, 2000);

    } catch (error) {
      copyAllBtn.disabled = false;
      copyAllBtnText.textContent = '一键复制公告内容';
      showStatus('复制失败，请重试', 'error');
    }
  });
}
