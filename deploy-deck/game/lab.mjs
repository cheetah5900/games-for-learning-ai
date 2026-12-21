export const LAB_GPUS = {
  t4: { id: 't4', name: 'NVIDIA T4', vram: 16, cost: 0.53, speed: 1.0, badge: 'ประหยัด · 16 GB' },
  l4: { id: 'l4', name: 'NVIDIA L4', vram: 24, cost: 0.80, speed: 1.8, badge: 'ยอดนิยม · 24 GB' },
  a100: { id: 'a100', name: 'NVIDIA A100', vram: 80, cost: 3.40, speed: 4.2, badge: 'ตัวแรง · 80 GB' },
};

export const LAB_MODELS = {
  qwen3b: { id: 'qwen3b', label: 'Qwen 2.5 (3B)', repo: 'Qwen/Qwen2.5-3B-Instruct', paramsB: 3, desc: 'เล็ก เบา ตอบไว เหมาะงานแชททั่วไป' },
  qwen7b: { id: 'qwen7b', label: 'Qwen 2.5 (7B)', repo: 'Qwen/Qwen2.5-7B-Instruct', paramsB: 7, desc: 'สมดุล เก่งไทย+อังกฤษ ใช้จริงแพร่หลาย' },
  llama70b: { id: 'llama70b', label: 'Llama 3.1 (70B)', repo: 'meta-llama/Llama-3.1-70B-Instruct', paramsB: 70, desc: 'รุ่นยักษ์ คิดวิเคราะห์ลึก กินแรมมหาศาล' },
};

export const LAB_PRECISIONS = {
  fp32: { id: 'fp32', label: 'FP32 (4 Byte)', bytes: 4, speed: 1.0, acc: '100%', vllmDtype: 'float32', quantFlag: '' },
  fp16: { id: 'fp16', label: 'FP16 (2 Byte)', bytes: 2, speed: 1.7, acc: '99.8%', vllmDtype: 'float16', quantFlag: '' },
  int8: { id: 'int8', label: 'INT8 (1 Byte)', bytes: 1, speed: 2.6, acc: '99.1%', vllmDtype: 'float16', quantFlag: '--quantization bitsandbytes' },
  int4: { id: 'int4', label: 'INT4 (0.5 Byte)', bytes: 0.5, speed: 3.4, acc: '97.8%', vllmDtype: 'float16', quantFlag: '--quantization awq' },
};

export function computeLabMetrics(cfg) {
  const gpu = LAB_GPUS[cfg.gpuId] || LAB_GPUS.l4;
  const model = LAB_MODELS[cfg.modelId] || LAB_MODELS.qwen7b;
  const prec = LAB_PRECISIONS[cfg.precisionId] || LAB_PRECISIONS.fp32;
  const maxLen = Number(cfg.maxLen) || 4096;
  const batchSize = Number(cfg.batchSize) || 16;
  const users = Number(cfg.users) || 30;
  const replicas = Number(cfg.replicas) || 1;
  const cacheOn = Boolean(cfg.cacheOn);
  const rawCanary = cfg.canaryPct === undefined ? 10 : Number(cfg.canaryPct);
  const canaryPct = Math.max(0, Math.min(100, Number.isFinite(rawCanary) ? rawCanary : 10));
  const v1Pct = 100 - canaryPct;
  const v2Buggy = Boolean(cfg.v2Buggy || cfg.simulatedCrash);

  const v2Users = Math.round((users * canaryPct) / 100);
  const v1Users = Math.max(0, users - v2Users);

  const weightsGb = +(model.paramsB * prec.bytes).toFixed(1);
  const kvCacheGb = +((maxLen / 2048) * (batchSize * 0.14) * (model.paramsB / 7)).toFixed(1);
  const overheadGb = +(Math.max(1.2, weightsGb * 0.12)).toFixed(1);
  const totalVramGb = +(weightsGb + kvCacheGb + overheadGb).toFixed(1);
  const oom = totalVramGb > gpu.vram;

  const tokensPerSec = oom
    ? 0
    : Math.max(4, Math.round(28 * gpu.speed * prec.speed * (7 / model.paramsB) * (1 + Math.log2(batchSize) * 0.18)));

  const effectiveUsers = cacheOn ? Math.max(1, Math.round(users * 0.45)) : users;
  const gpuUsers = effectiveUsers;
  const cacheHitUsers = cacheOn ? Math.max(0, users - gpuUsers) : 0;
  const cacheHitPct = users > 0 ? Math.round((cacheHitUsers / users) * 100) : 0;
  const gpuPct = 100 - cacheHitPct;
  const singleGpuCapacity = Math.max(4, batchSize * gpu.speed * prec.speed * (7 / model.paramsB) * 2.4);
  const capacity = replicas * singleGpuCapacity;
  const loadRatio = effectiveUsers / capacity;
  const usersPerReplica = Math.ceil(gpuUsers / replicas);
  const perReplicaLoadPct = Math.min(140, Math.round((usersPerReplica / singleGpuCapacity) * 100));

  const baseP99 = Math.round(
    (45 + batchSize * 3.5 + (maxLen / 2048) * 18) *
      (loadRatio > 1 ? 1 + (loadRatio - 1) * 4.5 : 1 + loadRatio * 0.45) *
      (cacheOn ? 0.55 : 1)
  );
  const p99Ms = oom
    ? 0
    : Math.max(
        20,
        v2Buggy
          ? baseP99 + Math.round(canaryPct * 1.4)
          : baseP99 - Math.round(baseP99 * 0.12 * (canaryPct / 100))
      );

  const loadErrorRate = oom
    ? 100
    : loadRatio > 1.25
    ? Math.min(95, Math.round((loadRatio - 1.15) * 45))
    : 0;
  const canaryErrorPct = v2Buggy ? Math.round((canaryPct * 50) / 100) : 0;
  const errorRate = Math.min(100, Math.max(loadErrorRate, canaryErrorPct));

  const totalReplicas = canaryPct > 0 && canaryPct < 100 ? replicas + 1 : replicas;
  const hourlyCost = +(gpu.cost * totalReplicas).toFixed(2);
  const monthlyCost = Math.round(hourlyCost * 24 * 30);

  return {
    gpu,
    model,
    prec,
    weightsGb,
    kvCacheGb,
    overheadGb,
    totalVramGb,
    oom,
    tokensPerSec,
    p99Ms,
    errorRate,
    hourlyCost,
    monthlyCost,
    loadRatio: +loadRatio.toFixed(2),
    canaryPct,
    v1Pct,
    v1Users,
    v2Users,
    totalReplicas,
    v2Buggy,
    canaryErrorPct,
    cacheHitUsers,
    gpuUsers,
    cacheHitPct,
    gpuPct,
    usersPerReplica,
    perReplicaLoadPct,
  };
}

