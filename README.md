# Games for Learning AI

เกมการเรียนรู้เรื่องการ **Deploy & Scale โมเดล AI (MLOps / Model Serving)** แบบเข้าใจง่ายสำหรับผู้เริ่มต้น (รองรับภาษาไทย / English / 中文)

## 🎮 Deploy Deck: ศึกการ์ดปล่อยโมเดล AI (`deploy-deck/`)

1. **🃏 โหมดการ์ดต่อสู้ (4 ด่าน):** เรียนรู้ทีละบทแบบย่อยง่าย (FP32→FP16→INT8→INT4, Batching & KV Cache, Canary Gate & Data Drift, Autoscale & Rollback)
2. **🧪 แล็บ Deploy จริง (7 ขั้น):** ทดลองปรับสเปกจริงและดูผลกระทบต่อ VRAM, p99 Latency, Error Rate, Throughput และค่าเช่า Cloud แบบเรียลไทม์:
   - `1. Linux & GPU` (Ubuntu 22.04 + NVIDIA T4/L4/A100 + CUDA/Docker)
   - `2. โมเดล & บิต` (Hugging Face Hub + Quantization)
   - `3. รัน vLLM` (`--max-model-len`, `--max-num-seqs`, `curl` API)
   - `4. ขยาย Replica` (Horizontal Scaling + Load Balancer + `k6` Load Test)
   - `5. ระบบ Cache` (Redis Response Cache + จำลอง `Cache MISS → HIT` 5 ms)
   - `6. แบ่ง Canary` (Nginx Traffic Split `v1` vs `v2` + จำลอง Error Blast Radius)
   - `7. Rollback` (`/health` + `nginx -s reload` กู้ระบบใน 1 วินาที)
3. **🚨 โหมดเคสจริง (20 สถานการณ์):** แผนภาพ 6 ขั้นตอนเปรียบเทียบร้านอาหาร + โจทย์แก้ปัญหาหน้างานจริง 20 เคส

## ▶️ วิธีเปิดเล่นในเครื่อง (Local)

```bash
npx serve deploy-deck/game
# หรือด้วย Python:
python -m http.server -d deploy-deck/game 8000
```

จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:8000/index.html?lang=th`
