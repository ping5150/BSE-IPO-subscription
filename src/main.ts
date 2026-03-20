export function initApp(): void {
  const app = document.getElementById('app');

  if (!app) {
    console.error('App element not found');
    return;
  }

  app.innerHTML = `
    <div class="min-h-screen flex flex-col relative overflow-hidden" style="background: linear-gradient(135deg, #C65D2D 0%, #A64D22 100%);">
      
      <!-- 背景装饰元素 -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div class="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-32 translate-x-32"></div>
        <div class="absolute bottom-20 left-0 w-48 h-48 bg-white opacity-5 rounded-full -translate-x-24"></div>
        <div class="absolute top-1/3 left-10 w-2 h-2 bg-white opacity-20 rounded-full"></div>
        <div class="absolute top-1/2 right-20 w-3 h-3 bg-white opacity-15 rounded-full"></div>
        <div class="absolute top-20 right-40 w-2 h-2 bg-white opacity-25 rounded-full"></div>
      </div>
      
      <!-- 顶部标题区 -->
      <header class="relative px-6 pt-10 pb-14 z-10">
        <div class="flex items-start justify-between">
          <div class="flex-1 pr-4">
            <h1 class="text-white text-4xl font-bold leading-tight mb-3 animate-fadeInUp tracking-wide">
              北交所打新公告
            </h1>
            <div class="flex items-center gap-2 animate-fadeInUp" style="animation-delay: 0.15s;">
              <div class="w-12 h-1 bg-white rounded-full"></div>
              <div class="w-6 h-1 bg-white opacity-60 rounded-full"></div>
            </div>
            <p class="text-white text-sm opacity-80 mt-3 animate-fadeInUp" style="animation-delay: 0.2s;">
              专业的金融营销工具平台
            </p>
          </div>
          
          <!-- 右上角图片 -->
          <div class="relative animate-fadeInUp flex-shrink-0" style="animation-delay: 0.25s;">
            <img 
              src="https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20260318092226_144_4.jpg&nonce=f306b66b-2fdd-4396-804c-eb0ae8cd3811&project_id=7619178717092560932&sign=248a805e448ac53666833ef7da5a50ec7079fee80aae439505dbf42dde014251" 
              alt="北交所打新" 
              class="w-28 h-28 object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </header>

      <!-- 中部核心内容区 -->
      <main class="flex-1 px-4 pb-6 z-10">
        <div class="bg-white rounded-3xl overflow-hidden card-shadow animate-slideDown" style="background: linear-gradient(to bottom, #FFFAF8, #FFF5F0);">
          
          <!-- 公告内容 -->
          <div class="p-6 pb-4">
            <div class="flex items-center mb-4">
              <div class="w-1.5 h-7 rounded-full" style="background: linear-gradient(to bottom, #C65D2D, #E67E22);"></div>
              <h2 class="text-lg font-bold ml-3" style="color: #2D2D2D;">📌本周公告</h2>
            </div>
            <div class="space-y-3 pl-4 text-base" style="color: #555555;">
              <div class="leading-relaxed">
                <p class="font-semibold mb-2" style="color: #2D2D2D;">周2️⃣：海菲曼(920183,2/24周二申购,2/26周四解冻)</p>
                <p class="pl-2">💰 顶格申购金额933.66万</p>
                <p class="pl-2">💰 预测门槛金额850万</p>
              </div>
              <div class="leading-relaxed">
                <p class="font-semibold mb-2" style="color: #2D2D2D;">周4️⃣：觅睿科技(920036,2/26周四申购,3/2下周一解冻)</p>
                <p class="pl-2">💰 顶格申购金额1317.5万</p>
                <p class="pl-2">💰 预测门槛金额700万</p>
              </div>
            </div>
          </div>

          <!-- 分割线 -->
          <div class="mx-6 h-px" style="background: linear-gradient(to right, transparent, #E0E0E0 20%, #E0E0E0 80%, transparent);"></div>

          <!-- 温馨提示 -->
          <div class="p-6 pt-4">
            <div class="flex items-center mb-3">
              <div class="w-1.5 h-7 rounded-full" style="background: linear-gradient(to bottom, #FF9800, #F57C00);"></div>
              <h2 class="text-lg font-bold ml-3" style="color: #2D2D2D;">温馨提示</h2>
            </div>
            <p class="text-base leading-relaxed pl-4" style="color: #666666;">
              本周2次打新，周五无资金解冻
            </p>
          </div>

        </div>
      </main>

      <!-- 底部装饰 -->
      <footer class="px-6 py-5 text-center z-10">
        <div class="flex items-center justify-center gap-2">
          <div class="w-1.5 h-1.5 rounded-full bg-white opacity-40"></div>
          <p class="text-white text-xs opacity-60">
            © 2025 金融营销工具平台
          </p>
          <div class="w-1.5 h-1.5 rounded-full bg-white opacity-40"></div>
        </div>
      </footer>

    </div>
  `;

}
