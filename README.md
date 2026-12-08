# DOE Training (Design of Experiments for Manufacturing)

หลักสูตรอบรมสถิติสำหรับวิศวกรโรงงาน: Probability, Hypothesis Testing, ANOVA และ DOE เพื่อการตัดสินใจเชิงวิศวกรรม

---

## 🎓 บทเรียนออนไลน์ — แยกเป็น 2 หลักสูตร

เนื้อหาเดิม 12 โมดูลถูกแยกเป็นสองหลักสูตร เพื่อให้เรียนสั้น กระชับ และโฟกัส (ดูภาพรวมที่ [`design/`](design/README.md))

| หลักสูตร | ขอบเขต | โมดูล/บท | เวลาเรียน | ดีไซน์ |
|---|---|---|---|---|
| **A. DOE for Manufacturing Engineers** *(ทำก่อน)* | DOE ล้วน: screening → full factorial → fractional → RSM → capstone | 7 / 17 บท | ≈11 ชม. | [`design/doe/`](design/doe/) |
| **B. Manufacturing Hypothesis Testing** | variation, probability, p-value, t-test, paired t, ANOVA/CRD/RCBD | 6 / 19 บท | ≈10.5 ชม. | [`design/hypothesis-testing/`](design/hypothesis-testing/) |

เอกสารในแต่ละหลักสูตร: `01` โครงหลักสูตร · `02` พิมพ์เขียวรายโมดูล · `03` สเปกตัวจำลอง ·
`05` แผนลงมือทำ · `06` ค่าอ้างอิงตรวจตัวเลข · สถาปัตยกรรมเว็บใช้ร่วมกันที่ [`design/shared/04_technical_architecture.md`](design/shared/04_technical_architecture.md)

สถานะ: **แบบร่างเพื่อขออนุมัติ** — ยังไม่เริ่มสร้างเว็บ (`web-doe/`, `web-ht/` จะเกิดในเฟส 0)

## 🚀 วิธีเริ่มต้นโปรเจกต์บนเครื่องของคุณ (Local Setup: Windows)

หากต้องการนำโปรเจกต์นี้ไปรันที่เครื่องของคุณที่ไดเรกทอรี `C:\Project\DOE_Training` ให้ทำตามขั้นตอนดังนี้ค่ะ:

### 1. เตรียมโฟลเดอร์และ Clone Repository
เปิด **PowerShell** หรือ **Command Prompt** แล้วพิมพ์:

```powershell
# สร้างโฟลเดอร์ C:\Project (ถ้ายังไม่มี)
if (!(Test-Path "C:\Project")) { New-Item -ItemType Directory -Path "C:\Project" }

# สลับไปยังโฟลเดอร์ C:\Project
cd C:\Project

# Clone repository ลงมาที่ C:\Project\DOE_Training
git clone https://github.com/SRIRATTANASAK/DOE_Training.git

# เข้าสู่โฟลเดอร์โปรเจกต์
cd C:\Project\DOE_Training
```

---

### 2. ติดตั้ง Python Environment & Dependencies

แนะนำให้ใช้ Python 3.10 ขึ้นไป:

```powershell
# สร้าง Virtual Environment
python -m venv .venv

# เปิดใช้งาน Virtual Environment (PowerShell)
.venv\Scripts\Activate.ps1

# (กรณีใช้ Command Prompt ให้ใช้: .venv\Scripts\activate.bat)

# อัปเกรด pip และติดตั้ง Library ที่จำเป็น
pip install --upgrade pip
pip install -r requirements.txt
```

---

### 3. โครงสร้างโฟลเดอร์ (Project Structure)

```text
C:\Project\DOE_Training\
├── data/                                                            # ชุดข้อมูลตัวอย่างสำหรับการทดลอง/เวิร์กช็อป
├── design/                                                          # ชุดออกแบบบทเรียนออนไลน์ + ค่าอ้างอิงตรวจตัวเลข
├── notebooks/                                                       # Jupyter Notebooks สำหรับแต่ละโมดูล
├── src/                                                             # สคริปต์ Python และ Utility functions
├── Manufacturing_Statistics_Training_Roadmap_Probability_to_DOE.md  # รายละเอียด Roadmap และเนื้อหาหลักสูตร
├── requirements.txt                                                 # รายการ Python dependencies
└── README.md                                                        # คำอธิบายโปรเจกต์และวิธีเริ่มต้นใช้งาน
```

---

### 4. การเปิดใช้งาน Jupyter Notebook / Lab

```powershell
jupyter lab
# หรือ
jupyter notebook
```