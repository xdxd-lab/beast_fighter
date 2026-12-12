# 文件索引

專案總覽、操作方式與測試指令見根目錄 [README](../README.md)，版本紀錄見 [CHANGELOG](../CHANGELOG.md)。

## 設計與架構

- [ARCHITECTURE.md](ARCHITECTURE.md)：模組分工、資料流與主要設計決策（含多執行緒評估）。
- [AUDIO.md](AUDIO.md)：Web Audio 合成的音效與音樂、訊號流程、混音數值與試聽方式。
- [SNOW-PILOT.md](SNOW-PILOT.md)：預渲染 3D 對戰美術：場景選擇、開場運鏡、載入與回退規則、URL 參數。

## 擂台美術

- [ARENA-ART-REFRESH.md](ARENA-ART-REFRESH.md)：v10.7.0 四座擂台新美術：兩級素材（1920／1280）、編碼參數、首格時間與末格交接量測；下半部保留 v10.4 舊版基準。
- [ARENA-CONCEPTS.md](ARENA-CONCEPTS.md)：三座原創擂台的場景概念、共用鏡頭規格與戰鬥可讀性要求。

## 擂台母檔與開場運鏡（`arena-cinematics/`）

- [arena-cinematics/README.md](arena-cinematics/README.md)：四座擂台的 Blender 母檔、1920×1128 配對底圖與開發紀錄總表。
- [arena-cinematics/REV02-VALIDATION.md](arena-cinematics/REV02-VALIDATION.md)：第二輪母帶的交付規格與逐格驗證紀錄。
- [arena-cinematics/REV02-RELEASE-FILES.md](arena-cinematics/REV02-RELEASE-FILES.md)：Release `arena-masters-rev02`（Pre-release）的檔名對照、影片規格與附件雜湊。
- [arena-cinematics/SOURCE-SHA256SUMS.txt](arena-cinematics/SOURCE-SHA256SUMS.txt)：repo 內四份母檔與四張底圖的 SHA-256，可用 `shasum -c` 核對。
- 各場景開發紀錄：[雪山擂台](arena-cinematics/snow-arena/DEVLOG.md)、[潮汐玻璃港](arena-cinematics/tide-harbor/DEVLOG.md)、[月下竹影戲臺](arena-cinematics/bamboo-theater/DEVLOG.md)（採用 rev01）、[雲階雷鼓台](arena-cinematics/thunder-terrace/DEVLOG.md)。
- [arena-cinematics/snow-arena/original/README.md](arena-cinematics/snow-arena/original/README.md)：使用者原始的雪山 Blender 檔（全員雙配色與完整雪山），僅供參考，與重建母檔不同。

## 圖片

- [images/](images/)：README 用的 `banner.jpg`（竹影戲臺）與 `gameplay.jpg`（雷鼓台），由 `scripts/qa/render_assets.py` 產生。
