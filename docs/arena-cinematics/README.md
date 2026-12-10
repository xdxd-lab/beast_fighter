# 萌獸鬥技場｜四座擂台重建與開場運鏡

2026-12｜重製與第二輪交付。這是可編輯的 3D 重建成果，不是找回的原始 Blender 場景。這次只入庫母檔與底圖，不更動遊戲。

| 地圖 | Blender 母檔 | PNG 底圖 | 開發紀錄 |
|---|---|---|---|
| 雪山擂台 | [下載 .blend](snow-arena/snow-arena-master.blend) | [查看 PNG](snow-arena/snow-arena-stage.png) | [開發紀錄](snow-arena/DEVLOG.md) |
| 潮汐玻璃港 | [下載 .blend](tide-harbor/tide-harbor-master.blend) | [查看 PNG](tide-harbor/tide-harbor-stage.png) | [開發紀錄](tide-harbor/DEVLOG.md) |
| 月下竹影戲臺 | [下載 .blend](bamboo-theater/bamboo-theater-master.blend) | [查看 PNG](bamboo-theater/bamboo-theater-stage.png) | [開發紀錄](bamboo-theater/DEVLOG.md) |
| 雲階雷鼓台 | [下載 .blend](thunder-terrace/thunder-terrace-master.blend) | [查看 PNG](thunder-terrace/thunder-terrace-stage.png) | [開發紀錄](thunder-terrace/DEVLOG.md) |

儲存庫保留四份 Blender 母檔與四張配對的 1920×1128 PNG，**不包含影片**。第二輪只更新竹影戲臺的母檔與底圖。另交付 3840×2256 母圖與 12 支無損運鏡，詳見[第二輪驗證紀錄](REV02-VALIDATION.md)。

[本次八檔 SHA-256](SOURCE-SHA256SUMS.txt) · [舊四包 ZIP 校驗碼（僅留紀錄）](SHA256SUMS.txt)

保留所有權利；此記錄與素材交付不授予第三方重用權。

## 開發與驗證

Blender 4.3.2，Cycles／AgX。場景含模型、材質、燈光、相機，按遠／中／近景與主要道具分層。三條運鏡均為 1920×1128、24 fps、54 格（2.25 秒），末 6 張渲染格使用同一張固定底圖。原路徑為參照舊影片重建，非找回舊關鍵幀。

- 四份母檔副本已在乾淨資料夾用 Blender 重開，未發現外部素材依賴；這不是重新下載後的完整重渲染。
- 第二輪 12 支無損 MP4 均通過尺寸、影格數、影格率與片尾 RGB 逐像素核對；末六格差異為零。
- 網頁整合仍待測，先驗雪山俯視的手機冷啟與片尾。遊戲須用同一批影片和新底圖，並比對裁切、色彩及靜態畫面的縮放，不拿新影片接舊底圖。母檔不降面。
- [舊版美術與運鏡基準](https://github.com/xdxd-lab/beast_fighter/blob/6a20c089fce49f066699f1517cec04aa4a2cb35d/docs/ARENA-ART-REFRESH.md)。雪山的極光與極星儀參考 [3D_Assets](https://github.com/xdxd-lab/3D_Assets) 內的 Lake Aurora Curtain、Snowfield Polaris Instrument。

## 下載後的 Git 管理

本目錄的 `.gitignore` 對上述八個正式檔名設例外；其他本地渲染、大檔及備份仍排除，不影響遊戲既有 assets。直接 clone 本 repo 會包含這八個素材，不會包含這批影片。
