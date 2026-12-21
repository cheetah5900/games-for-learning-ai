# Deploy Deck — Brief

## Owner Request & Kickoff Record

```text
โปรเจคนี้สร้างเกมได้ใช่มั้ย ผมอยากเรียนเรื่องการ deploy model สร้างเกมมาสอนผมเกมนึง เลือกตัวเกมที่ง่ายที่สุดแล้วเสนอมาได้เลย
```

[clarify reply]
```text
เอาตามคำแนะนำได้เลย สอนเป็นภาษาไทย
```

[round 01]
```text
ไม่อยากได้แนวนี้ ไม่สนุก
1
```

[round 02]
```text
ทำให้มันมีหลายๆด่านนะ
```

[round 03]
```text
ความรู้น้อยเกิน ก่อนเริ่มเกมอยากให้อธิบายว่าอะไรเป็นอะไร ด้วย มันเหมือนไม่ได้เรียนรู้อะไรเลย คือคุณควรจะบอกด้วยว่า INT คืออะไร เปรียบเหมือนอะไร แล้วพอมาเป็น 8 มันต่างจาากเดิมยังไง ตอนนี้ไม่มีอธิบายอะไรเลย ลองแก้ไขและเปลี่ยนเป็นเกมอื่น

ทำให้เสร็จ ห้ามถาม
```

## Pivot Summary
- **New Genre & Look:** **Bold Comic Card Roguelite** (`card-roguelite` + Bold Comic palette `#e3a94b` / `#ffe174` / `#241f3a` / `#842950`), replacing the previous Tower Defense prototype (`canary-gate`).
- **Core Educational Upgrade:** Every stage opens with a visual **Pre-Stage Concept Briefing** featuring everyday Thai analogies and concrete numeric comparisons (e.g., `FP32` = 32-bit / 4 Byte vs `FP16` = 16-bit / 2 Byte vs `INT8` = 8-bit / 1 Byte with a visual bit-bar comparison), plus an always-available **10-term MLOps Glossary (`คู่มือคำศัพท์`)** and live **"Behind the Scenes"** card-play explanations.
- **4 Stages:**
  1. `OOM Titan` — Quantization (`FP32 → FP16 → INT8`) & VRAM/OOM
  2. `Latency Hydra` — Dynamic Batching vs p99 Latency & KV/Response Cache
  3. `Drift Phantom` — Canary 10% Rollout & Data Drift Defense
  4. `Black Friday Overlord` — Full Production Mastery (Warm Autoscale, Blue-Green Rollback, Canary, INT8, Batching)