export function generateCommands(cfg, m) {
  const quantPart = m.prec.quantFlag ? ` ${m.prec.quantFlag}` : '';
  const repLines = Array.from({ length: cfg.replicas }, (_, idx) =>
    `  server 10.0.1.1${idx + 1}:8000;  # GPU #${idx + 1} (รับ ~${m.usersPerReplica} คน · ภาระ ${m.perReplicaLoadPct}%)`
  );
  return {
    1: [
      `# 1. เช่า Cloud VM (Ubuntu 22.04 LTS Linux) ที่มี ${m.gpu.name} (${m.gpu.vram} GB)`,
      `$ lsb_release -d`,
      `Description:    Ubuntu 22.04.4 LTS`,
      `$ nvidia-smi   # ตรวจว่า Linux มองเห็นการ์ดจอและลง Driver/CUDA แล้ว`,
      `| ${m.gpu.name}   | Memory: 0MiB / ${m.gpu.vram * 1024}MiB | CUDA 12.1 |`,
      `$ docker run --gpus all -p 8000:8000 nvidia/cuda:12.1.0-base`,
    ].join('\n'),
    2: [
      `# 2. ติดตั้งเครื่องมือและโหลดไฟล์โมเดลจาก Hugging Face ลงเครื่อง Linux`,
      `$ pip install -U "huggingface_hub[cli]" vllm`,
      `$ huggingface-cli download ${m.model.repo}`,
      `Fetching files... Weights (${m.prec.label}) = ${m.weightsGb} GB`,
      m.oom
        ? `❌ WARNING: ${m.totalVramGb} GB > ${m.gpu.vram} GB VRAM! ลองเปลี่ยนเป็น INT8/INT4 หรืออัปเกรด GPU`
        : `✅ FIT OK: ${m.totalVramGb} GB / ${m.gpu.vram} GB VRAM (เหลือพื้นที่รับลูกค้า ${(m.gpu.vram - m.totalVramGb).toFixed(1)} GB)`,
    ].join('\n'),
    3: [
      `# 3. เปิดตัวเสิร์ฟโมเดลด้วย vLLM ให้กลายเป็น API พอร์ต 8000`,
      `$ vllm serve ${m.model.repo} \\`,
      `    --dtype ${m.prec.vllmDtype}${quantPart} \\`,
      `    --max-model-len ${cfg.maxLen} \\`,
      `    --max-num-seqs ${cfg.batchSize} --port 8000`,
      ``,
      `# ทดสอบยิง API จากเครื่องอื่นด้วย curl:`,
      `$ curl -X POST http://13.212.44.10:8000/v1/chat/completions \\`,
      `    -H "Content-Type: application/json" \\`,
      `    -d '{"model":"${m.model.repo}","messages":[{"role":"user","content":"สวัสดี"}]}'`,
    ].join('\n'),
    4: [
      `# 4. ก๊อปปี้เซิร์ฟเวอร์ AI เป็น ${cfg.replicas} เครื่อง (Replicas) + Load Balancer แจกคิว`,
      `upstream vllm_replicas {`,
      ...repLines,
      `}`,
      `$ k6 run --vus ${cfg.users} --duration 60s loadtest.js`,
      m.oom
        ? `❌ FAIL: OOM Crash! แก้ขนาดบิตในขั้นที่ 2 ก่อน`
        : `✓ p(99)=${m.p99Ms}ms | errors=${m.errorRate}% | throughput=${m.tokensPerSec * cfg.replicas} tok/s`,
    ].join('\n'),
    5: [
      `# 5. เปิด Redis Response Cache ดักคำถามซ้ำใน RAM (~5ms) ก่อนถึง GPU`,
      `# Cache=${cfg.cacheOn ? `ON (⚡ HIT ${m.cacheHitUsers} คน [${m.cacheHitPct}%] | 🧠 MISS→GPU ${m.gpuUsers} คน [${m.gpuPct}%])` : `OFF (ทุกคำขอ ${cfg.users} คนวิ่งเข้า GPU 100%)`}`,
      `$ docker run -d --name ai-redis -p 6379:6379 redis:7-alpine`,
      `$ redis-cli INFO stats | grep keyspace`,
      cfg.cacheOn
        ? `keyspace_hits:${m.cacheHitUsers * 12}  keyspace_misses:${m.gpuUsers * 12}  # ลดงาน GPU ลง ${m.cacheHitPct}%!`
        : `keyspace_hits:0  (Cache ปิดอยู่ — GPU ต้องคิดซ้ำทุกคำถาม!)`,
    ].join('\n'),
    6: [
      `# 6. ตั้งค่า Nginx แบ่งลูกค้าให้ Server v1 (${m.v1Pct}%) และ v2 (${m.canaryPct}%)`,
      `upstream ai_backend {`,
      `  server 10.0.1.10:8000 weight=${m.v1Pct};   # v1 ตัวเก่าเสถียร (${m.v1Users} คน)`,
      `  server 10.0.1.20:8000 weight=${m.canaryPct};   # v2 โมเดลใหม่ (${m.v2Users} คน · ${m.v2Buggy ? 'BUGGY 50% ERR' : 'HEALTHY'})`,
      `}`,
      `$ sudo nginx -t && sudo nginx -s reload`,
    ].join('\n'),
    7: [
      `# 7. เช็กสุขภาพเซิร์ฟเวอร์ตลอดเวลา + คำสั่ง Rollback ฉุกเฉิน`,
      `$ curl -s http://10.0.1.20:8000/health`,
      m.v2Buggy && m.canaryPct > 0
        ? `HTTP 500 Internal Server Error  (Error Rate: ${m.errorRate}%! กระทบเฉพาะฝั่ง v2)`
        : m.oom
        ? `Connection refused (CUDA OOM Crash!)`
        : `HTTP 200 OK  {"status":"healthy","p99_ms":${m.p99Ms},"err_pct":${m.errorRate}}`,
      ``,
      `# ถ้า Error พุ่ง: แก้ weight v2=0 แล้วรีโหลด Nginx ใน 1 วิ:`,
      `$ sudo sed -i 's/weight=${m.canaryPct}/weight=0/' /etc/nginx/conf.d/ai.conf && sudo nginx -s reload`,
    ].join('\n'),
  };
}

