export const DEPLOY_STEPS = {
  th: [
    {
      step: 1,
      title: 'ย่อไฟล์ให้ใส่เครื่องได้',
      tools: 'FP32 → FP16 / INT8',
      analogy: '🍳 เปรียบเหมือนร้านอาหาร: ย่อตำราสูตรอาหารหนา 1,000 หน้า ให้เหลือแค่โพย 1 หน้า จะได้วางบนโต๊ะครัวเล็กๆ ได้ไม่ล้น และเชฟเปิดดูไวขึ้น 2×!',
      desc: '💻 ในระบบ AI จริง: ย่อขนาดโมเดลให้ใส่ลงแรมการ์ดจอ (VRAM) ได้พอดี ไม่ค้างดับ (OOM)',
    },
    {
      step: 2,
      title: 'ตักเมนูซ้ำรอ + ผัดกระทะใหญ่',
      tools: 'Cache & Batching',
      analogy: '🍳 เปรียบเหมือนร้านอาหาร: เมนูยอดฮิตที่คนสั่งซ้ำทั้งวันให้ตักใส่กล่องรอไว้เลย (Cache) · เมนูเยอะไม่ซ้ำให้ผัดกระทะใหญ่ทีเดียว 16 จาน (Batching)!',
      desc: '💻 ในระบบ AI จริง: คำถามซ้ำตอบจาก Cache ทันที · งานใหญ่ไม่ซ้ำรวมกลุ่มส่ง GPU ทีเดียว',
    },
    {
      step: 3,
      title: 'อุ่นเตาสำรองก่อนทัวร์ลง',
      tools: 'Warm Autoscale',
      analogy: '🍳 เปรียบเหมือนร้านอาหาร: รู้ว่าเที่ยงนี้ทัวร์จะลง 10 คันรถ เลยจุดเตาสำรองและเรียกเชฟมารอตั้งแต่ 11:45 น. คนเข้าปุ๊บผัดได้เลย ไม่ต้องรอติดเตา!',
      desc: '💻 ในระบบ AI จริง: โหลดโมเดลลงเครื่องสำรองรอไว้ล่วงหน้า ป้องกันอาการค้าง (Cold Start)',
    },
    {
      step: 4,
      title: 'ให้ลูกค้า 10% ชิมสูตรใหม่ก่อน',
      tools: 'Canary 10%',
      analogy: '🍳 เปรียบเหมือนร้านอาหาร: คิดสูตรน้ำจิ้มใหม่เสร็จ อย่าเพิ่งราดทั้งร้าน! ลองให้โต๊ะมุมร้านแค่ 10% ชิมก่อน ถ้าเค็มไปอีก 90% ก็ยังกินสูตรเดิมอร่อย!',
      desc: '💻 ในระบบ AI จริง: แบ่งผู้ใช้ 10% ลองโมเดลใหม่ก่อน เพื่อจับบั๊กและข้อมูลเพี้ยน (Data Drift)',
    },
    {
      step: 5,
      title: 'กั้นคิวหน้าร้านชั่วคราวเมื่อล้น',
      tools: 'Circuit Breaker',
      analogy: '🍳 เปรียบเหมือนร้านอาหาร: อยู่ดีๆ คนแห่มาเป็นพันหรือน้ำหลังครัวไม่ไหล ต้องรีบแขวนป้าย "พักรับคิวชั่วคราว" ไม่ให้ครัวพังเละจนกินไม่ได้สักโต๊ะ!',
      desc: '💻 ในระบบ AI จริง: ตัดโหลดสแปมหรือคิวที่ค้างเกินกำลังออกชั่วคราว กันระบบล่มทั้งหลัง',
    },
    {
      step: 6,
      title: 'ยกหม้อสูตรเก่ากลับมาใน 1 วิ',
      tools: 'Blue-Green Rollback',
      analogy: '🍳 เปรียบเหมือนร้านอาหาร: เสิร์ฟสูตรใหม่ไป 3 นาทีแล้วลูกค้าโวย! ไม่ต้องนั่งหาสาเหตุกลางร้าน — ยกหม้อสูตรเก่าที่อุ่นรอข้างๆ กลับมาเสิร์ฟทันทีใน 1 วิ!',
      desc: '💻 ในระบบ AI จริง: สลับกลับไปใช้โมเดลเวอร์ชันเก่าที่เสถียรทันที แล้วค่อยเอาตัวใหม่ไปซ่อม',
    },
  ],
  en: [
    {
      step: 1,
      title: 'Shrink Recipe to Fit Kitchen',
      tools: 'FP32 → FP16 / INT8',
      analogy: '🍳 Restaurant Analogy: Condense a 1,000-page cookbook onto a 1-page cheat sheet so it fits a small kitchen counter and chefs read 2× faster!',
      desc: '💻 In real AI: Shrink trained weights to fit inside GPU VRAM without OOM crashes.',
    },
    {
      step: 2,
      title: 'Pre-Pack Repeats + Big Wok',
      tools: 'Cache & Batching',
      analogy: '🍳 Restaurant Analogy: Keep popular repeat dishes boxed at the counter (Cache), and cook 16 unique orders in one big wok (Batching)!',
      desc: '💻 In real AI: Serve repeat queries via Cache; pack unique jobs with Dynamic Batching.',
    },
    {
      step: 3,
      title: 'Pre-Heat Extra Stoves Before Rush',
      tools: 'Warm Autoscale',
      analogy: '🍳 Restaurant Analogy: Knowing 10 tour buses arrive at noon, light backup stoves at 11:45 AM so you cook immediately with zero startup wait!',
      desc: '💻 In real AI: Pre-load standby GPUs before surges to prevent Cold Start timeouts.',
    },
    {
      step: 4,
      title: 'Let 10% Taste New Sauce First',
      tools: 'Canary 10%',
      analogy: '🍳 Restaurant Analogy: Don’t pour a brand-new sauce on every table! Let 10% taste first—if it’s too salty, 90% are still happy.',
      desc: '💻 In real AI: Route 10% of live traffic to v2 first to catch Data Drift safely.',
    },
    {
      step: 5,
      title: 'Hold the Door When Kitchen Floods',
      tools: 'Circuit Breaker',
      analogy: '🍳 Restaurant Analogy: If 1,000 people rush in or kitchen water stops, pause new seating temporarily so the whole kitchen doesn’t collapse!',
      desc: '💻 In real AI: Shed spam floods or stalled dependencies to stop cascading crashes.',
    },
    {
      step: 6,
      title: 'Swap Back Old Pot in 1 Second',
      tools: 'Blue-Green Rollback',
      analogy: '🍳 Restaurant Analogy: Customers complain 3 minutes after trying the new pot? Don’t debug mid-rush—swap the warm old pot back in 1 second!',
      desc: '💻 In real AI: Flip back to the stable prior model instantly, then fix bugs offline.',
    },
  ],
  'zh-CN': [
    {
      step: 1,
      title: '精简菜谱塞进小厨房',
      tools: 'FP32 → FP16 / INT8',
      analogy: '🍳 开餐厅比喻：把 1000 页厚菜谱缩成 1 页小抄，才能放上小灶台不溢出，厨师翻看快 2 倍！',
      desc: '💻 真实 AI：压缩模型体积塞进显卡 VRAM，避免 OOM 崩溃。',
    },
    {
      step: 2,
      title: '热门备盒装 + 大锅爆炒',
      tools: 'Cache & Batching',
      analogy: '🍳 开餐厅比喻：高频菜提前打包放柜台秒取（Cache）；不重样的大单用大锅一次炒 16 份（Batching）！',
      desc: '💻 真实 AI：重复提问走缓存；大批量不重复任务用批处理。',
    },
    {
      step: 3,
      title: '旅游团到前先预热备用灶',
      tools: 'Warm Autoscale',
      analogy: '🍳 开餐厅比喻：知道中午来 10 辆旅游大巴，11:45 就点着备用炉灶，客人一到立刻下锅！',
      desc: '💻 真实 AI：提前把模型加载到备用显卡待命，消除冷启动卡顿。',
    },
    {
      step: 4,
      title: '先让 10% 客人试吃新酱料',
      tools: 'Canary 10%',
      analogy: '🍳 开餐厅比喻：新调料别一次泼全店！先给 10% 桌子试吃，翻车也不影响另外 90% 客人。',
      desc: '💻 真实 AI：先切 10% 流量试跑新版本，安全拦截数据漂移。',
    },
    {
      step: 5,
      title: '爆单断水时门口暂缓放号',
      tools: 'Circuit Breaker',
      analogy: '🍳 开餐厅比喻：突然涌进一千人或后厨停水，立刻挂牌限流保护后厨，避免全场瘫痪！',
      desc: '💻 真实 AI：自动拦截过载或异常队列，防止雪崩。',
    },
    {
      step: 6,
      title: '1 秒换回保温中的老汤锅',
      tools: 'Blue-Green Rollback',
      analogy: '🍳 开餐厅比喻：新锅端出去 3 分钟客人投诉？别现场排查了，1 秒换回旁边温着的稳妥老汤锅！',
      desc: '💻 真实 AI：秒级回滚至稳定旧版，先保住业务再修 Bug。',
    },
  ],
};

