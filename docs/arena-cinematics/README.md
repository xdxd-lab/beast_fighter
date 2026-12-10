# 萌獸鬥技場｜四座擂台重建與開場運鏡

2026-12-10（台灣時間）。這是可編輯的 3D 重建成果，不是找回的原始 Blender 場景。只發布素材，不更動遊戲。

| 地圖 | 開發紀錄 | Release 包檔名 | 大小 |
|---|---|---|---:|
| 雪山擂台 | [開發紀錄](snow-arena/DEVLOG.md) | `snow-arena-20261210.zip` | 61.5 MiB |
| 潮汐玻璃港 | [開發紀錄](tide-harbor/DEVLOG.md) | `tide-harbor-20261210.zip` | 40.1 MiB |
| 月下竹影戲臺 | [開發紀錄](bamboo-theater/DEVLOG.md) | `bamboo-theater-20261210.zip` | 41.0 MiB |
| 雲階雷鼓台 | [開發紀錄](thunder-terrace/DEVLOG.md) | `thunder-terrace-20261210.zip` | 74.4 MiB |

ZIP 已備妥，Release 附件待上傳。本頁不提供尚未可用的下載連結。

[四包 SHA-256](SHA256SUMS.txt)

保留所有權利；此記錄與素材交付不授予第三方重用權。

## 開發與驗證

Blender 4.3.2，Cycles／AgX。場景含模型、材質、燈光、相機，按遠／中／近景與主要道具分層。三條運鏡均為 1920×1128、24 fps、54 格（2.25 秒），末 6 張渲染格使用同一張固定底圖。原路徑為參照舊影片重建，非找回舊關鍵幀。

- 四份母檔副本已在乾淨資料夾用 Blender 重開，未發現外部素材依賴；這不是重新下載後的完整重渲染。
- 12 支 MP4 已核對尺寸、影格率、影格數。壓縮成片尾格對應新底圖的 RGB 平均差 <3.5/255。
- 網頁整合仍待測，先驗雪山俯視的手機冷啟與片尾。遊戲須用同一批影片和新底圖，並比對裁切、色彩及靜態畫面的縮放，不拿新影片接舊底圖。母檔不降面。
- [舊版美術與運鏡基準](https://github.com/xdxd-lab/beast_fighter/blob/6a20c089fce49f066699f1517cec04aa4a2cb35d/docs/ARENA-ART-REFRESH.md)。雪山的極光與極星儀參考 [3D_Assets](https://github.com/xdxd-lab/3D_Assets) 內的 Lake Aurora Curtain、Snowfield Polaris Instrument。

## 下載後的 Git 管理

把 ZIP 解在本目錄。這裡的 `.gitignore` 僅排除本目錄及其子目錄中的大型素材，不影響遊戲既有 assets；文件仍追蹤。`git clone` 只取 Git 內容，不取 Release 附件。若檔案已被 Git 追蹤，新增 ignore 規則不會把它移除。
