export function initApp(): void {
  const app = document.getElementById('app');

  if (!app) {
    console.error('App element not found');
    return;
  }

  app.innerHTML = `
    <div class="min-h-screen flex flex-col relative overflow-hidden" style="background: linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%);">
      
      <!-- 背景装饰元素 -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div class="absolute top-0 right-0 w-80 h-80 bg-white opacity-5 rounded-full -translate-y-40 translate-x-40"></div>
        <div class="absolute bottom-10 left-0 w-60 h-60 bg-white opacity-5 rounded-full -translate-x-30"></div>
      </div>
      
      <!-- 顶部标题区 -->
      <header class="relative px-6 pt-12 pb-10 z-10">
        <div class="flex items-start justify-between">
          <div class="flex-1 pr-4">
            <h1 class="text-white text-3xl font-bold leading-tight mb-2 animate-fadeInUp">
              北交所打新公告
            </h1>
            <div class="w-16 h-1 bg-blue-300 rounded-full mb-3 animate-fadeInUp" style="animation-delay: 0.1s;"></div>
            <p class="text-blue-100 text-sm animate-fadeInUp" style="animation-delay: 0.2s;">
              专业的金融营销工具平台
            </p>
          </div>
          
          <!-- 右上角图片 -->
          <div class="relative animate-fadeInUp flex-shrink-0" style="animation-delay: 0.15s;">
            <img 
              src="https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20260318092226_144_4.jpg&nonce=f306b66b-2fdd-4396-804c-eb0ae8cd3811&project_id=7619178717092560932&sign=248a805e448ac53666833ef7da5a50ec7079fee80aae439505dbf42dde014251" 
              alt="北交所打新" 
              class="w-24 h-24 object-contain rounded-2xl"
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
