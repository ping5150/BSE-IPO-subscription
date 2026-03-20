export function initApp(): void {
  const app = document.getElementById('app');

  if (!app) {
    console.error('App element not found');
    return;
  }

  // 检查URL参数和生产环境
  const urlParams = new URLSearchParams(window.location.search);
  const isManage = urlParams.get('isManage') === 'true';
  // 通过判断是否为开发环境（localhost或包含dev关键字）
  const hostname = window.location.hostname;
  const isProduction = hostname !== 'localhost' && !hostname.includes('dev');
  const showAdminEntry = isManage || isProduction;

  // 如果是生产环境且没有isManage参数，重定向到admin.html
  if (isProduction && !isManage) {
    window.location.href = '/admin.html';
    return;
  }

  app.innerHTML = `
    <div class="min-h-screen flex flex-col relative overflow-hidden" style="background: linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%);">
      
      <!-- 管理后台入口按钮 -->
      ${showAdminEntry ? `
      <div class="absolute top-4 right-4 z-20">
        <a 
          href="/admin.html" 
          class="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white text-sm font-medium rounded-lg transition-all"
        >
          <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
          </svg>
          管理后台
        </a>
      </div>
      ` : ''}
      
      <!-- 背景装饰元素 -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div class="absolute top-0 right-0 w-80 h-80 bg-white opacity-5 rounded-full -translate-y-40 translate-x-40"></div>
        <div class="absolute bottom-10 left-0 w-60 h-60 bg-white opacity-5 rounded-full -translate-x-30"></div>
      </div>
      
      <!-- 顶部标题区 -->
      <header class="relative px-6 pt-10 pb-8 z-10">
        <div class="flex items-center justify-between">
          <h1 class="text-white text-2xl font-bold whitespace-nowrap animate-fadeInUp">
            北交所打新公告
          </h1>
          
          <!-- 右上角图片 -->
          <div class="relative animate-fadeInUp flex-shrink-0" style="animation-delay: 0.15s;">
            <img 
              src="https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20260318092226_144_4.jpg&nonce=f306b66b-2fdd-4396-804c-eb0ae8cd3811&project_id=7619178717092560932&sign=248a805e448ac53666833ef7da5a50ec7079fee80aae439505dbf42dde014251" 
              alt="北交所打新" 
              class="w-20 h-20 object-contain rounded-xl"
              style="filter: drop-shadow(0 4px 12px rgba(0,0,0,0.15));"
            />
          </div>
        </div>
      </header>

      <!-- 中部核心内容区 -->
      <main class="flex-1 px-5 pb-8 z-10">
        <div class="bg-white rounded-2xl overflow-hidden shadow-lg animate-slideDown">
          
          <!-- 公告内容 -->
          <div class="p-6">
            <div class="flex items-center mb-5">
              <div class="w-1 h-6 rounded-full bg-blue-500"></div>
              <h2 class="text-lg font-bold ml-3 text-gray-800">📌本周公告</h2>
            </div>
            
            <div class="space-y-4 text-sm">
              <!-- 周2公告 -->
              <div class="bg-blue-50 rounded-xl p-4">
                <div class="flex items-center mb-2">
                  <span class="inline-block bg-blue-500 text-white text-xs px-2 py-1 rounded-md font-medium">周2️⃣</span>
                  <span class="ml-2 font-semibold text-gray-800">海菲曼</span>
                </div>
                <p class="text-gray-600 text-xs mb-2">920183 · 2/24周二申购 · 2/26周四解冻</p>
                <div class="flex items-center text-sm space-x-4">
                  <span class="text-gray-700">
                    <span class="text-blue-600">💰</span> 顶格 <span class="font-medium text-gray-900">933.66万</span>
                  </span>
                  <span class="text-gray-700">
                    <span class="text-blue-600">💰</span> 门槛 <span class="font-medium text-gray-900">850万</span>
                  </span>
                </div>
              </div>
              
              <!-- 周4公告 -->
              <div class="bg-blue-50 rounded-xl p-4">
                <div class="flex items-center mb-2">
                  <span class="inline-block bg-blue-500 text-white text-xs px-2 py-1 rounded-md font-medium">周4️⃣</span>
                  <span class="ml-2 font-semibold text-gray-800">觅睿科技</span>
                </div>
                <p class="text-gray-600 text-xs mb-2">920036 · 2/26周四申购 · 3/2下周一解冻</p>
                <div class="flex items-center text-sm space-x-4">
                  <span class="text-gray-700">
                    <span class="text-blue-600">💰</span> 顶格 <span class="font-medium text-gray-900">1317.5万</span>
                  </span>
                  <span class="text-gray-700">
                    <span class="text-blue-600">💰</span> 门槛 <span class="font-medium text-gray-900">700万</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- 分割线 -->
          <div class="h-2 bg-gray-50"></div>

          <!-- 温馨提示 -->
          <div class="p-6">
            <div class="flex items-center mb-3">
              <div class="w-1 h-6 rounded-full bg-amber-400"></div>
              <h2 class="text-lg font-bold ml-3 text-gray-800">温馨提示</h2>
            </div>
            <div class="bg-amber-50 rounded-xl p-4">
              <p class="text-sm text-gray-700 leading-relaxed">
                本周2次打新，周五无资金解冻
              </p>
            </div>
          </div>

        </div>
      </main>

      <!-- 底部装饰 -->
      <footer class="px-6 pb-6 text-center z-10">
        <p class="text-blue-200 text-xs">
          © 2025 金融营销工具平台
        </p>
      </footer>

    </div>
  `;

}
