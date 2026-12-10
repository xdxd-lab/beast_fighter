# 雲階雷鼓台

重建雲層、亭臺與浮雕雷鼓；俯視運鏡改用較寬構圖。立鼓設計參考 Dot#3 的 3D_Assets 工作單 #58。

- 美術基準：[`assets/arenas/thunder-terrace/stage.webp`](https://github.com/xdxd-lab/beast_fighter/blob/b63e8ed8bc3757b1901dba9ec946e2ba2c14a13f/assets/arenas/thunder-terrace/stage.webp)。
- 場景三角面（不含角色）：738,536 → **1,533,979**，未為遠景降面。

Blender 4.3.2，Cycles／AgX。場景含模型、材質、燈光、相機，按遠／中／近景與主要道具分層。三條運鏡均為 1920×1128、24 fps、54 格（2.25 秒），末 6 張渲染格使用同一張固定底圖。原路徑為參照舊影片重建，非找回舊關鍵幀。

| 檔案 | Bytes | SHA-256 |
|---|---:|---|
| `thunder-terrace-master.blend` | 23,685,657 | `63a59bed2743b2c4d12a567ee98f515066aad32e1317bde6c22c84aec29f3d5c` |
| `thunder-terrace-stage.png` | 3,699,847 | `9d47f33dcb2b34557e18d768d2145799cd2f911a7fd0c2f5e9c6e35c80795816` |
| `thunder-terrace-intro-original-path.mp4` | 13,964,378 | `c380ad3b0b0a879708db731cce1b93c859601c2b81d50945c9af0e7b4d3e6e43` |
| `thunder-terrace-intro-aerial.mp4` | 19,628,086 | `c7f429b58ec49a8ebf69a12865bec0b2a62c674f409c77f6809b128ecc348c1f` |
| `thunder-terrace-intro-high-oblique.mp4` | 17,021,747 | `17dffe36d344961bd3bd15cac6a8ed07c5093b33ccc40796963ccd034e004d97` |

## GitHub 入庫

本次只發布下列兩檔；上方運鏡檔名和驗證資料是製作紀錄，影片不放在本目錄。

- [thunder-terrace-master.blend](thunder-terrace-master.blend)（9,557,033 bytes；SHA-256 `a6a8dad67763ddd8d0ac57e31fb645cef7fbba0d28e7613083f42fd7536a99e7`）
- [thunder-terrace-stage.png](thunder-terrace-stage.png)（3,699,847 bytes；SHA-256 `9d47f33dcb2b34557e18d768d2145799cd2f911a7fd0c2f5e9c6e35c80795816`）

母檔重新無損壓縮；解壓後與交付版相同，已用 Blender 重開。