export const INCIDENT_UI = {
  th: {
    tabBtn: '🚨 เคสจริง (20)',
    backBtn: '← กลับไปโหมดการ์ด',
    viewRoadmapBtn: '🗺 ดูขั้นตอน Deploy',
    roadmapTitle: '🗺 6 ขั้นตอนการ Deploy Model (เปรียบเหมือนการเปิดร้านอาหาร 🍳)',
    roadmapSub: 'จำง่ายๆ แบบคนไม่เคยทำระบบมาก่อน: ทำ AI ขึ้นเว็บ ก็เหมือนเตรียมครัวและรับลูกค้า 6 ขั้นนี้ครับ',
    startCasesBtn: 'เข้าใจลำดับขั้นตอนแล้ว — ลุย 20 เคสจริง! 🚨',
    caseLabel: 'เคส {cur} / {total}',
    scoreLabel: 'แก้ตรงจุด {score} / {total}',
    beforeLabel: '📊 อาการหน้างาน (ก่อนแก้)',
    afterLabel: '📈 ผลลัพธ์จำลอง (หลังเลือกใช้)',
    vramKey: 'VRAM',
    latKey: 'p99 Latency',
    statusKey: 'สถานะระบบ',
    pickPrompt: 'คุณเป็นวิศวกร MLOps หน้างาน — จะหยิบเครื่องมือไหนมาแก้สถานการณ์นี้? (ไม่มีใบ้!)',
    verdictBest: '✅ แก้ตรงจุดเป๊ะ! (Best Choice)',
    verdictOk: '⚠️ พอช่วยได้ แต่ยังไม่ดีที่สุด',
    verdictWrong: '❌ ผิดทาง! ระบบพังหนักกว่าเดิม',
    stepTagPrefix: '🗺 อยู่ในลำดับ: ขั้นที่ {step} — {title}',
    tryAgain: '↺ ลองเลือกวิธีอื่น',
    nextCase: 'ไปเคสถัดไป →',
    finishBtn: 'ดูสรุปผล & คู่มือตัดสินใจ →',
    finishTitle: '🎓 สรุปผลการฝึกหน้างานจริง 20 เคส',
    finishScore: 'คุณแก้สถานการณ์ตรงจุดได้ {score} จาก {total} เคส!',
    cheatTitle: '🗺 คู่มือจำง่าย: เจออาการแบบนี้ → หยิบเครื่องมือนี้',
    replayIncidents: '↺ เล่นโหมด 20 เคสอีกรอบ',
    cheatSheet: [
      { symptom: 'โมเดลใหญ่เกิน VRAM เปิดไม่ติด / GPU เล็ก', tool: 'Quantize INT8 (หด 4×) หรือ FP16 (หด 2× เน้นแม่น)' },
      { symptom: 'คนถามคำถามซ้ำ / แชทยาว / สรุปข่าวเดียวกัน', tool: 'KV / Response Cache (ตอบซ้ำทันทีไม่ต้องคิดใหม่)' },
      { symptom: 'งานค้างเป็นหมื่น-ล้านชิ้นที่ข้อมูลไม่ซ้ำกันเลย', tool: 'Dynamic Batching (รวมกลุ่มส่ง GPU ทีเดียว)' },
      { symptom: 'ทราฟฟิกกำลังจะพุ่ง 10× กะทันหัน / Cold Start', tool: 'Warm Autoscale (อุ่นเครื่องสำรองรอไว้ล่วงหน้า)' },
      { symptom: 'ปล่อยโมเดลใหม่ให้ผู้ใช้จริง กลัว Data Drift', tool: 'Canary 10% (ทดลองกลุ่มเล็ก 10% ก่อน)' },
      { symptom: 'โดนบอทยิงสแปม / ฐานข้อมูลปลายทางค้าง', tool: 'Circuit Breaker (ตัดโหลดล้นกันล่มเป็นโดมิโน)' },
      { symptom: 'อัปเดตใหม่พัง Error พุ่ง / ผลลัพธ์เพี้ยนหน้างาน', tool: 'Blue-Green Rollback (สับสวิตช์กลับใน 1 วิ)' },
    ],
  },
  en: {
    tabBtn: '🚨 Real Cases (20)',
    backBtn: '← Back to Card Battle',
    viewRoadmapBtn: '🗺 Deploy Roadmap',
    roadmapTitle: '🗺 The 6-Step ML Model Deployment Pipeline',
    roadmapSub: 'Learn the real end-to-end deployment order first, then solve 20 live incidents:',
    startCasesBtn: 'Got the Flow — Start 20 Real Cases! 🚨',
    caseLabel: 'Case {cur} / {total}',
    scoreLabel: 'Exact Fixes {score} / {total}',
    beforeLabel: '📊 Live Symptom (Before)',
    afterLabel: '📈 Simulated Outcome (After)',
    vramKey: 'VRAM',
    latKey: 'p99 Latency',
    statusKey: 'Status',
    pickPrompt: 'You are the on-call MLOps engineer — which tool solves this incident? (No hints!)',
    verdictBest: '✅ Spot On! (Best Choice)',
    verdictOk: '⚠️ Helps partially, not ideal',
    verdictWrong: '❌ Wrong tool! Made it worse',
    stepTagPrefix: '🗺 Pipeline Step {step}: {title}',
    tryAgain: '↺ Try another tool',
    nextCase: 'Next Case →',
    finishBtn: 'See Summary & Decision Guide →',
    finishTitle: '🎓 20-Case Production Incident Summary',
    finishScore: 'You nailed {score} out of {total} real-world incidents!',
    cheatTitle: '🗺 Quick Decision Guide: Symptom → Right Tool',
    replayIncidents: '↺ Replay 20 Cases',
    cheatSheet: [
      { symptom: 'Model exceeds GPU VRAM on boot / tiny Edge GPU', tool: 'Quantize INT8 (4×) or FP16 (2× high precision)' },
      { symptom: 'Repeated FAQs / multi-turn chat / identical prompts', tool: 'KV / Response Cache (instant reuse)' },
      { symptom: 'Backlog of 50k–1M unique offline items', tool: 'Dynamic Batching (maximize GPU throughput)' },
      { symptom: 'Sudden 10× spike / Cold Start 503 drops', tool: 'Warm Autoscale (pre-warmed pods)' },
      { symptom: 'Shipping new model to live users safely', tool: 'Canary 10% (isolate Data Drift)' },
      { symptom: 'Bot flood / stalled external dependency', tool: 'Circuit Breaker (shed overload)' },
      { symptom: 'Live release spikes errors / broken search', tool: 'Blue-Green Rollback (1-sec switch)' },
    ],
  },
  'zh-CN': {
    tabBtn: '🚨 实战演练 (20)',
    backBtn: '← 返回卡牌战斗',
    viewRoadmapBtn: '🗺 部署流程图',
    roadmapTitle: '🗺 AI 模型生产部署 6 步标准流程',
    roadmapSub: '先看懂完整上线顺序，再挑战 20 个真实生产故障场景：',
    startCasesBtn: '看懂流程了 — 挑战 20 个实战场景！🚨',
    caseLabel: '场景 {cur} / {total}',
    scoreLabel: '精准解决 {score} / {total}',
    beforeLabel: '📊 现场症状（处理前）',
    afterLabel: '📈 模拟结果（处理后）',
    vramKey: '显存',
    latKey: 'p99 延迟',
    statusKey: '系统状态',
    pickPrompt: '你是值班 MLOps 工程师 — 遇到这种状况该用哪张牌？（无提示！）',
    verdictBest: '✅ 精准对症！(最佳方案)',
    verdictOk: '⚠️ 有一定缓解，但非最佳',
    verdictWrong: '❌ 选错了！系统雪上加霜',
    stepTagPrefix: '🗺 所属流程：第 {step} 步 — {title}',
    tryAgain: '↺ 换个工具重试',
    nextCase: '下一场景 →',
    finishBtn: '查看总结与决策指南 →',
    finishTitle: '🎓 20 场景实战总结',
    finishScore: '你在 {total} 个实战场景中精准解决了 {score} 个！',
    cheatTitle: '🗺 速查决策表：看到什么症状 → 用什么工具',
    replayIncidents: '↺ 重玩 20 实战场景',
    cheatSheet: [
      { symptom: '模型撑爆显存 / 小显存设备部署', tool: 'Quantize INT8 (缩小 4×) 或 FP16 (高精度减半)' },
      { symptom: '高频重复问答 / 长对话历史 / 热门摘要', tool: 'KV / Response Cache（秒回复用）' },
      { symptom: '海量不重复离线图片或向量任务', tool: 'Dynamic Batching（合并批处理拉满吞吐）' },
      { symptom: '突发 10× 流量 / 冷启动超时', tool: 'Warm Autoscale（提前预热扩容）' },
      { symptom: '新模型上线担心数据漂移', tool: 'Canary 10%（先灰度 10% 试跑）' },
      { symptom: '遭遇恶意刷量或下游数据库卡死', tool: 'Circuit Breaker（限流熔断防雪崩）' },
      { symptom: '刚上线报错飙升或结果错乱', tool: 'Blue-Green Rollback（1 秒回滚旧版）' },
    ],
  },
};

function makeCase(id, stepNum, thTitle, thSymptom, before, choices, enTitle, enSymptom, zhTitle, zhSymptom) {
  return {
    id,
    stepNum,
    th: { title: thTitle, symptom: thSymptom, beforeMetrics: before, choices },
    en: {
      title: enTitle || thTitle,
      symptom: enSymptom || thSymptom,
      beforeMetrics: before,
      choices: choices.map((c) => ({
        ...c,
        feedback: c.enFeedback || c.feedback,
      })),
    },
    'zh-CN': {
      title: zhTitle || enTitle || thTitle,
      symptom: zhSymptom || enSymptom || thSymptom,
      beforeMetrics: before,
      choices: choices.map((c) => ({
        ...c,
        feedback: c.zhFeedback || c.enFeedback || c.feedback,
      })),
    },
  };
}

