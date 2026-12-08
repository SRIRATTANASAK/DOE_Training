# Hypothesis Testing Course — 02 พิมพ์เขียวรายโมดูล

รวม **19 บท / 6 โมดูล / ≈10.5 ชม.** · ตัวจำลอง 16 ตัว · quiz ≈104 ข้อ

| โมดูล | บท | เวลา | ตัวจำลอง | ข้อมูล | quiz |
|---|---|---|---|---|---|
| **H1 Variation & Cost** | 1.1 Voice of Process vs Voice of Opinion | 20 | — | `ht_dice_runs.csv` | 5 |
| | 1.2 Common vs Special cause | 20 | S01 Run Chart Splitter | `ht_dice_runs.csv` | 5 |
| | 1.3 Cost of Poor Quality | 20 | S02 Cost of Variation | `ht_copq.csv` | 5 |
| **H2 Probability** | 2.1 Probability พื้นฐาน | 20 | S03 Event Space Builder | — | 5 |
| | 2.2 Normal / Binomial / Poisson | 20 | S04 Distribution Explorer | `ht_defect_counts.csv` | 6 |
| | 2.3 Red Bead (sampling) | 20 | S05 Red Bead Plant | — | 5 |
| | 2.4 Law of Large Numbers | 20 | S06 Coin Toss Factory | — | 5 |
| **H3 Hypothesis & p-value** | 3.1 H0/H1 และ Type I–II | 25 | S07 Alpha–Beta Balance | — | 6 |
| | 3.2 p-value ที่ถูกและที่ถูกพูดผิด | 25 | S08 p-value Curve Crawler | — | 8 |
| | 3.3 Statistical vs Practical + Power | 25 | S09 Power & Sample Size | `ht_fill_volume.csv` | 6 |
| **H4 2-Sample t** | 4.1 แนวคิด ข้อสมมติ และ CI | 25 | — | `ht_machine_ab.csv` | 5 |
| | 4.2 Virtual Production Line (A vs B) | 25 | S10 Two-Sample Line | `ht_machine_ab.csv` | 6 |
| | 4.3 Welch vs pooled + อ่านผลให้เป็น | 25 | S11 Welch Toggle | `ht_machine_ab.csv` | 5 |
| **H5 Paired t** | 5.1 ทำไมต้องจับคู่ | 25 | S12 Before–After Connector | `ht_before_after.csv` | 5 |
| | 5.2 เคสจริง 3 แบบ + โทษของการไม่จับคู่ | 25 | S12 (toggle ignore pairing) | `ht_before_after.csv` | 5 |
| **H6 ANOVA** | 6.1 One-Way ANOVA และการแตก variance | 25 | S13 Variance Decomposer | `ht_three_machines.csv` | 6 |
| | 6.2 CRD และ noise ที่ซ่อนอยู่ | 25 | S14 Hidden Noise Reveal | `ht_crd_shift.csv` | 5 |
| | 6.3 RCBD และการลด experimental error | 25 | S15 Blocking Game | `ht_rcbd.csv` | 5 |
| | 6.4 เลือกวิธีไหนดี (decision guide) | 25 | S16 Method Selector | — | 6 |

## หมายเหตุรายโมดูล

### H1
- ข้อมูลทอยลูกเต๋า 6 ทีม × 20 รอบ คงที่ทุกคนเห็นภาพเดียวกัน
- S02 คิด COPQ จาก scrap% × ราคาต่อชิ้น × จำนวนผลิต + rework + ต้นทุนตรวจ

### H2
- S04 preset 3 แบบ: มิติ (normal), ผ่าน/ไม่ผ่าน (binomial), จำนวนตำหนิ (Poisson)
- S05 Red Bead: บทนี้ห้ามจบด้วย "ปรับคนงานแล้วดีขึ้น" — จบที่ระบบเป็นตัวกำหนดผล

### H3
- S08 ลากพื้นที่หางเป็น p-value ได้ และสลับหางเดียว/สองหางให้เห็นว่าคำถามเปลี่ยนคำตอบเปลี่ยน
- quiz 8 ข้อของ 3.2 = ชุดคำพูดผิดที่ได้ยินบ่อยในโรงงาน

### H4–H5
- `ht_machine_ab.csv` และ `ht_before_after.csv` ต้องเป็นชุดเดียวกับค่าอ้างอิงใน 06
- S11 โชว์ t, df, p, CI ของ Welch กับ pooled เทียบกัน

### H6
- S13 วาดแท่ง SSB/SSW และให้ผู้เรียนเดาก่อนว่า F จะมากหรือน้อย (ต้องเห็น SSB+SSW = SST)
- S16 คำถาม 3 ข้อ (กี่กลุ่ม / จับคู่ไหม / มี noise ที่ block ได้ไหม) → แนะนำวิธี + เหตุผล