export const LAB_COPY = {
  th: {
    tabBtn: '🧪 แล็บ Deploy จริง',
    backBtn: '← กลับไปโหมดการ์ด',
    goCasesBtn: '🚨 ไปลองทำ 20 เคสจริง',
    title: '🧪 แล็บทดลอง Deploy Model ของจริง (ทีละขั้นแบบจับมือทำ)',
    subtitle: 'ลองเลือกสเปก Linux/GPU, โหลดโมเดล, ปรับตัวแปร แล้วดูว่าค่า VRAM, ความเร็ว, Error และค่าเช่าเปลี่ยนยังไง!',
    steps: [
      { id: 1, label: '1. Linux & GPU' },
      { id: 2, label: '2. โมเดล & บิต' },
      { id: 3, label: '3. รัน vLLM' },
      { id: 4, label: '4. ขยาย Replica' },
      { id: 5, label: '5. ระบบ Cache' },
      { id: 6, label: '6. แบ่ง Canary' },
      { id: 7, label: '7. Rollback' },
    ],
    stepInfo: {
      1: {
        head: 'ขั้นที่ 1: เช่าเครื่อง Linux + การ์ดจอ NVIDIA GPU',
        why: 'AI รันบน Windows ทั่วไปช้าและกินไฟ — งานจริงจึงเช่า Cloud Server ที่ลง Linux (เช่น Ubuntu 22.04 LTS) พร้อมการ์ดจอ NVIDIA และลง Docker + CUDA เพื่อให้โค้ดรันบนการ์ดจอได้เหมือนกันทุกเครื่อง',
        checklist: [
          'OS มาตรฐาน: Ubuntu 22.04 LTS (Linux เบา เสถียร รองรับ CUDA ดีสุด)',
          'Driver & CUDA: เชื่อม Linux ให้สั่งงานชิป NVIDIA GPU ได้',
          'Docker (--gpus all): ห่อโปรแกรมไว้ในกล่อง จะได้ย้ายไปรันกี่เครื่องก็ไม่พัง',
        ],
      },
      2: {
        head: 'ขั้นที่ 2: โหลดโมเดลจาก Hugging Face & เลือกความละเอียด (FP/INT)',
        why: 'เว็บ Hugging Face เปรียบเหมือน "App Store ของโมเดล AI" — เราโหลดไฟล์ตัวเลขโมเดลลงเครื่อง Linux แล้วเลือกว่าจะรันแบบ 32/16/8/4 บิต เพื่อไม่ให้เกินแรมการ์ดจอ (VRAM)',
      },
      3: {
        head: 'ขั้นที่ 3: เปิด Server ด้วย vLLM แล้วลองยิง API (curl)',
        why: 'แค่มีไฟล์โมเดลยังตอบเว็บไม่ได้ ต้องรันโปรแกรมเสิร์ฟ (เช่น vLLM) เพื่อเปิดพอร์ต HTTP API ให้หน้าเว็บหรือแอปมือถือส่งข้อความมาถามได้ — ปรับความยาวจำแชท (max_len) และ Batch Size แล้วลองยิงทดสอบได้เลย!',
      },
      4: {
        head: 'ขั้นที่ 4: ขยายจำนวนเครื่อง GPU (Replica) + ยิง Load Test',
        why: 'Replica คือการ "ก๊อปปี้เซิร์ฟเวอร์ AI เพิ่มเป็นหลายๆ เครื่อง" แล้วให้ Load Balancer คอยแจกลูกค้าเฉลี่ยกันไป — เหมือนร้านค้าเปิดช่องแคชเชียร์เพิ่มจาก 1 เป็น 3 ช่อง คิวต่อช่องจะสั้นลง 3 เท่า Latency ลดฮวบ แต่ค่าเช่า Cloud ก็คูณตามจำนวนเครื่องที่เปิด!',
      },
      5: {
        head: 'ขั้นที่ 5: ระบบ Cache (จำคำถามซ้ำใน RAM ตอบใน 5 ms)',
        why: 'Cache เหมือน "สมุดจดคำตอบที่คนถามซ้ำบ่อยๆ" วางไว้หน้าเครื่อง GPU — ถ้าลูกค้าถามคำถามเดิมซ้ำ ระบบจะหยิบคำตอบจาก RAM (Redis) ส่งคืนใน ~5 ms ทันทีโดยไม่ต้องปลุก GPU มาคำนวณใหม่!',
      },
      6: {
        head: 'ขั้นที่ 6: แบ่งทราฟฟิกลูกค้าแบบ Canary (ค่อยๆ ปล่อยโมเดลใหม่)',
        why: 'เวลาอัปเดตโมเดลเวอร์ชันใหม่ (v2) เราจะไม่โยนลูกค้า 100% ไปทันที! แต่จะเปิด Server v1 (ตัวเก่า) คู่กับ v2 (ตัวใหม่) แล้วให้ Nginx แบ่งลูกค้าแค่ 10% ไปลองก่อน — ลองสลับโหมด "v2 แอบมีบั๊ก" แล้วกดเปลี่ยน 0% / 10% / 50% / 100% เพื่อดูผลต่อ Error Rate, ความเร็ว และค่าเช่า Server ได้เลย!',
      },
      7: {
        head: 'ขั้นที่ 7: เฝ้าระวังหน้างานจริง & กู้ระบบด้วย Rollback',
        why: 'ระบบจริงต้องมีสคริปต์คอยเช็ก /health และกราฟ Error ตลอดเวลา — ลองกดจำลองเหตุการณ์ Error พุ่ง แล้วกดสั่ง Rollback กลับ v1 เพื่อดูว่าระบบฟื้นใน 1 วิยังไง!',
      },
    },
    lblGpu: 'เลือกการ์ดจอ NVIDIA GPU บน Linux Server:',
    helpGpu: 'คือขนาดโต๊ะ VRAM ของการ์ดจอ — ยิ่ง GB เยอะ ยิ่งใส่โมเดลใหญ่ได้ แต่ค่าเช่าต่อชั่วโมงก็แพงขึ้น',
    lblModel: 'เลือกโมเดลจาก Hugging Face:',
    helpModel: 'ตัวเลข B = พันล้าน (เช่น 7B = โมเดลมีตัวเลข 7 พันล้านตัว) ยิ่งเยอะยิ่งฉลาดแต่ยิ่งกินแรม',
    lblPrec: 'เลือกความละเอียดตัวเลข (Quantization):',
    helpPrec: 'เลือกว่าจะเก็บตัวเลข 1 ตัวด้วยกี่ไบต์ (4→2→1→0.5 Byte) ยิ่งน้อยไฟล์ยิ่งเล็กและคิดเร็วขึ้น',
    lblMaxLen: 'ความยาวความจำแชท (--max-model-len):',
    helpMaxLen: 'คือความยาวสูงสุดของข้อความ (คำถาม + ประวัติแชท + คำตอบรวมกัน) หน่วยเป็น tokens (~1,000 tokens ≈ 1 หน้า A4) เปรียบเหมือน "ขนาดกระดานไวท์บอร์ด" — ยิ่งตั้งยาว ยิ่งส่งเอกสาร/คุยได้ยาวขึ้น แต่การ์ดจอต้องจองพื้นที่ VRAM (KV Cache) เผื่อไว้ใหญ่ขึ้น ทำให้รับคนพร้อมกันได้น้อยลงหรือเสี่ยง OOM!',
    lblBatch: 'ขนาด Batch พร้อมกัน (--max-num-seqs):',
    helpBatch: 'จำนวนคำขอที่ยอมให้ GPU รับไปคำนวณพร้อมกันในรอบเดียว — ยิ่งเยอะยิ่งรับคนได้มาก (Throughput สูง) แต่แต่ละคนอาจรอคิวเพิ่มขึ้นนิดหน่อย',
    lblUsers: 'จำนวนผู้ใช้กดพร้อมกัน (Concurrent Users):',
    helpUsers: 'จำลองว่ามีผู้ใช้กดส่งคำถามเข้ามาพร้อมกันกี่คนในวินาทีเดียวกัน',
    lblReplicas: 'จำนวนเครื่อง GPU ที่เปิดรอ (Replicas):',
    helpReplicas: 'Replica = ก๊อปปี้เครื่อง GPU เพิ่มเพื่อช่วยกันรับคนพร้อมกัน (Horizontal Scaling) · เช่น 150 คนแบ่ง 3 เครื่อง เหลือแค่เครื่องละ ~50 คน!',
    replicaVizHead: '⚖️ Load Balancer แจกคน {gpuUsers} คนเข้า GPU {replicas} เครื่อง (เฉลี่ย ~{perRep} คน/เครื่อง)',
    replicaIdleTag: '⏸ ปิดอยู่ ($0)',
    replicaOverloadTag: '🔥 โอเวอร์โหลด ({pct}%)',
    replicaBusyTag: '⚠️ เริ่มตึง ({pct}%)',
    replicaOkTag: '✅ สบายๆ ({pct}%)',
    lblCache: 'KV / Response Cache (จำคำถามซ้ำ):',
    helpCacheOnly: 'Cache: เหมือน "สมุดจดคำตอบที่คนถามซ้ำ" — ถ้ามีคำตอบจดไว้ใน RAM แล้ว (Cache HIT) เซิร์ฟเวอร์ส่งคืนทันทีใน ~5 ms โดยไม่ต้องปลุก GPU มาคิดซ้ำ!',
    cacheVizHead: '⚡ เส้นทางคำถามผ่าน Redis Cache (ผู้ใช้ {users} คน)',
    cacheHitTitle: '⚡ Cache HIT (ตอบจาก RAM ~5ms)',
    cacheMissTitle: '🧠 Cache MISS (ส่งให้ GPU คิด)',
    cacheTryLabel: 'ลองกดส่งคำถามซ้ำ 2 รอบ เพื่อดู Cache MISS → HIT ของจริง:',
    cachePrompts: [
      { id: 'promo', text: '💬 "โปรโมชั่นวันนี้มีอะไร?"' },
      { id: 'report', text: '💬 "ช่วยสรุปรายงาน Q4 หน่อย"' },
    ],
    cacheMemTitle: '📋 สมุดจด Redis Cache:',
    cacheMemEmpty: '(ยังว่าง — ลองเปิด Cache แล้วกดส่งคำถามด้านบน)',
    lblCanaryPct: 'ปรับสัดส่วน Nginx ส่งลูกค้าไป Server v2 (Canary %):',
    helpCanaryPct: 'ยิ่งแบ่ง % เยอะ ลูกค้ายิ่งย้ายไป Server v2 มากขึ้น · ระหว่างเปิด v1 คู่กับ v2 (10%–50%) จะต้องเช่าเครื่อง v2 เพิ่มอีก 1 ตัวชั่วคราว',
    lblV2Health: 'จำลองสภาพโมเดลใหม่ v2 (เพื่อดูผลกระทบเมื่อเปลี่ยน Canary %):',
    helpV2Health: 'ลองกด "v2 แอบมีบั๊ก" แล้วสลับระหว่าง Canary 10% กับ 100% — จะเห็นชัดว่า Canary ช่วยจำกัดจำนวนคนที่เจอ Error บนเซิร์ฟเวอร์ได้ยังไง!',
    v2HealthyOpt: '✅ v2 ปกติ (เร็วขึ้น 12%)',
    v2BuggyOpt: '🐛 v2 แอบมีบั๊ก (พ่น Error 50%)',
    btnTestCanary: '▶ ยิงทราฟฟิกทดสอบ 100 คำขอผ่าน Nginx',
    vizFlowHead: '🔀 เส้นทางทราฟฟิกผ่าน Nginx (ผู้ใช้ {users} คน)',
    vizV1Title: 'Server v1 · ตัวเก่าเสถียร',
    vizV2Title: 'Server v2 · โมเดลใหม่',
    btnCurl: '▶ ยิง curl ทดสอบ API จริง',
    btnLoadTest: '▶ รัน Load Test (k6) 100 คำขอ',
    btnCrash: '💥 จำลองโมเดล v2 พ่น Error 500!',
    btnRollback: '🔄 รันคำสั่ง Rollback กลับ v1 (1 วิ)',
    prevStep: '← ขั้นก่อนหน้า',
    nextStep: 'ขั้นถัดไป →',
    mVram: 'VRAM ที่ใช้',
    mLat: 'p99 Latency',
    mSpeed: 'ความเร็วตอบ',
    mErr: 'Error Rate',
    mCost: 'ค่าเช่า Cloud',
    terminalTitle: '🐧 root@ubuntu-ml-server:~ (คำสั่ง Linux จริง + ผลลัพธ์)',
  },
  en: {
    tabBtn: '🧪 Live Deploy Lab',
    backBtn: '← Back to Card Battle',
    goCasesBtn: '🚨 Try 20 Real Cases',
    title: '🧪 Hands-On ML Deployment Lab (Real Linux, GPU & vLLM)',
    subtitle: 'Pick real Linux GPU hardware, download a Hugging Face model, tweak serving parameters, and watch VRAM, Latency, Errors, and Cost react live!',
    steps: [
      { id: 1, label: '1. Linux & GPU' },
      { id: 2, label: '2. Model & Bits' },
      { id: 3, label: '3. Run vLLM' },
      { id: 4, label: '4. Scale Replicas' },
      { id: 5, label: '5. Response Cache' },
      { id: 6, label: '6. Canary Split' },
      { id: 7, label: '7. Rollback' },
    ],
    stepInfo: {
      1: {
        head: 'Step 1: Provision Linux Server + NVIDIA GPU',
        why: 'Production AI runs on Ubuntu Linux VMs with NVIDIA Drivers, CUDA, and Docker (--gpus all) so environments are identical across replicas.',
        checklist: [
          'OS: Ubuntu 22.04 LTS (lightweight, best CUDA driver support)',
          'NVIDIA Driver & CUDA 12: lets Linux talk to GPU tensor cores',
          'Docker (--gpus all): packages dependencies so scaling replicas never breaks',
        ],
      },
      2: {
        head: 'Step 2: Download Model from Hugging Face & Pick Precision',
        why: 'Download model weights from Hugging Face Hub, then pick FP32/FP16/INT8/INT4 so Weights + KV Cache fit inside your GPU VRAM.',
      },
      3: {
        head: 'Step 3: Serve with vLLM & Test the HTTP API via curl',
        why: 'A raw model file cannot answer web users—launch vLLM on port 8000 to expose an OpenAI-compatible HTTP endpoint, tweak max_model_len & batch size, and fire a test curl!',
      },
      4: {
        head: 'Step 4: Scale GPU Replicas (Horizontal Scaling) & Run Load Test',
        why: 'A Replica is a cloned GPU server behind a Load Balancer. Like opening 3 checkout counters instead of 1, traffic splits evenly per machine—cutting p99 latency and errors while multiplying hourly cost!',
      },
      5: {
        head: 'Step 5: Response Cache (Serve Repeat Prompts from RAM in 5 ms)',
        why: 'Cache works like a fast cheat-sheet in Redis RAM: repeat questions hit memory in ~5 ms without waking up any GPU!',
      },
      6: {
        head: 'Step 6: Canary Traffic Split (Safe v1 → v2 Rollout)',
        why: 'Never push 100% of users straight to a new model (v2)! Keep v1 running alongside v2 and split a small % via Nginx—toggle "v2 Buggy" and switch 0% / 10% / 50% / 100% to see how Canary contains server errors and cost.',
      },
      7: {
        head: 'Step 7: Live Health Check & 1-Second Nginx Rollback',
        why: 'Monitor /health continuously—simulate a 500 error spike and run nginx -s reload to restore 100% v1 traffic in 1 second.',
      },
    },
    lblGpu: 'Select Cloud NVIDIA GPU:',
    helpGpu: 'GPU VRAM capacity determines how large a model fits, trading off higher hourly cost.',
    lblModel: 'Select Hugging Face Model:',
    helpModel: 'B = Billion parameters (e.g. 7B = 7 billion weights). More params mean smarter replies but heavier VRAM.',
    lblPrec: 'Select Bit Precision (Quantization):',
    helpPrec: 'Bytes per weight (4 → 2 → 1 → 0.5 Byte). Fewer bytes shrink VRAM and speed up compute.',
    lblMaxLen: 'Context Window (--max-model-len):',
    helpMaxLen: 'Max total length of prompt + chat history + reply in tokens (~1,000 tokens ≈ 1 A4 page). Like whiteboard size: bigger lets you paste long docs, but reserves much more KV Cache VRAM per user!',
    lblBatch: 'Max Concurrent Batch (--max-num-seqs):',
    helpBatch: 'Max requests processed together per GPU step. Higher boosts throughput, slightly raising base latency.',
    lblUsers: 'Concurrent Users:',
    helpUsers: 'Simulated number of users sending requests at the exact same second.',
    lblReplicas: 'GPU Replicas:',
    helpReplicas: 'Replicas = cloned GPU servers behind a Load Balancer. Splitting 150 users across 3 GPUs cuts load to ~50 per machine!',
    replicaVizHead: '⚖️ Load Balancer splits {gpuUsers} users across {replicas} GPUs (~{perRep} users/GPU)',
    replicaIdleTag: '⏸ Idle ($0)',
    replicaOverloadTag: '🔥 Overload ({pct}%)',
    replicaBusyTag: '⚠️ High Load ({pct}%)',
    replicaOkTag: '✅ Healthy ({pct}%)',
    lblCache: 'KV / Response Cache:',
    helpCacheOnly: 'Cache acts like a fast cheat-sheet in RAM—repeated prompts hit memory (~5 ms) instead of waking up the GPU!',
    cacheVizHead: '⚡ Request Flow via Redis Cache ({users} users)',
    cacheHitTitle: '⚡ Cache HIT (RAM ~5ms)',
    cacheMissTitle: '🧠 Cache MISS (Sent to GPU)',
    cacheTryLabel: 'Click a prompt twice to see Cache MISS → HIT live:',
    cachePrompts: [
      { id: 'promo', text: '💬 "What are today\'s promos?"' },
      { id: 'report', text: '💬 "Summarize Q4 report"' },
    ],
    cacheMemTitle: '📋 Redis Cache Memory:',
    cacheMemEmpty: '(empty — turn Cache ON and click a prompt above)',
    lblCanaryPct: 'Nginx Traffic Split to v2 (Canary %):',
    helpCanaryPct: 'Controls what % of users hit v2. Running v1 + v2 side-by-side (10%–50%) temporarily requires +1 GPU server for v2.',
    lblV2Health: 'Simulate New Model v2 Behavior:',
    helpV2Health: 'Toggle "v2 Buggy" and switch between Canary 10% and 100% to see how Canary shrinks the error blast radius!',
    v2HealthyOpt: '✅ v2 Healthy (-12% latency)',
    v2BuggyOpt: '🐛 v2 Buggy (50% Errors)',
    btnTestCanary: '▶ Send 100 Split Requests via Nginx',
    vizFlowHead: '🔀 Nginx Traffic Split ({users} concurrent users)',
    vizV1Title: 'Server v1 · Stable',
    vizV2Title: 'Server v2 · New Model',
    btnCurl: '▶ Send curl API Request',
    btnLoadTest: '▶ Run k6 Load Test',
    btnCrash: '💥 Simulate v2 Error 500 Spike!',
    btnRollback: '🔄 Run Rollback to v1 (1s)',
    prevStep: '← Previous',
    nextStep: 'Next Step →',
    mVram: 'VRAM Used',
    mLat: 'p99 Latency',
    mSpeed: 'Output Speed',
    mErr: 'Error Rate',
    mCost: 'Cloud Cost',
    terminalTitle: '🐧 root@ubuntu-ml-server:~ (Live Linux Terminal)',
  },
  'zh-CN': {
    tabBtn: '🧪 真实部署实验室',
    backBtn: '← 返回卡牌战斗',
    goCasesBtn: '🚨 挑战 20 个实战场景',
    title: '🧪 真实 AI 模型部署实验室（Linux / GPU / vLLM 实操）',
    subtitle: '选择 Linux 与显卡配置、从 Hugging Face 下载模型、调节参数并实时观察显存、延迟、错误率与云成本变化！',
    steps: [
      { id: 1, label: '1. Linux 与显卡' },
      { id: 2, label: '2. 模型与量化' },
      { id: 3, label: '3. 启动 vLLM' },
      { id: 4, label: '4. 扩容副本 Replica' },
      { id: 5, label: '5. 响应缓存 Cache' },
      { id: 6, label: '6. 金丝雀分流' },
      { id: 7, label: '7. 监控与回滚' },
    ],
    stepInfo: {
      1: {
        head: '第 1 步：准备 Ubuntu Linux 服务器 + NVIDIA GPU',
        why: '生产 AI 通常部署在装有 NVIDIA 驱动、CUDA 与 Docker (--gpus all) 的 Ubuntu Linux 云主机上。',
        checklist: [
          '操作系统：Ubuntu 22.04 LTS（轻量且 CUDA 支持最稳）',
          'NVIDIA 驱动 + CUDA 12：让系统调用显卡张量核心',
          'Docker (--gpus all)：容器化打包，扩容多台不出错',
        ],
      },
      2: {
        head: '第 2 步：从 Hugging Face 下载模型并选择精度',
        why: '下载开源权重后，通过 FP32/FP16/INT8/INT4 控制显存占用，防止 OOM 崩溃。',
      },
      3: {
        head: '第 3 步：用 vLLM 启动推理 API 并用 curl 测试',
        why: '使用 vLLM 在 8000 端口暴露 HTTP 接口，调节上下文长度与批大小后发送测试请求！',
      },
      4: {
        head: '第 4 步：扩容 GPU 副本 (Replica) 与高并发压测',
        why: 'Replica 就是把 AI 服务器复制成多台并行，再让负载均衡平均派发流量。就像超市从 1 个收银台加开到 3 个，每台排队人数立刻降到三分之一！',
      },
      5: {
        head: '第 5 步：响应缓存 Cache（内存 5ms 秒回）',
        why: 'Cache 就像摆在 GPU 前的内存记事本——遇到重复提问直接 5 ms 返回，完全不必叫醒 GPU 重算！',
      },
      6: {
        head: '第 6 步：Nginx 金丝雀分流 (Canary 灰度发布)',
        why: '上线新版模型 v2 时不要直接切 100% 流量！通过 Nginx 让 v1 与 v2 并行并先分 10% 试跑——切换“v2 故障”并对比 10% 与 100%，直观看到爆炸半径、延迟与服务器成本变化。',
      },
      7: {
        head: '第 7 步：健康检查与 1 秒 Nginx 回滚',
        why: '模拟新版报错飙升，一键执行 nginx -s reload 秒级切回旧版！',
      },
    },
    lblGpu: '选择云端 NVIDIA 显卡：',
    helpGpu: '显卡显存越大能装的模型越大，但每小时租金也更高。',
    lblModel: '选择 Hugging Face 模型：',
    helpModel: 'B 代表十亿参数（如 7B = 70 亿参数），参数越多越聪明但越吃显存。',
    lblPrec: '选择精度 (Quantization)：',
    helpPrec: '每个参数占用的字节数（4→2→1→0.5 字节），越少越省显存且算得越快。',
    lblMaxLen: '上下文长度 (--max-model-len)：',
    helpMaxLen: '单次对话允许的“提问+历史+回答”总长度上限（约 1,000 tokens ≈ 1 页 A4 纸）。就像白板大小：设太长会预留大量 KV Cache 显存，降低并发数甚至引发 OOM！',
    lblBatch: '并发批大小 (--max-num-seqs)：',
    helpBatch: '显卡单次打包同时处理的请求上限，越高吞吐越强，但单次等待延迟略升。',
    lblUsers: '并发用户数：',
    helpUsers: '模拟同一秒内同时发来请求的在线人数。',
    lblReplicas: 'GPU 副本数：',
    helpReplicas: 'Replica = 复制多台 GPU 服务器并用负载均衡平均分担流量，减少单台排队！',
    replicaVizHead: '⚖️ 负载均衡将 {gpuUsers} 名用户分给 {replicas} 台 GPU（每台约 ~{perRep} 人）',
    replicaIdleTag: '⏸ 未开启 ($0)',
    replicaOverloadTag: '🔥 过载 ({pct}%)',
    replicaBusyTag: '⚠️ 负载偏高 ({pct}%)',
    replicaOkTag: '✅ 流畅 ({pct}%)',
    lblCache: 'KV / 响应缓存：',
    helpCacheOnly: 'Cache 就像内存速记本——重复提问直接命中内存 (~5 ms)，完全不用劳烦 GPU 重算！',
    cacheVizHead: '⚡ Redis 缓存请求分流 ({users} 并发用户)',
    cacheHitTitle: '⚡ Cache HIT (内存秒回 ~5ms)',
    cacheMissTitle: '🧠 Cache MISS (交给 GPU 计算)',
    cacheTryLabel: '连续点击两次相同问题，亲自看 Cache MISS → HIT：',
    cachePrompts: [
      { id: 'promo', text: '💬 "今天有什么优惠？"' },
      { id: 'report', text: '💬 "帮我总结 Q4 报告"' },
    ],
    cacheMemTitle: '📋 Redis 缓存记事本：',
    cacheMemEmpty: '（空 — 请打开 Cache 后点击上方测试问题）',
    lblCanaryPct: 'Nginx 分流至 v2 比例 (Canary %)：',
    helpCanaryPct: '调整切给 v2 的流量比例；v1 与 v2 并存期间 (10%–50%) 需额外租用一台 v2 GPU。',
    lblV2Health: '模拟新版 v2 健康状态：',
    helpV2Health: '开启“v2 故障”并切换 10% 与 100%，即可看到金丝雀分流如何保护大多数用户！',
    v2HealthyOpt: '✅ v2 正常（延迟降 12%）',
    v2BuggyOpt: '🐛 v2 暗藏故障（50% 报错）',
    btnTestCanary: '▶ 通过 Nginx 发送 100 次分流测试请求',
    vizFlowHead: '🔀 Nginx 流量分流 ({users} 并发用户)',
    vizV1Title: 'Server v1 · 稳定旧版',
    vizV2Title: 'Server v2 · 新版模型',
    btnCurl: '▶ 发送 curl 测试请求',
    btnLoadTest: '▶ 运行 k6 压力测试',
    btnCrash: '💥 模拟 v2 报错飙升！',
    btnRollback: '🔄 执行 1 秒回滚至 v1',
    prevStep: '← 上一步',
    nextStep: '下一步 →',
    mVram: '显存占用',
    mLat: 'p99 延迟',
    mSpeed: '生成速度',
    mErr: '报错率',
    mCost: '云成本',
    terminalTitle: '🐧 root@ubuntu-ml-server:~ (真实 Linux 终端)',
  },
};