export const INCIDENTS = [
  // 1 (best at index 1)
  makeCase(
    'case-01', 1,
    'เคส 1: เปิดเครื่องไม่ติด — การ์ดจอ OOM ตั้งแต่วินาทีแรก',
    'ทีมเทรนโมเดล 7B เสร็จ (ขนาด 28 GB แบบ FP32) พอลองโหลดขึ้นการ์ดจอ 24 GB ยังไม่มีคนใช้สักคน เซิร์ฟเวอร์ก็ดับทันทีพร้อม error: CUDA Out Of Memory!',
    { vram: '28 / 24 GB (ล้น!)', latency: '— ms', status: '💥 CRASH' },
    [
      {
        cardId: 'dyn-batch', verdict: 'wrong',
        afterMetrics: { vram: '32 / 24 GB', latency: '— ms', status: '💥 ดับหนักกว่าเดิม' },
        feedback: 'ผิดทาง! Dynamic Batching ยิ่งต้องเก็บคำขอหลายอันใน VRAM ทำให้แรมล้นหนักกว่าเดิม!',
        enFeedback: 'Wrong! Batching holds more requests in VRAM, worsening the memory crash.',
      },
      {
        cardId: 'quant-int8', verdict: 'best',
        afterMetrics: { vram: '7 / 24 GB', latency: '42 ms', status: '🟢 ออนไลน์เร็วมาก' },
        feedback: 'ถูกต้องเป๊ะ! INT8 หดโมเดล FP32 (28 GB) ลง 4 เท่าเหลือแค่ ~7 GB เปิดติดทันทีและเหลือแรมรับลูกค้าอีกเพียบ!',
        enFeedback: 'Spot on! INT8 shrinks the 28 GB FP32 model 4× down to ~7 GB with plenty of VRAM headroom.',
      },
      {
        cardId: 'kv-cache', verdict: 'wrong',
        afterMetrics: { vram: '28 / 24 GB', latency: '— ms', status: '💥 ยังเปิดไม่ติด' },
        feedback: 'ผิดทาง! Cache ช่วยคำถามซ้ำ แต่ตอนนี้โมเดลใหญ่เกิน 24 GB จนยังบูตไม่ขึ้นด้วยซ้ำ!',
        enFeedback: 'Wrong! Caching cannot help a model that fails to fit into GPU VRAM on boot.',
      },
      {
        cardId: 'quant-fp16', verdict: 'ok',
        afterMetrics: { vram: '14 / 24 GB', latency: '68 ms', status: '🟡 เปิดติดแต่แน่น' },
        feedback: 'ช่วยได้! FP16 ลดลงครึ่งนึงเหลือ 14 GB พอเปิดติด แต่ INT8 จะเหลือพื้นที่รับทราฟฟิกเยอะกว่ามาก',
        enFeedback: 'Works! FP16 cuts memory in half to 14 GB, though INT8 leaves far more headroom.',
      },
    ],
    'Case 1: Startup OOM Crash on 24 GB GPU',
    'A freshly trained 7B FP32 model (28 GB) crashes immediately when loading onto a 24 GB GPU with 0 users online.',
    '场景 1：24 GB 显卡启动即 OOM 崩溃',
    '刚训完的 7B FP32 模型（28 GB）在零并发时加载进 24 GB 显卡就报 OOM 崩溃！'
  ),

  // 2 (best at index 2)
  makeCase(
    'case-02', 2,
    'เคส 2: แชทบอทพักเที่ยงอืดมาก ทั้งที่คนถามเรื่องเดิมซ้ำ 65%',
    'เวลา 12:00 น. p99 Latency พุ่ง 420 ms แต่เช็ก Log พบว่า 65% เป็นคำถามเดิมซ้ำๆ ("โปรวันนี้มีอะไรบ้าง") ส่วน VRAM ยังเหลือเฟือแค่ 11/24 GB',
    { vram: '11 / 24 GB', latency: '420 ms (ช้า!)', status: '🟡 หน่วงหนัก' },
    [
      {
        cardId: 'dyn-batch', verdict: 'wrong',
        afterMetrics: { vram: '14 / 24 GB', latency: '510 ms', status: '🔴 ช้าลงไปอีก!' },
        feedback: 'พลาด! Latency กำลังสูงอยู่แล้ว การรอรวม Batch 16 คนยิ่งทำให้ผู้ใช้รอนานขึ้นไปอีก!',
        enFeedback: 'Backfired! Batching adds queue wait time, pushing p99 latency even higher.',
      },
      {
        cardId: 'canary-gate', verdict: 'wrong',
        afterMetrics: { vram: '11 / 24 GB', latency: '420 ms', status: '🟡 ยังช้าเหมือนเดิม' },
        feedback: 'ผิดงาน! Canary เอาไว้แบ่งทราฟฟิกทดสอบโมเดลใหม่ ไม่ได้ช่วยเร่งความเร็วคำถามซ้ำ',
        enFeedback: 'Wrong tool! Canary trials new models; it doesn\'t speed up repeated queries.',
      },
      {
        cardId: 'kv-cache', verdict: 'best',
        afterMetrics: { vram: '12 / 24 GB', latency: '45 ms', status: '🟢 ลื่นปรี๊ด!' },
        feedback: 'เป๊ะเลย! เปิด KV / Response Cache ช่วยตอบคำถามซ้ำ 65% ได้ทันทีโดยไม่ต้องเสียเวลา GPU คิดใหม่!',
        enFeedback: 'Exact match! Response / KV Cache answers the 65% repeated queries instantly.',
      },
      {
        cardId: 'quant-fp16', verdict: 'wrong',
        afterMetrics: { vram: '9 / 24 GB', latency: '380 ms', status: '🟡 ยังเกินเพดาน' },
        feedback: 'ไม่ตรงจุด! VRAM ยังเหลือเฟือ (11/24 GB) ปัญหาคือคำนวณคำถามซ้ำไปมาต่างหาก',
        enFeedback: 'Off target! VRAM is fine; redundant compute on repeat questions is the bottleneck.',
      },
    ],
    'Case 2: Noon Chatbot Lag — 65% Repeated FAQs',
    'p99 Latency spikes to 420 ms at noon while VRAM is only 11/24 GB. Logs show 65% of users ask identical FAQ questions.',
    '场景 2：午间客服卡顿 — 65% 都是重复提问',
    '中午 p99 延迟飙升至 420 ms，显存仅占 11/24 GB，日志显示 65% 请求完全重复。'
  ),

  // 3 (best at index 0)
  makeCase(
    'case-03', 4,
    'เคส 3: โมเดลใหม่ v2 แม่น 98% ในแล็บ — จะปล่อยให้คน 1 ล้านคนยังไง?',
    'ทีมเพิ่งทำโมเดลแนะนำสินค้า v2 เสร็จ (คะแนนเทสต์ในแล็บ 98%) แต่ยังไม่เคยเจอพฤติกรรมลูกค้าจริง 1 ล้านคนบนเว็บ ถ้าปล่อย 100% ทันทีอาจเจอ Data Drift!',
    { vram: '12 / 24 GB', latency: '60 ms', status: '🟡 รอปล่อย v2' },
    [
      {
        cardId: 'canary-gate', verdict: 'best',
        afterMetrics: { vram: '12 / 24 GB', latency: '62 ms', status: '🟢 ปล่อย 10% ปลอดภัย!' },
        feedback: 'ถูกต้อง! Canary 10% ให้ลูกค้ากลุ่มเล็กทดลองใช้ก่อน ช่วยจับ Data Drift หรือบั๊กได้โดยที่คนอีก 90% ปลอดภัย!',
        enFeedback: 'Nailed it! Canary 10% tests live data safely while protecting 90% of users.',
      },
      {
        cardId: 'dyn-batch', verdict: 'wrong',
        afterMetrics: { vram: '13 / 24 GB', latency: '95 ms', status: '💥 Drift 100%!' },
        feedback: 'อันตราย! Batching ไม่ได้แบ่งเปอร์เซ็นต์ทดสอบ — ผู้ใช้ 100% จะเจอความเสี่ยงพร้อมกันหมด!',
        enFeedback: 'Risky! Batching packs throughput, not safe traffic splitting.',
      },
      {
        cardId: 'kv-cache', verdict: 'wrong',
        afterMetrics: { vram: '12 / 24 GB', latency: '45 ms', status: '💥 Drift 100%!' },
        feedback: 'ผิดจุด! Cache ไม่ได้ช่วยตรวจ Data Drift บนโมเดลใหม่เลย',
        enFeedback: 'Wrong tool! Caching doesn\'t isolate a new model against Data Drift.',
      },
      {
        cardId: 'circuit-brk', verdict: 'wrong',
        afterMetrics: { vram: '12 / 24 GB', latency: '60 ms', status: '🟡 ไม่ใช่ตัวทดสอบ' },
        feedback: 'ยังไม่ตรง! Circuit Breaker เอาไว้ตัดไฟตอนระบบล่ม ไม่ใช่ตัวแบ่ง 10% ทดสอบโมเดล',
        enFeedback: 'Not quite! Circuit Breakers shed overload rather than running gradual rollouts.',
      },
    ],
    'Case 3: Shipping Brand-New v2 (98% Offline) to 1M Users',
    'v2 recommender scored 98% offline, never tested on 1M live users. Shipping 100% at once risks unseen Data Drift.',
    '场景 3：实验室 98% 高分的新模型准备上线百万用户',
    'v2 离线评测 98% 分，但未经真实百万流量检验，全量上线可能遭遇 Data Drift。'
  ),

  // 4 (best at index 3)
  makeCase(
    'case-04', 2,
    'เคส 4: งานจัดหมวดหมู่รูปสินค้าตอนตี 2 — 50,000 รูปไม่ซ้ำกันเลย!',
    'ตอนตี 2 ไม่มีคนรอดูหน้าจอ (รอ 200 ms ได้สบาย) แต่ต้องแยกรูปสินค้าใหม่ 50,000 รูปที่ไม่ซ้ำกันเลย ตอนนี้ยิงทีละ 1 รูป การ์ดจอว่าง 80% งานเสร็จช้ามาก!',
    { vram: '10 / 24 GB', latency: '40 ms (1 รูป)', status: '🐢 เสร็จใน 5 ชม.' },
    [
      {
        cardId: 'kv-cache', verdict: 'wrong',
        afterMetrics: { vram: '10 / 24 GB', latency: '40 ms', status: '🐢 Cache Hit = 0%' },
        feedback: 'ใช้ไม่ได้ผล! รูป 50,000 ใบ "ไม่ซ้ำกันเลย" Cache ไม่มีทางเจอรูปเดิมแม้แต่ใบเดียว!',
        enFeedback: 'Ineffective! Every image is unique, so the cache never hits.',
      },
      {
        cardId: 'rollback', verdict: 'wrong',
        afterMetrics: { vram: '10 / 24 GB', latency: '40 ms', status: '🐢 ยังช้าเท่าเดิม' },
        feedback: 'ผิดทาง! โมเดลไม่ได้พัง ปัญหาคือการยิงทีละ 1 รูปไม่คุ้มกำลัง GPU',
        enFeedback: 'Wrong tool! Nothing crashed—you need batched GPU throughput.',
      },
      {
        cardId: 'canary-gate', verdict: 'wrong',
        afterMetrics: { vram: '10 / 24 GB', latency: '40 ms', status: '🐢 ยังช้าเท่าเดิม' },
        feedback: 'ผิดงาน! นี่คืองานเบื้องหลังตอนตี 2 ไม่ใช่การปล่อยโมเดลใหม่ให้ผู้ใช้',
        enFeedback: 'Wrong tool! Canary doesn\'t speed up offline batch processing.',
      },
      {
        cardId: 'dyn-batch', verdict: 'best',
        afterMetrics: { vram: '14 / 24 GB', latency: '110 ms', status: '🟢 ไวขึ้น 6×!' },
        feedback: 'ถูกเผง! งานรูปไม่ซ้ำและรอได้นิดหน่อยคือเวลาทองของ Dynamic Batching — รวมส่งทีละ 16–32 รูปให้ GPU ทำงานเต็มกำลัง!',
        enFeedback: 'Spot on! Unique offline jobs where slight latency is fine are ideal for Dynamic Batching.',
      },
    ],
    'Case 4: 2 AM Batch Job — 50,000 Unique Images',
    'At 2 AM nobody waits live, but sending 50,000 unique images 1-by-1 leaves the GPU 80% idle.',
    '场景 4：凌晨 2 点处理 5 万张不重复商品图',
    '凌晨无实时等待要求，但逐张喂给 GPU 导致显卡闲置 80%。'
  ),

  // 5 (best at index 1)
  makeCase(
    'case-05', 6,
    'เคส 5: ปล่อยอัปเดตไป 3 นาที Error 500 พุ่ง 35% — SLA กำลังจะพัง!',
    '3 นาทีหลังเปิดใช้โมเดลเวอร์ชันใหม่ ระบบพ่น Error 500 ใส่ลูกค้า 35%! ยังไม่รู้ว่าบั๊กอยู่ตรงไหน แต่ลูกค้าโวยหนักมาก ต้องกู้ระบบคืนภายในไม่กี่วินาที!',
    { vram: '16 / 24 GB', latency: '180 ms', status: '🔴 Error 35%!' },
    [
      {
        cardId: 'quant-int8', verdict: 'wrong',
        afterMetrics: { vram: '8 / 24 GB', latency: '170 ms', status: '🔴 ยัง Error 35%!' },
        feedback: 'ไม่หาย! ย่อโมเดลเป็น INT8 ไม่ได้แก้บั๊กในเวอร์ชันใหม่ เสียเวลาวิกฤตเปล่าๆ!',
        enFeedback: 'Wrong! Quantizing a buggy release keeps the bug alive.',
      },
      {
        cardId: 'rollback', verdict: 'best',
        afterMetrics: { vram: '12 / 24 GB', latency: '60 ms', status: '🟢 กลับ v1 ปกติใน 1 วิ!' },
        feedback: 'ถูกต้อง! กฎเหล็กของ Production คือ "กู้ระบบให้รอดก่อน ค่อยหาบั๊กทีหลัง" — Blue-Green Rollback สลับกลับทันทีใน 1 วินาที!',
        enFeedback: 'Textbook! Restore first, debug later. Blue-Green Rollback switches back in 1 second.',
      },
      {
        cardId: 'warm-scale', verdict: 'wrong',
        afterMetrics: { vram: '16 / 24 GB', latency: '175 ms', status: '🔴 ขยายเครื่องที่พัง!' },
        feedback: 'พังหนัก! เพิ่มเครื่องให้โมเดลที่มีบั๊ก ก็แค่พ่น Error ใส่ลูกค้าเร็วขึ้น!',
        enFeedback: 'Backfired! Scaling a broken version just serves errors faster.',
      },
      {
        cardId: 'dyn-batch', verdict: 'wrong',
        afterMetrics: { vram: '17 / 24 GB', latency: '220 ms', status: '🔴 ช้า + Error!' },
        feedback: 'ผิดทาง! Batching ไม่ได้แก้ Error 500 ต้องรีบ Rollback ก่อน!',
        enFeedback: 'Wrong tool! Roll back to v1 immediately.',
      },
    ],
    'Case 5: 3 Minutes After Deploy — 35% HTTP 500 Errors!',
    '3 minutes after shipping v2, 35% of requests fail with HTTP 500 while root cause is unknown. Restore service in seconds!',
    '场景 5：上线 3 分钟报错 35% — SLA 急剧失血！',
    '新版上线 3 分钟报错率飙到 35%，原因未明，必须几秒内恢复服务！'
  ),

  // 6 (best at index 2)
  makeCase(
    'case-06', 3,
    'เคส 6: อีก 10 นาทีจะเที่ยงคืนโปร 11.11 — คนกำลังจะพุ่ง 10 เท่า!',
    'เวลา 23:50 น. คนกำลังจะแห่เข้าเว็บพุ่ง 10× ใน 5 วินาทีตอนเที่ยงคืน ถ้าปล่อยให้ระบบเพิ่งมาเปิดเครื่องใหม่ตอน 00:00 น. จะติด Cold Start โหลดโมเดลไม่ทันจนล่ม!',
    { vram: '15 / 24 GB', latency: '75 ms (ก่อนพายุ)', status: '⚠️ อีก 10 นาที 11.11' },
    [
      {
        cardId: 'canary-gate', verdict: 'wrong',
        afterMetrics: { vram: '15 / 24 GB', latency: '450 ms', status: '💥 Cold Start ล่ม!' },
        feedback: 'ผิดงาน! Canary แบ่งเปอร์เซ็นต์ทราฟฟิก ไม่ได้เพิ่มจำนวนเครื่อง GPU มารับคน 10 เท่า',
        enFeedback: 'Wrong! Canary splits traffic percentages; it adds zero GPU capacity.',
      },
      {
        cardId: 'circuit-brk', verdict: 'ok',
        afterMetrics: { vram: '15 / 24 GB', latency: '90 ms', status: '🟡 รอดแต่เสียยอดขาย' },
        feedback: 'กันล่มได้ แต่ Circuit Breaker จะตัดลูกค้าบางส่วนทิ้ง ทำให้เสียยอดขาย 11.11 สู้เตรียมเครื่องรอไม่ได้!',
        enFeedback: 'Prevents crash, but drops paying customers unlike Warm Autoscale.',
      },
      {
        cardId: 'warm-scale', verdict: 'best',
        afterMetrics: { vram: '13 / 24 GB', latency: '65 ms', status: '🟢 รับคลื่น 10× ไร้สะดุด!' },
        feedback: 'สุดยอด! Warm Autoscale เปิดเครื่องสำรองและโหลดโมเดลลง VRAM อุ่นรอไว้ล่วงหน้า รับคลื่น 10× ตอนเที่ยงคืนได้ทันที!',
        enFeedback: 'Brilliant! Pre-warming standby GPU pods eliminates Cold Start lag completely.',
      },
      {
        cardId: 'quant-fp16', verdict: 'wrong',
        afterMetrics: { vram: '13 / 24 GB', latency: '390 ms', status: '🔴 เครื่องเดียวไม่พอ' },
        feedback: 'ไม่พอ! เครื่องเดียวไม่มีทางรับคนพุ่ง 10 เท่าได้ ต้องขยายเครื่องแบบ Warm Pool!',
        enFeedback: 'Not enough! One pod cannot absorb a 10× traffic spike.',
      },
    ],
    'Case 6: 10 Minutes Before Midnight 11.11 (10× Spike)',
    'Traffic will jump 10× in 5 seconds at midnight. Booting fresh GPUs at 00:00 will hit slow Cold Starts.',
    '场景 6：双十一零点前 10 分钟 — 10× 洪峰即将来袭',
    '零点流量将在 5 秒内暴涨 10 倍，临时开机冷启动必定超时崩溃。'
  ),

  // 7 (best at index 0 - FP16 precision nuance!)
  makeCase(
    'case-07', 1,
    'เคส 7: โมเดลอ่านฟิล์ม X-Ray ทางการแพทย์ (26 GB FP32) — ห้ามความแม่นตก!',
    'โรงพยาบาลใช้โมเดล AI ตรวจจุดมะเร็งบนฟิล์ม X-Ray (ตอนนี้ FP32 กิน 26 GB ใส่การ์ด 24 GB ไม่ได้) หมอสั่งเด็ดขาดว่า "ห้ามปัดเศษแรงจนความแม่นตกแม้แต่ 1%!" จะเลือกอะไร?',
    { vram: '26 / 24 GB (ล้น!)', latency: '— ms', status: '💥 ใส่การ์ดไม่ได้' },
    [
      {
        cardId: 'quant-fp16', verdict: 'best',
        afterMetrics: { vram: '13 / 24 GB', latency: '58 ms', status: '🟢 พอดีโต๊ะ & แม่นเท่าเดิม!' },
        feedback: 'เฉียบมาก! งานแพทย์ที่ซีเรียสเรื่องความแม่นยำ FP16 ลดขนาดลงครึ่งนึงเหลือ 13 GB (ใส่การ์ด 24 GB สบาย) โดยคงทศนิยม 3–4 หลักทำให้ความแม่นแทบไม่เปลี่ยนเลย!',
        enFeedback: 'Sharp choice! Medical models requiring near-zero accuracy loss use FP16 (halves 26 GB → 13 GB safely).',
      },
      {
        cardId: 'quant-int8', verdict: 'ok',
        afterMetrics: { vram: '6.5 / 24 GB', latency: '38 ms', status: '🟡 เร็วแต่อาจเสียแม่น ~1%' },
        feedback: 'ใส่การ์ดได้สบายมาก แต่การปัดเป็นจำนวนเต็ม INT8 อาจทำให้ความแม่นยำตรวจจุดเล็กๆ ลดลง ~0.5–1% ซึ่งงานแพทย์มักเลี่ยงไปใช้ FP16 แทน',
        enFeedback: 'Fits easily, though INT8 integer rounding risks ~0.5–1% sensitivity loss in medical imaging.',
      },
      {
        cardId: 'kv-cache', verdict: 'wrong',
        afterMetrics: { vram: '26 / 24 GB', latency: '— ms', status: '💥 ยังล้น 24 GB' },
        feedback: 'ผิดทาง! Cache ไม่ได้ลดขนาดไฟล์โมเดล 26 GB ลงเลย',
        enFeedback: 'Wrong! Caching does not shrink the 26 GB model weights.',
      },
      {
        cardId: 'warm-scale', verdict: 'wrong',
        afterMetrics: { vram: '26 / 24 GB', latency: '— ms', status: '💥 ใส่ไม่ได้สักเครื่อง' },
        feedback: 'ผิดทาง! ต่อให้เพิ่มกี่เครื่อง ถ้าโมเดล 26 GB ใหญ่กว่าการ์ดจอใบละ 24 GB ก็โหลดไม่เข้าอยู่ดี!',
        enFeedback: 'Wrong! Adding more 24 GB GPUs still won\'t fit a 26 GB model on a single GPU.',
      },
    ],
    'Case 7: Medical X-Ray Model (26 GB FP32) — Strict Accuracy',
    'Hospital cancer-screening model (26 GB FP32) won\'t fit a 24 GB GPU, and doctors forbid any noticeable accuracy drop.',
    '场景 7：医疗 X 光片模型（26 GB FP32）— 严禁精度下降',
    '医院肺结节检测模型 26 GB 放不进 24 GB 显卡，且医生要求几乎不能有精度损失。'
  ),

  // 8 (best at index 3)
  makeCase(
    'case-08', 5,
    'เคส 8: โดนบอทยิงสแปมถล่ม 50,000 RPS กะทันหัน เซิร์ฟเวอร์กำลังจะตายยกแผง!',
    'อยู่ดีๆ มีกลุ่มบอทปริศนายิงคำขอขยะเข้ามา 50,000 ครั้ง/วินาที คิวงานล้นทะลักจน CPU/GPU แฮงก์ และฐานข้อมูลหลักกำลังจะล่มตามเป็นโดมิโน!',
    { vram: '23 / 24 GB', latency: '2,400 ms!', status: '🔴 กำลังล่มยกแผง!' },
    [
      {
        cardId: 'quant-fp16', verdict: 'wrong',
        afterMetrics: { vram: '20 / 24 GB', latency: '2,100 ms', status: '🔴 ยังโดนสแปมล่ม' },
        feedback: 'ไม่พอ! โหลดบอท 50,000 RPS เกินกำลังฮาร์ดแวร์ไปไกลมาก ต้องตัดโหลดขยะออกก่อน',
        enFeedback: 'Not enough! 50,000 RPS spam overwhelms compute unless excess load is shed.',
      },
      {
        cardId: 'dyn-batch', verdict: 'wrong',
        afterMetrics: { vram: '29 / 24 GB', latency: '3,500 ms', status: '💥 OOM ล่มทั้งระบบ!' },
        feedback: 'หายนะ! เอายิงสแปม 50,000 RPS มารวม Batch ยิ่งทำให้คิวค้างจน OOM ตายทันที!',
        enFeedback: 'Disaster! Batching a 50k RPS flood overflows memory instantly.',
      },
      {
        cardId: 'canary-gate', verdict: 'wrong',
        afterMetrics: { vram: '23 / 24 GB', latency: '2,400 ms', status: '🔴 ล่มทั้งคู่' },
        feedback: 'ผิดงาน! Canary ไม่ได้มีไว้ป้องกัน DDoS หรือทราฟฟิกขยะล้นระบบ',
        enFeedback: 'Wrong tool! Canary does not protect against sudden overload floods.',
      },
      {
        cardId: 'circuit-brk', verdict: 'best',
        afterMetrics: { vram: '15 / 24 GB', latency: '85 ms', status: '🟢 ตัดโหลดล้น รอดยกแผง!' },
        feedback: 'ถูกต้อง! Circuit Breaker ทำหน้าที่เหมือนคัตเอาท์ไฟบ้าน — พอโหลดทะลักเกินพิกัดก็ตัดคำขอส่วนเกินทิ้งชั่วคราว รักษาเซิร์ฟเวอร์หลักไม่ให้ล่มเป็นโดมิโน!',
        enFeedback: 'Spot on! Circuit Breaker sheds excess flood traffic before cascading failure takes down the cluster.',
      },
    ],
    'Case 8: Sudden 50,000 RPS Bot Flood Threatens Cascade',
    'A sudden 50k RPS spam flood is queuing up and threatening to crash your GPU cluster and database in a domino effect.',
    '场景 8：突发 50,000 RPS 恶意刷量冲击集群',
    '突遭海量垃圾请求洪峰，队列爆满并即将拖垮数据库引发雪崩！'
  ),

  // 9 (best at index 1)
  makeCase(
    'case-09', 2,
    'เคส 9: แชท AI คุยยาวๆ แล้วค่อยๆ ช้าลงทุกเทิร์น เพราะคำนวณประวัติเดิมซ้ำ!',
    'ลูกค้าพิมพ์คุยกับ AI ต่อเนื่อง 20 ข้อความ แต่ทุกครั้งที่ลูกค้าพิมพ์ประโยคใหม่ ระบบดันเอาข้อความเก่าตั้งแต่คำที่ 1 มาคำนวณใหม่หมด ทำให้ยิ่งคุยยาวยิ่งช้าจนค้าง!',
    { vram: '14 / 24 GB', latency: '680 ms', status: '🐢 ยิ่งคุยยาวยิ่งอืด' },
    [
      {
        cardId: 'rollback', verdict: 'wrong',
        afterMetrics: { vram: '14 / 24 GB', latency: '680 ms', status: '🐢 ยังช้าเหมือนเดิม' },
        feedback: 'ผิดทาง! โมเดลไม่ได้บั๊ก แต่มันทำงานซ้ำซ้อนโดยไม่จำบริบทการคุยเก่าไว้ต่างหาก',
        enFeedback: 'Wrong! Nothing crashed; the model is simply recomputing past tokens.',
      },
      {
        cardId: 'kv-cache', verdict: 'best',
        afterMetrics: { vram: '15 / 24 GB', latency: '75 ms', status: '🟢 ตอบไวทุกเทิร์น!' },
        feedback: 'เป๊ะมาก! นี่คือที่มาของชื่อ "KV Cache" ใน LLM จริงๆ — มันเก็บค่า Key-Value ของข้อความเก่าไว้ในหน่วยความจำ ทำให้รอบถัดไปคิดแค่คำใหม่คำเดียว!',
        enFeedback: 'Exact match! That\'s literally what LLM KV Cache does—saving past token Key-Values so only new tokens compute!',
      },
      {
        cardId: 'canary-gate', verdict: 'wrong',
        afterMetrics: { vram: '14 / 24 GB', latency: '680 ms', status: '🐢 ยังช้าเหมือนเดิม' },
        feedback: 'ผิดงาน! Canary ไม่ได้ช่วยจำประวัติแชทเก่าเลย',
        enFeedback: 'Wrong tool! Canary does not cache conversation context.',
      },
      {
        cardId: 'circuit-brk', verdict: 'wrong',
        afterMetrics: { vram: '14 / 24 GB', latency: '680 ms', status: '🔴 ตัดแชทลูกค้าทิ้ง!' },
        feedback: 'ไม่ตรงจุด! ลูกค้าไม่ได้ยิงสแปม แค่คุยยาวตามปกติ ต้องใช้ KV Cache!',
        enFeedback: 'Off target! Users are chatting normally; enable KV Cache.',
      },
    ],
    'Case 9: Long-Context Chat Slows Down Every Turn',
    'In 20-turn chats, the LLM recomputes the entire conversation history from token #1 on every reply, hitting 680 ms.',
    '场景 9：多轮长对话越来越慢，重复计算历史上下文',
    '用户聊到第 20 轮时，每次都把历史全文重算一遍，延迟飙到 680 ms！'
  ),

  // 10 (best at index 2)
  makeCase(
    'case-10', 1,
    'เคส 10: ต้องยัดโมเดล 12 GB (FP16) ลงเครื่อง Edge GPU เล็กๆ ที่มี VRAM แค่ 8 GB!',
    'บริษัทต้องการติดตั้ง AI ไว้ในเครื่องคอมพ์หน้าร้านสาขาซึ่งมีแค่การ์ดจอเล็ก VRAM 8 GB แต่โมเดลตอนนี้เป็น FP16 ขนาด 12 GB — ทำไงให้ใส่ลง 8 GB ได้?',
    { vram: '12 / 8 GB (เกิน!)', latency: '— ms', status: '💥 ใส่เครื่องหน้าร้านไม่ได้' },
    [
      {
        cardId: 'quant-fp16', verdict: 'wrong',
        afterMetrics: { vram: '12 / 8 GB', latency: '— ms', status: '💥 ยัง 12 GB เท่าเดิม' },
        feedback: 'ไม่ลดเลย! ตอนนี้ไฟล์เป็น FP16 อยู่แล้ว กด FP16 ซ้ำขนาดก็ยัง 12 GB ใส่ 8 GB ไม่ได้ ต้องบีบลงอีกขั้น!',
        enFeedback: 'No change! The model is already FP16 (12 GB); you must quantize smaller!',
      },
      {
        cardId: 'dyn-batch', verdict: 'wrong',
        afterMetrics: { vram: '15 / 8 GB', latency: '— ms', status: '💥 แรมล้นหนักกว่าเดิม' },
        feedback: 'ผิดทาง! Batching ยิ่งกิน VRAM เพิ่มเข้าไปอีก!',
        enFeedback: 'Wrong! Batching increases VRAM usage.',
      },
      {
        cardId: 'quant-int8', verdict: 'best',
        afterMetrics: { vram: '6 / 8 GB', latency: '45 ms', status: '🟢 รันหน้าร้านได้ฉลุย!' },
        feedback: 'ถูกต้อง! การลดจาก FP16 (16-bit) ลงมาเป็น INT8 (8-bit) จะหั่นขนาดลงอีกครึ่งนึงจาก 12 GB เหลือ 6 GB พอดีการ์ด 8 GB เป๊ะ!',
        enFeedback: 'Spot on! Quantizing from FP16 to INT8 halves memory from 12 GB down to 6 GB, fitting the 8 GB Edge GPU!',
      },
      {
        cardId: 'warm-scale', verdict: 'wrong',
        afterMetrics: { vram: '12 / 8 GB', latency: '— ms', status: '💥 โหลดไม่เข้า' },
        feedback: 'ผิดทาง! เครื่องหน้าร้านมีแค่ 1 ใบ 8 GB ต้องย่อโมเดลให้เล็กลงกว่า 8 GB เท่านั้น!',
        enFeedback: 'Wrong! Edge devices have fixed 8 GB VRAM—you must shrink the model.',
      },
    ],
    'Case 10: Fitting a 12 GB FP16 Model onto an 8 GB Edge GPU',
    'Retail store edge PCs only have 8 GB VRAM, but your current FP16 model needs 12 GB.',
    '场景 10：把 12 GB FP16 模型塞进 8 GB 门店边缘显卡',
    '门店边缘主机只有 8 GB 显存，但当前 FP16 模型占 12 GB 装不下。'
  ),

  // 11 (best at index 0)
  makeCase(
    'case-11', 4,
    'เคส 11: โมเดลแปลภาษาเจอ "ศัพท์แสลงวัยรุ่นใหม่" — อยากเทสของจริงแบบไม่เสี่ยง',
    'เพิ่งเทรนโมเดลแปลภาษาเวอร์ชันใหม่เสร็จ แต่กลัวเจอศัพท์แสลงใหม่ๆ บนโซเชียลที่ไม่เคยเห็นในชุดเทรน อยากลองดูอาการกับผู้ใช้จริงก่อนปล่อยเต็ม!',
    { vram: '10 / 24 GB', latency: '55 ms', status: '🟡 รอทดสอบศัพท์จริง' },
    [
      {
        cardId: 'canary-gate', verdict: 'best',
        afterMetrics: { vram: '10 / 24 GB', latency: '58 ms', status: '🟢 เทส 10% จับ Drift ได้!' },
        feedback: 'ถูกต้อง! ศัพท์ใหม่ๆ ที่เปลี่ยนไปตามยุคสมัยก็คือ "Data Drift" รูปแบบหนึ่ง — Canary 10% ช่วยให้ลองรับมือศัพท์จริงแบบจำกัดความเสี่ยงได้ปลอดภัย!',
        enFeedback: 'Right! New slang is classic Data Drift; Canary 10% safely validates live outputs first.',
      },
      {
        cardId: 'kv-cache', verdict: 'wrong',
        afterMetrics: { vram: '10 / 24 GB', latency: '45 ms', status: '💥 แปลเพี้ยน 100%' },
        feedback: 'ผิดทาง! Cache ไม่ได้ช่วยทดสอบว่าโมเดลใหม่เข้าใจศัพท์แสลงหรือเปล่า',
        enFeedback: 'Wrong! Cache does not verify translation quality on unseen slang.',
      },
      {
        cardId: 'quant-int8', verdict: 'wrong',
        afterMetrics: { vram: '5 / 24 GB', latency: '35 ms', status: '💥 แปลเพี้ยน 100%' },
        feedback: 'ไม่ตรงจุด! VRAM ยังเหลือเฟือ และ INT8 ไม่ได้ช่วยแก้เรื่องศัพท์ใหม่ในโลกจริง',
        enFeedback: 'Off target! Memory is fine; you need safe rollout testing.',
      },
      {
        cardId: 'dyn-batch', verdict: 'wrong',
        afterMetrics: { vram: '12 / 24 GB', latency: '85 ms', status: '💥 แปลเพี้ยน 100%' },
        feedback: 'ผิดงาน! Batching ไม่ได้ช่วยป้องกันความเสี่ยงเวลาปล่อยโมเดลใหม่',
        enFeedback: 'Wrong tool! Batching won\'t guard against Data Drift.',
      },
    ],
    'Case 11: New Translator Facing Unseen Teen Slang',
    'Your new translation model may stumble on emerging live social-media slang (Data Drift). Test safely in production!',
    '场景 11：新翻译模型面临线上网络热词漂移',
    '新翻译模型上线恐遇未知网络新词（Data Drift），需安全验证线上效果。'
  ),

  // 12 (best at index 3)
  makeCase(
    'case-12', 3,
    'เคส 12: ทุกวันจันทร์–ศุกร์ 08:30 น. พนักงานล็อกอินพร้อมกัน — เว็บล่ม 503 ทุกเช้า!',
    'ทุกเช้า 08:30 น. คนเข้าใช้พร้อมกันทันที ระบบเปิด GPU ใหม่ไม่ทันต้องรอโหลดโมเดล 40 วินาที (Cold Start) ทำให้พนักงานเจอ Error 503 ทุกวัน!',
    { vram: '14 / 24 GB', latency: '40,000 ms (Cold!)', status: '🔴 Error 503 ทุก 08:30' },
    [
      {
        cardId: 'rollback', verdict: 'wrong',
        afterMetrics: { vram: '14 / 24 GB', latency: '40,000 ms', status: '🔴 ยัง Cold Start อยู่ดี' },
        feedback: 'ไม่หาย! โมเดลเดิมก็ยังติด Cold Start เหมือนเดิมเพราะไม่ได้เปิดเครื่องอุ่นรอไว้ก่อน 08:30 น.',
        enFeedback: 'Wrong! The old version also hits Cold Start if pods aren\'t pre-warmed.',
      },
      {
        cardId: 'quant-fp16', verdict: 'wrong',
        afterMetrics: { vram: '12 / 24 GB', latency: '28,000 ms', status: '🔴 ยัง Timeout อยู่ดี' },
        feedback: 'ยังไม่พอ! แม้โหลดไวขึ้นนิดหน่อย แต่เปิดเครื่องสดตอน 08:30 น. ก็ยังรอนานเกินไปจน 503!',
        enFeedback: 'Not enough! Cold booting at 08:30 still causes 503 timeouts.',
      },
      {
        cardId: 'canary-gate', verdict: 'wrong',
        afterMetrics: { vram: '14 / 24 GB', latency: '40,000 ms', status: '🔴 ยัง Error 503' },
        feedback: 'ผิดงาน! Canary ไม่ได้ช่วยแก้ปัญหาเครื่องเย็นเปิดไม่ทันตอนเช้า',
        enFeedback: 'Wrong tool! Canary does not eliminate Cold Start boot delays.',
      },
      {
        cardId: 'warm-scale', verdict: 'best',
        afterMetrics: { vram: '14 / 24 GB', latency: '60 ms', status: '🟢 ลื่นตั้งแต่ 08:30 น.!' },
        feedback: 'ถูกต้อง! ตั้ง Warm Autoscale ให้อุ่นเครื่องสำรองไว้ตั้งแต่ 08:20 น. พนักงานล็อกอินปุ๊บพร้อมตอบทันที ไม่มี Cold Start!',
        enFeedback: 'Spot on! Pre-warming standby pods at 08:20 eliminates the 08:30 Cold Start 503 errors.',
      },
    ],
    'Case 12: Daily 08:30 AM Login Wave Hits 503 Cold Starts',
    'Every weekday at 08:30 AM, fresh GPUs take 40s to boot and load weights (Cold Start), causing 503 errors.',
    '场景 12：工作日早 8:30 登录高峰天天冷启动 503',
    '每天 08:30 并发涌入，新 GPU 现加载模型要等 40 秒导致大量 503 超时。'
  ),

  // 13 (best at index 1)
  makeCase(
    'case-13', 2,
    'เคส 13: สิ้นเดือนต้องอ่านใบเสร็จ PDF 100,000 ใบที่ไม่ซ้ำกันเลยให้เสร็จใน 1 ชม.',
    'ฝ่ายบัญชีส่งใบเสร็จ 100,000 ใบที่ไม่ซ้ำกันให้ AI อ่านตอนสิ้นเดือน (ไม่มีคนรอดูเรียลไทม์) ตอนนี้ส่งอ่านทีละ 1 ใบ การ์ดจอทำงานแค่ 15%!',
    { vram: '9 / 24 GB', latency: '35 ms (1 ใบ)', status: '🐢 ใช้เวลา 8 ชม.' },
    [
      {
        cardId: 'kv-cache', verdict: 'wrong',
        afterMetrics: { vram: '9 / 24 GB', latency: '35 ms', status: '🐢 Cache Hit = 0%' },
        feedback: 'ไม่ช่วยเลย! ใบเสร็จ 100,000 ใบตัวเลขไม่ซ้ำกัน Cache ไม่เคยเจอบิลซ้ำเลย!',
        enFeedback: 'Useless here! 100,000 unique receipts mean 0% cache hits.',
      },
      {
        cardId: 'dyn-batch', verdict: 'best',
        afterMetrics: { vram: '14 / 24 GB', latency: '95 ms', status: '🟢 เสร็จใน 45 นาที!' },
        feedback: 'เป๊ะเลย! Dynamic Batching รวมใบเสร็จส่งเข้า GPU ทีละกลุ่ม 16–32 ใบ ทำให้การ์ดจอทำงานเต็ม 100% จบงานทันใน 45 นาที!',
        enFeedback: 'Exact match! Dynamic Batching saturates GPU compute and finishes the 100k job in 45 minutes!',
      },
      {
        cardId: 'circuit-brk', verdict: 'wrong',
        afterMetrics: { vram: '9 / 24 GB', latency: '35 ms', status: '🔴 ทิ้งใบเสร็จบัญชี!' },
        feedback: 'พังเลย! ไปตัดใบเสร็จทิ้งงานบัญชีก็หายสิครับ!',
        enFeedback: 'Wrong! Dropping accounting receipts loses critical records.',
      },
      {
        cardId: 'rollback', verdict: 'wrong',
        afterMetrics: { vram: '9 / 24 GB', latency: '35 ms', status: '🐢 ยังช้าเท่าเดิม' },
        feedback: 'ผิดทาง! โมเดลอ่านถูกแล้ว แค่ส่งงานให้มันทีละใบช้าเกินไป',
        enFeedback: 'Wrong tool! The model works fine; it just needs batching.',
      },
    ],
    'Case 13: Month-End OCR of 100,000 Unique PDF Receipts',
    'Accounting needs 100k unique PDF receipts processed overnight, but 1-by-1 inference only uses 15% GPU.',
    '场景 13：月底批量识别 10 万张不重复 PDF 发票',
    '10 万张互不重复的发票逐张推理只用了 15% 显卡算力，跑不完！'
  ),

  // 14 (best at index 2)
  makeCase(
    'case-14', 6,
    'เคส 14: เพิ่งอัปเดตระบบค้นหาสินค้า v3 — ลูกค้าพิมพ์ "รองเท้า" ดันขึ้น "หม้อหุงข้าว"!',
    'หลัง Deploy โมเดลค้นหา v3 ไป 5 นาที ยอดคลิกซื้อร่วงฮวบเพราะผลค้นหาเพี้ยนหนักมาก ทีมยังไม่รู้ว่าพลาดตรงไหน ต้องแก้หน้าเว็บให้กลับมาขายได้เดี๋ยวนี้!',
    { vram: '14 / 24 GB', latency: '65 ms', status: '🔴 ยอดขายดิ่ง!' },
    [
      {
        cardId: 'warm-scale', verdict: 'wrong',
        afterMetrics: { vram: '14 / 24 GB', latency: '60 ms', status: '🔴 แนะนำมั่วเร็วขึ้น!' },
        feedback: 'แย่กว่าเดิม! เพิ่มเครื่องก็แค่ทำให้เว็บแสดง "หม้อหุงข้าว" เร็วขึ้น!',
        enFeedback: 'Worse! Scaling up just serves broken search results faster.',
      },
      {
        cardId: 'dyn-batch', verdict: 'wrong',
        afterMetrics: { vram: '15 / 24 GB', latency: '95 ms', status: '🔴 ยังขึ้นหม้อหุงข้าว!' },
        feedback: 'ผิดทาง! Batching ไม่ได้แก้ผลลัพธ์ที่ผิดพลาดของโมเดล v3 เลย',
        enFeedback: 'Wrong! Batching doesn\'t fix v3\'s broken predictions.',
      },
      {
        cardId: 'rollback', verdict: 'best',
        afterMetrics: { vram: '14 / 24 GB', latency: '62 ms', status: '🟢 กลับ v2 ขายได้ทันที!' },
        feedback: 'ถูกต้อง! เมื่อโมเดลใหม่ให้คำตอบพังหน้างาน ให้ใช้ Blue-Green Rollback สับกลับไปใช้ v2 ทันทีเพื่อรักษายอดขาย แล้วค่อยเอา v3 ไปซ่อมในห้องแล็บ!',
        enFeedback: 'Spot on! Roll back to stable v2 immediately to save sales, then debug v3 offline.',
      },
      {
        cardId: 'quant-int8', verdict: 'wrong',
        afterMetrics: { vram: '7 / 24 GB', latency: '50 ms', status: '🔴 ยังขึ้นหม้อหุงข้าว!' },
        feedback: 'ผิดทาง! ย่อโมเดลที่คำตอบเพี้ยนให้เล็กลง มันก็ยังตอบเพี้ยนเหมือนเดิม!',
        enFeedback: 'Wrong! Shrinking a broken model keeps it broken.',
      },
    ],
    'Case 14: Search v3 Live Returns "Rice Cooker" for "Shoes"',
    '5 minutes after deploying Search v3, predictions are wildly wrong and sales are crashing. Fix the storefront immediately!',
    '场景 14：新版搜索上线后搜“鞋子”出来“电饭煲”',
    '搜索 v3 上线 5 分钟结果完全错乱、成交暴跌，必须立刻恢复下单！'
  ),

  // 15 (best at index 0)
  makeCase(
    'case-15', 5,
    'เคส 15: ฐานข้อมูลลูกค้าภายนอกค้างไป 10 วิ — คิวคำขอ AI ค้างจนแรมเต็มทั้งคลัสเตอร์!',
    'API ภายนอกที่โมเดลต้องเรียกใช้เกิดค้างตอบช้า 10 วินาที ทำให้คำขอใหม่ที่มาเรื่อยๆ ค้างรอในคิวจนเซิร์ฟเวอร์ AI กำลังจะล่มตามไปทั้งหมด!',
    { vram: '23 / 24 GB', latency: '10,000 ms!', status: '🔴 คิวค้างใกล้ล่ม!' },
    [
      {
        cardId: 'circuit-brk', verdict: 'best',
        afterMetrics: { vram: '12 / 24 GB', latency: '80 ms', status: '🟢 ตัดวงจรชั่วคราว รอด!' },
        feedback: 'เป๊ะ! นี่คือหน้าที่ตรงตัวของ Circuit Breaker — พอเห็นปลายทางค้างนานผิดปกติ มันจะตัดวงจรหยุดส่งคิวไปรอค้าง ไม่ให้เซิร์ฟเวอร์หลักตายตาม!',
        enFeedback: 'Textbook! Circuit Breaker stops piling requests onto a stalled dependency, preventing a full crash.',
      },
      {
        cardId: 'quant-int8', verdict: 'wrong',
        afterMetrics: { vram: '18 / 24 GB', latency: '10,000 ms', status: '🔴 ยังค้างที่ DB 10 วิ!' },
        feedback: 'ไม่หาย! ต่อให้โมเดลคิดไวขึ้น 2× แต่ไปรอฐานข้อมูลภายนอกค้าง 10 วิ คิวก็เต็มอยู่ดี!',
        enFeedback: 'Won\'t fix! Faster GPU math still stalls 10s waiting on the dead DB.',
      },
      {
        cardId: 'kv-cache', verdict: 'wrong',
        afterMetrics: { vram: '23 / 24 GB', latency: '9,800 ms', status: '🔴 คิวยังค้าง!' },
        feedback: 'ไม่ตรงจุด! ข้อมูลลูกค้าแต่ละคนไม่เหมือนกัน และคิวที่ค้างรออยู่ต้องถูกตัดเบรกเกอร์ก่อน!',
        enFeedback: 'Off target! Per-user DB calls vary; trip the Circuit Breaker first.',
      },
      {
        cardId: 'canary-gate', verdict: 'wrong',
        afterMetrics: { vram: '23 / 24 GB', latency: '10,000 ms', status: '🔴 ค้างทั้งระบบ!' },
        feedback: 'ผิดงาน! ปัญหาคือระบบภายนอกล่ม ไม่ใช่การปล่อยโมเดลใหม่',
        enFeedback: 'Wrong tool! The issue is a stalled downstream dependency.',
      },
    ],
    'Case 15: External DB Stalls 10s — Queues Overflowing',
    'An external database your model calls stalls for 10s, backing up thousands of pending requests and threatening a total crash.',
    '场景 15：外部数据库卡死 10 秒，AI 队列积压即将崩溃',
    '模型依赖的外部数据库响应卡死 10 秒，大量挂起请求即将拖垮整个服务！'
  ),

  // 16 (best at index 3)
  makeCase(
    'case-16', 1,
    'เคส 16: โมเดลตรวจจับบัตรเครดิตโกง (22 GB FP32) — ต้องเหลือ VRAM รับทราฟฟิกแต่ห้ามพลาด!',
    'ธนาคารรันโมเดลจับทุจริต (FP32 ใช้ VRAM ไป 22/24 GB เกือบเต็มโต๊ะแล้ว!) ต้องการลดแรมลงครึ่งนึงเพื่อให้รับคำขอรูดบัตรได้ลื่นๆ โดยความแม่นยำแทบไม่ลดเลย',
    { vram: '22 / 24 GB (ตึง!)', latency: '95 ms', status: '🟡 เกือบ OOM' },
    [
      {
        cardId: 'dyn-batch', verdict: 'wrong',
        afterMetrics: { vram: '26 / 24 GB', latency: '130 ms', status: '💥 OOM Crash!' },
        feedback: 'ล้นโต๊ะเลย! ตอนนี้ VRAM 22/24 GB อยู่แล้ว ใส่ Batching เพิ่มเข้าไปเกิน 24 GB ทันที!',
        enFeedback: 'OOM Crash! VRAM is already 22/24 GB; Batching pushes it past 24 GB.',
      },
      {
        cardId: 'canary-gate', verdict: 'wrong',
        afterMetrics: { vram: '22 / 24 GB', latency: '95 ms', status: '🟡 ยังแน่น 22 GB' },
        feedback: 'ผิดงาน! Canary ไม่ได้ช่วยลดขนาด VRAM จาก 22 GB ลงเลย',
        enFeedback: 'Wrong tool! Canary does not reduce VRAM usage.',
      },
      {
        cardId: 'quant-int8', verdict: 'ok',
        afterMetrics: { vram: '5.5 / 24 GB', latency: '45 ms', status: '🟡 เร็วแต่อาจพลาดเคสเฉียดฉิว' },
        feedback: 'ประหยัดแรมสุดๆ แต่ระบบจับโกงธนาคารที่ซีเรียสเรื่องตัวเลขละเอียด มักเลือก FP16 ที่ลดแรมครึ่งนึงแบบแทบไม่เสียความแม่นก่อน!',
        enFeedback: 'Very compact, though banks sensitive to tiny thresholds typically prefer FP16.',
      },
      {
        cardId: 'quant-fp16', verdict: 'best',
        afterMetrics: { vram: '11 / 24 GB', latency: '62 ms', status: '🟢 เหลือครึ่งนึง & แม่นเป๊ะ!' },
        feedback: 'ถูกจุดที่สุด! FP16 ลด VRAM จาก 22 GB เหลือ 11 GB ทันทีโดยเก็บความแม่นยำทศนิยมไว้ครบสำหรับงานการเงิน!',
        enFeedback: 'Best choice! FP16 halves VRAM from 22 GB to 11 GB while preserving financial precision.',
      },
    ],
    'Case 16: Bank Fraud Model (22/24 GB FP32) — Halve Memory Safely',
    'A bank fraud model eats 22/24 GB VRAM in FP32. Halve memory cleanly with virtually zero precision loss.',
    '场景 16：银行反欺诈模型占 22/24 GB — 需安全减半显存',
    '反欺诈 FP32 模型已占 22/24 GB，需在几乎不损精度的前提下减半显存。'
  ),

  // 17 (best at index 1)
  makeCase(
    'case-17', 2,
    'เคส 17: 08:00 น. คน 200,000 คนกดปุ่ม "สรุปข่าวเช้าวันนี้" พร้อมกัน!',
    'ทุกเช้า 08:00 น. ผู้ใช้แอปข่าว 200,000 คนกดปุ่ม "AI สรุปข่าวประจำวัน" (ซึ่งเป็นข่าวชุดเดียวกันเป๊ะ!) ตอนนี้ GPU คำนวณซ้ำ 200,000 รอบจนเว็บล่ม!',
    { vram: '19 / 24 GB', latency: '1,800 ms', status: '🔴 GPU คิดซ้ำสองแสนรอบ!' },
    [
      {
        cardId: 'warm-scale', verdict: 'wrong',
        afterMetrics: { vram: '19 / 24 GB', latency: '400 ms', status: '💸 เปลืองเงินเช่า GPU ฟรี!' },
        feedback: 'สิ้นเปลืองมาก! เสียเงินเช่า GPU เพิ่มเป็นสิบเครื่องเพื่อมานั่งสรุปข่าวหน้าเดิมซ้ำ 200,000 รอบ ทั้งที่คิดรอบเดียวแล้วจำคำตอบไว้ได้!',
        enFeedback: 'Wasteful! Paying for dozens of GPUs to summarize the exact same news 200,000 times!',
      },
      {
        cardId: 'kv-cache', verdict: 'best',
        afterMetrics: { vram: '12 / 24 GB', latency: '18 ms', status: '🟢 คำนวณครั้งเดียว ตอบ 2 แสนคน!' },
        feedback: 'ฉลาดสุดๆ! ใช้ Response Cache คำนวณสรุปข่าวแค่ 1 ครั้งแรก แล้วแจกคำตอบเดิมให้คนอีก 199,999 คนใน 18 ms ประหยัดค่า GPU มหาศาล!',
        enFeedback: 'Smartest move! Compute the summary once, then serve 199,999 users from Cache in 18 ms!',
      },
      {
        cardId: 'canary-gate', verdict: 'wrong',
        afterMetrics: { vram: '19 / 24 GB', latency: '1,800 ms', status: '🔴 ยังคำนวณซ้ำ!' },
        feedback: 'ผิดงาน! Canary ไม่ได้ช่วยเก็บคำตอบซ้ำเลย',
        enFeedback: 'Wrong tool! Canary does not cache repeated results.',
      },
      {
        cardId: 'rollback', verdict: 'wrong',
        afterMetrics: { vram: '19 / 24 GB', latency: '1,800 ms', status: '🔴 ยังคำนวณซ้ำ!' },
        feedback: 'ผิดทาง! โมเดลสรุปข่าวได้ปกติ แค่ทำงานซ้ำซ้อนโดยไม่มี Cache',
        enFeedback: 'Wrong tool! Enable Response Cache instead.',
      },
    ],
    'Case 17: 200,000 Users Click "Summarize Today\'s News" at 08:00',
    'At 08:00 AM, 200k users tap the exact same "Daily News Summary" button, forcing the GPU to recompute the same summary 200k times!',
    '场景 17：早 8 点 20 万人同时点“今日新闻总结”',
    '20 万用户点击完全相同的每日新闻总结，GPU 被迫重复计算 20 万次！'
  ),

  // 18 (best at index 2)
  makeCase(
    'case-18', 4,
    'เคส 18: ปล่อยโมเดลเสียงพากย์ AI ตัวใหม่ — อยากเช็กคุณภาพบนมือถือจริงก่อนเปิด 100%',
    'ทีมทำโมเดลอ่านออกเสียง (TTS) เวอร์ชันใหม่เสร็จแล้ว อยากฟังฟีดแบ็กจากผู้ใช้จริงบนมือถือรุ่นต่างๆ ก่อนเปิด 100% เผื่อเสียงแตกหรือบั๊กเฉพาะบางรุ่น',
    { vram: '11 / 24 GB', latency: '70 ms', status: '🟡 รอปล่อย TTS ใหม่' },
    [
      {
        cardId: 'dyn-batch', verdict: 'wrong',
        afterMetrics: { vram: '13 / 24 GB', latency: '115 ms', status: '💥 ถ้าเสียงแตกโดน 100%' },
        feedback: 'ผิดงาน! Batching ไม่ได้ช่วยแยกผู้ใช้กลุ่มเล็กมาทดสอบเสียงใหม่',
        enFeedback: 'Wrong tool! Batching exposes 100% of users at once.',
      },
      {
        cardId: 'circuit-brk', verdict: 'wrong',
        afterMetrics: { vram: '11 / 24 GB', latency: '70 ms', status: '🟡 ไม่ใช่ตัวทดสอบ' },
        feedback: 'ผิดงาน! Circuit Breaker ใช้ตอนโหลดล้น ไม่ใช่ตอนทดลองปล่อยโมเดลใหม่',
        enFeedback: 'Wrong tool! Circuit Breaker is for overload protection.',
      },
      {
        cardId: 'canary-gate', verdict: 'best',
        afterMetrics: { vram: '11 / 24 GB', latency: '72 ms', status: '🟢 ปล่อย 10% เช็กเสียงจริง!' },
        feedback: 'ถูกต้อง! เปิด Canary 10% ให้ผู้ใช้กลุ่มเล็กทดลองฟังก่อน ถ้าเสียงดีไม่มีบั๊กค่อยขยายเป็น 50% → 100%!',
        enFeedback: 'Spot on! Canary 10% validates real-device audio safely before full promotion.',
      },
      {
        cardId: 'quant-fp16', verdict: 'wrong',
        afterMetrics: { vram: '9 / 24 GB', latency: '65 ms', status: '💥 ถ้าบั๊กโดน 100%' },
        feedback: 'ไม่ตรงจุด! VRAM ปกติอยู่แล้ว ปัญหาคืออยากเทสเวอร์ชันใหม่แบบปลอดภัยก่อนเปิดทั้งหมด',
        enFeedback: 'Off target! VRAM is fine; you need gradual Canary rollout.',
      },
    ],
    'Case 18: Validating New TTS Voice Model on Live Devices',
    'Before rolling out a new TTS voice model to 100% of users, safely test real-device audio quality on a small slice.',
    '场景 18：新语音合成模型需在真机上安全试听验证',
    '新 TTS 语音模型上线前，需先在小范围真实设备上验证音质再全量。'
  ),

  // 19 (best at index 0)
  makeCase(
    'case-19', 2,
    'เคส 19: ต้องแปลงเอกสาร 1,000,000 ย่อหน้าไม่ซ้ำกันเป็น Vector ลงฐานข้อมูลให้ไวสุด',
    'งานสร้างฐานข้อมูลค้นหา (RAG) ต้องแปลงข้อความที่ไม่ซ้ำกัน 1 ล้านย่อหน้าเป็นตัวเลข Vector ถ้าส่งทีละ 1 ย่อหน้าจะใช้เวลา 2 วันเต็มๆ จะเร่งยังไง?',
    { vram: '8 / 24 GB', latency: '20 ms (ทีละ 1)', status: '🐢 ใช้เวลา 48 ชม.' },
    [
      {
        cardId: 'dyn-batch', verdict: 'best',
        afterMetrics: { vram: '15 / 24 GB', latency: '85 ms', status: '🟢 จบใน 3 ชม.!' },
        feedback: 'ถูกต้อง! การสร้าง Embedding 1 ล้านย่อหน้าที่ไม่ซ้ำกันคือหัวใจของ Dynamic Batching — GPU คำนวณทีละ 32–64 ย่อหน้าพร้อมกัน ทำให้เร็วขึ้นกว่าเดิมเป็นสิบเท่า!',
        enFeedback: 'Exact match! Batching 32–64 unique chunks at once cuts a 48-hour embedding job down to ~3 hours!',
      },
      {
        cardId: 'kv-cache', verdict: 'wrong',
        afterMetrics: { vram: '8 / 24 GB', latency: '20 ms', status: '🐢 Cache Hit = 0%' },
        feedback: 'ใช้ไม่ได้! ย่อหน้าทั้ง 1 ล้านอันไม่ซ้ำกันเลย Cache ไม่มีผลครับ',
        enFeedback: 'Ineffective! 1M unique paragraphs have 0% cache hits.',
      },
      {
        cardId: 'rollback', verdict: 'wrong',
        afterMetrics: { vram: '8 / 24 GB', latency: '20 ms', status: '🐢 ยังช้า 48 ชม.' },
        feedback: 'ผิดทาง! ไม่มี Error เลย แค่ต้องส่งคำขอเป็นกลุ่มใหญ่ให้ GPU คุ้มค่าแรง',
        enFeedback: 'Wrong tool! Nothing broke; batch the workload.',
      },
      {
        cardId: 'canary-gate', verdict: 'wrong',
        afterMetrics: { vram: '8 / 24 GB', latency: '20 ms', status: '🐢 ยังช้า 48 ชม.' },
        feedback: 'ผิดงาน! งานออฟไลน์เตรียม Vector DB ไม่ต้องใช้ Canary 10%',
        enFeedback: 'Wrong tool! Offline indexing needs throughput batching.',
      },
    ],
    'Case 19: Indexing 1,000,000 Unique RAG Embeddings Fast',
    'Generating embeddings for 1M unique paragraphs 1-by-1 takes 48 hours while VRAM sits at 8/24 GB.',
    '场景 19：加速生成 100 万条不重复 RAG 向量',
    '100 万条不重复文本逐条算 Embedding 要跑 48 小时，显存却只占 8 GB。'
  ),

  // 20 (best at index 3)
  makeCase(
    'case-20', 3,
    'เคส 20: ดาราดังกำลังจะไลฟ์เปิดฟีเจอร์ AI ในอีก 10 วินาที — คนดูรอ 10 เท่า!',
    'อีกไม่กี่วินาทีดาราดังจะประกาศลิงก์ให้แฟนคลับกดลองเล่นฟีเจอร์ AI พร้อมกันพุ่ง 10× — ทำยังไงให้เครื่องสำรองโหลดโมเดลพร้อมรับทันทีโดยไม่ค้าง Cold Start?',
    { vram: '14 / 24 GB', latency: '65 ms (ก่อนไลฟ์)', status: '⚠️ แฟนคลับรอเพียบ!' },
    [
      {
        cardId: 'quant-fp16', verdict: 'wrong',
        afterMetrics: { vram: '12 / 24 GB', latency: '420 ms', status: '🔴 กำลังเครื่องไม่พอ!' },
        feedback: 'ไม่พอ! เครื่องเดียวรับแฟนคลับพร้อมกัน 10× ไม่ไหวแน่นอน',
        enFeedback: 'Not enough! One GPU cannot serve a 10× livestream crowd.',
      },
      {
        cardId: 'rollback', verdict: 'wrong',
        afterMetrics: { vram: '14 / 24 GB', latency: '65 ms', status: '🟡 ยังไม่ได้ขยายเครื่อง!' },
        feedback: 'ผิดงาน! ฟีเจอร์ยังไม่ได้พัง แต่ต้องขยายกำลัง GPU ล่วงหน้าให้ทันคลื่นคน!',
        enFeedback: 'Wrong tool! Nothing crashed yet; scale warm capacity now.',
      },
      {
        cardId: 'kv-cache', verdict: 'wrong',
        afterMetrics: { vram: '14 / 24 GB', latency: '380 ms', status: '🔴 คนใหม่สร้างรูปไม่ซ้ำ!' },
        feedback: 'ไม่พอ! แฟนคลับอัปรูป/พิมพ์ข้อความส่วนตัวไม่ซ้ำกัน ต้องเตรียม GPU สำรองรับโหลดจริง!',
        enFeedback: 'Not enough! Fans submit unique prompts/photos; you need warm GPU capacity.',
      },
      {
        cardId: 'warm-scale', verdict: 'best',
        afterMetrics: { vram: '12 / 24 GB', latency: '58 ms', status: '🟢 รับคลื่นไลฟ์สดลื่นปรี๊ด!' },
        feedback: 'จบสวย! Warm Autoscale เตรียม Pod ที่โหลดโมเดลลง VRAM รอไว้ล่วงหน้า รับคลื่นแฟนคลับพุ่ง 10× ได้ลื่นปรี๊ดแบบไม่มีสะดุด!',
        enFeedback: 'Perfect finish! Warm Autoscale pre-loads weights in VRAM so the 10× livestream rush runs silky smooth!',
      },
    ],
    'Case 20: Celebrity Livestream Feature Launch (10× Surge)',
    'A celebrity is dropping your AI link live in 10 seconds to millions of fans submitting unique prompts. Avoid Cold Start!',
    '场景 20：顶流直播 10 秒后放链接 — 10× 并发冲击',
    '顶流主播 10 秒后公布 AI 功能链接，粉丝将提交海量个性化请求，绝不能冷启动卡死！'
  ),
];
