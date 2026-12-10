# 月下竹影戲臺

分開竹林、木構戲臺、亭與宮燈，俯視與斜上方保留佈景深度。

- 美術基準：[`assets/arenas/bamboo-theater/stage.webp`](https://github.com/xdxd-lab/beast_fighter/blob/b63e8ed8bc3757b1901dba9ec946e2ba2c14a13f/assets/arenas/bamboo-theater/stage.webp)。
- 場景三角面（不含角色）：396,153 → **652,762**，本輪只隱藏指定裝飾，未為遠景降面。

Blender 4.3.2，Cycles／AgX。場景含模型、材質、燈光、相機，按遠／中／近景與主要道具分層。三條運鏡均為 1920×1128、24 fps、54 格（2.25 秒），末 6 張渲染格使用同一張固定底圖。原路徑為參照舊影片重建，非找回舊關鍵幀。


## 第二輪

移開三叢遮月的竹葉，隱藏帷幕兩側階梯狀墨竹圖樣與題匾文字。原物件仍在 Blender 可編輯；固定機位、角色可站區域與燈光未改。三條片重算，並逐支驗證末六格和新固定底圖的 RGB 差為 0。

[影格、面數、座標與全部 SHA-256](../REV02-VALIDATION.md)。

## GitHub 入庫

- [bamboo-theater-master.blend](bamboo-theater-master.blend)（6,891,765 bytes；SHA-256 `913b2b3ef15322133a5de5e4ff22831cad66816a5ace6329aaaa17c821956f58`）
- [bamboo-theater-stage.png](bamboo-theater-stage.png)（3,802,817 bytes；SHA-256 `302d8fe81892c16c13dddd46a62a319ceb0993c833695ebd6a5fa95c7720b9a8`）
