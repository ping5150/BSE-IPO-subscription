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
          
          <!-- 3D卡通形象 -->
          <div class="relative animate-fadeInUp flex-shrink-0" style="animation-delay: 0.25s;">
            <div class="w-28 h-28 relative">
              <!-- 卡通人物SVG -->
              <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-2xl">
                <!-- 阴影 -->
                <ellipse cx="50" cy="92" rx="25" ry="5" fill="rgba(0,0,0,0.1)"/>
                <!-- 身体 -->
                <ellipse cx="50" cy="85" rx="20" ry="10" fill="#C62828"/>
                <!-- 红色外套 -->
                <path d="M30 58 Q35 85 50 85 Q65 85 70 58 L68 42 Q50 52 32 42 Z" fill="#D32F2F"/>
                <!-- 外套细节 -->
                <path d="M32 42 Q35 50 32 58" stroke="#B71C1C" stroke-width="1" fill="none"/>
                <path d="M68 42 Q65 50 68 58" stroke="#B71C1C" stroke-width="1" fill="none"/>
                <!-- 衬衫领子 -->
                <path d="M42 42 L50 52 L58 42" fill="white" stroke="#E0E0E0" stroke-width="1"/>
                <!-- 领带 -->
                <path d="M47 48 L50 68 L53 48 Z" fill="#1A237E"/>
                <path d="M48 48 L50 50 L52 48" fill="#283593"/>
                <!-- 头部 -->
                <circle cx="50" cy="30" r="18" fill="#FFCCBC"/>
                <!-- 银发 -->
                <path d="M32 25 Q35 10 50 8 Q65 10 68 25 Q68 18 50 15 Q32 18 32 25" fill="#BDBDBD"/>
                <path d="M34 28 Q38 18 50 16 Q62 18 66 28" fill="#9E9E9E"/>
                <!-- 眼镜 -->
                <circle cx="44" cy="28" r="5" stroke="#37474F" stroke-width="1.5" fill="none"/>
                <circle cx="56" cy="28" r="5" stroke="#37474F" stroke-width="1.5" fill="none"/>
                <line x1="49" y1="28" x2="51" y2="28" stroke="#37474F" stroke-width="1.5"/>
                <line x1="39" y1="28" x2="36" y2="26" stroke="#37474F" stroke-width="1.5"/>
                <line x1="61" y1="28" x2="64" y2="26" stroke="#37474F" stroke-width="1.5"/>
                <!-- 眼睛 -->
                <circle cx="44" cy="28" r="1.5" fill="#333"/>
                <circle cx="56" cy="28" r="1.5" fill="#333"/>
                <!-- 微笑 -->
                <path d="M45 35 Q50 38 55 35" stroke="#BF360C" stroke-width="1.5" fill="none"/>
                <!-- 腮红 -->
                <circle cx="38" cy="33" r="2.5" fill="#FFAB91" opacity="0.5"/>
                <circle cx="62" cy="33" r="2.5" fill="#FFAB91" opacity="0.5"/>
              </svg>
              
              <!-- 手持物品 - 金色投资模型 -->
              <div class="absolute -bottom-3 -left-5 w-14 h-14 animate-fadeInUp" style="animation-delay: 0.4s;">
                <svg viewBox="0 0 50 50" class="w-full h-full drop-shadow-lg">
                  <rect x="8" y="18" width="34" height="28" rx="4" fill="url(#goldGradient)"/>
                  <rect x="8" y="18" width="34" height="6" rx="4" fill="#FFEB3B"/>
                  <text x="25" y="40" text-anchor="middle" fill="#F57F17" font-size="14" font-weight="bold">$</text>
                  <defs>
                    <linearGradient id="goldGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" style="stop-color:#FFD700"/>
                      <stop offset="100%" style="stop-color:#FFA000"/>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              
              <!-- 手持物品 - 蓝色手册 -->
              <div class="absolute -bottom-3 -right-1 w-11 h-14 animate-fadeInUp" style="animation-delay: 0.45s;">
                <svg viewBox="0 0 40 50" class="w-full h-full drop-shadow-lg">
                  <rect x="5" y="5" width="30" height="40" rx="3" fill="url(#blueGradient)"/>
                  <rect x="5" y="5" width="30" height="40" rx="3" fill="none" stroke="#1976D2" stroke-width="1"/>
                  <text x="20" y="24" text-anchor="middle" fill="white" font-size="7" font-weight="bold">商机</text>
                  <text x="20" y="33" text-anchor="middle" fill="white" font-size="7" font-weight="bold">物料</text>
                  <defs>
                    <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style="stop-color:#2196F3"/>
                      <stop offset="100%" style="stop-color:#1565C0"/>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              
              <!-- 手持物品 - 红色手册 -->
              <div class="absolute -bottom-5 right-2 w-10 h-13 animate-fadeInUp" style="animation-delay: 0.5s;">
                <svg viewBox="0 0 35 45" class="w-full h-full drop-shadow-lg">
                  <rect x="3" y="3" width="29" height="39" rx="2" fill="url(#redGradient)"/>
                  <rect x="3" y="3" width="29" height="39" rx="2" fill="none" stroke="#C62828" stroke-width="1"/>
                  <text x="17.5" y="22" text-anchor="middle" fill="white" font-size="6" font-weight="bold">全市场</text>
                  <defs>
                    <linearGradient id="redGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style="stop-color:#E53935"/>
                      <stop offset="100%" style="stop-color:#C62828"/>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- 中部核心内容区 -->
      <main class="flex-1 px-4 pb-6 z-10">
        <div class="bg-white rounded-3xl overflow-hidden card-shadow animate-slideDown" style="background: linear-gradient(to bottom, #FFFAF8, #FFF5F0);">
          
          <!-- 场景共情文案 -->
          <div class="p-6 pb-4">
            <div class="flex items-center mb-4">
              <div class="w-1.5 h-7 rounded-full" style="background: linear-gradient(to bottom, #C65D2D, #E67E22);"></div>
              <h2 class="text-lg font-bold ml-3" style="color: #2D2D2D;">今日工作场景</h2>
            </div>
            <p class="text-base leading-relaxed pl-4" style="color: #555555;">
              晨会结束，指标任务堆在案头——今天从哪类客户入手？如何促进客户开口，并引出产品介绍？
            </p>
          </div>

          <!-- 分割线 -->
          <div class="mx-6 h-px" style="background: linear-gradient(to right, transparent, #E0E0E0 20%, #E0E0E0 80%, transparent);"></div>

          <!-- 解决方案输出 -->
          <div class="p-6 pt-4">
            <div class="flex items-center mb-4">
              <div class="w-1.5 h-7 rounded-full" style="background: linear-gradient(to bottom, #2D7DD2, #42A5F5);"></div>
              <h2 class="text-lg font-bold ml-3" style="color: #2D2D2D;">今日策略已配齐</h2>
            </div>
            <div class="space-y-3.5">
              <div class="flex items-start group cursor-pointer transition-transform hover:translate-x-1">
                <span class="inline-block w-2.5 h-2.5 rounded-full mt-2 mr-3 flex-shrink-0 shadow-sm" style="background: linear-gradient(135deg, #E67E22, #D35400);"></span>
                <p class="text-base leading-relaxed">
                  <strong class="font-semibold" style="color: #C65D2D;">活动吸金</strong>
                  <span style="color: #666666;">主攻存款</span>
                </p>
              </div>
              <div class="flex items-start group cursor-pointer transition-transform hover:translate-x-1">
                <span class="inline-block w-2.5 h-2.5 rounded-full mt-2 mr-3 flex-shrink-0 shadow-sm" style="background: linear-gradient(135deg, #42A5F5, #2D7DD2);"></span>
                <p class="text-base leading-relaxed">
                  <strong class="font-semibold" style="color: #2D7DD2;">理财漫画</strong>
                  <span style="color: #666666;">软化沟通</span>
                </p>
              </div>
              <div class="flex items-start group cursor-pointer transition-transform hover:translate-x-1">
                <span class="inline-block w-2.5 h-2.5 rounded-full mt-2 mr-3 flex-shrink-0 shadow-sm" style="background: linear-gradient(135deg, #66BB6A, #43A047);"></span>
                <p class="text-base leading-relaxed">
                  <strong class="font-semibold" style="color: #43A047;">公募投教</strong>
                  <span style="color: #666666;">埋下需求</span>
                </p>
              </div>
              <div class="flex items-start group cursor-pointer transition-transform hover:translate-x-1">
                <span class="inline-block w-2.5 h-2.5 rounded-full mt-2 mr-3 flex-shrink-0 shadow-sm" style="background: linear-gradient(135deg, #AB47BC, #8E24AA);"></span>
                <p class="text-base leading-relaxed">
                  <strong class="font-semibold" style="color: #8E24AA;">全球市场与两会资讯</strong>
                  <span style="color: #666666;">给你全天候的对话切口</span>
                </p>
              </div>
            </div>
          </div>

          <!-- 底部交互引导区 -->
          <div class="px-6 pb-6">
            <button class="w-full p-4 rounded-2xl interactive-btn cursor-pointer border-2 border-transparent hover:border-blue-200 transition-all" style="background: linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%);">
              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <!-- 下载图标 -->
                  <div class="w-12 h-12 rounded-xl flex items-center justify-center mr-3 shadow-md" style="background: linear-gradient(135deg, #2D7DD2 0%, #1976D2 100%);">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="7 10 12 15 17 10"/>
                      <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                  </div>
                  <div class="flex-1 text-left">
                    <p class="text-base font-bold mb-0.5" style="color: #1565C0;">
                      点发送即用
                    </p>
                    <p class="text-sm" style="color: #64B5F6;">
                      让每一次触达都精准有力
                    </p>
                  </div>
                </div>
                
                <!-- 右箭头 -->
                <div class="w-8 h-8 rounded-full flex items-center justify-center" style="background: rgba(45, 125, 210, 0.1);">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2D7DD2" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </div>
              </div>
            </button>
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

  // 添加交互事件
  const btn = app.querySelector('.interactive-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      // 点击动画反馈
      btn.classList.add('animate-pulse-subtle');
      setTimeout(() => {
        btn.classList.remove('animate-pulse-subtle');
        // 这里可以添加实际的下载或分享逻辑
        alert('功能开发中，即将为您发送营销素材...');
      }, 300);
    });
  }
}
