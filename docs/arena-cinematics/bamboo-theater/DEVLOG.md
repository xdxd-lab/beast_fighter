# 月下竹影戲臺

分開竹林、木構戲臺、亭與宮燈，俯視與斜上方保留佈景深度。

> **採用版本：rev01（有「竹影臺」匾額）。** 遊戲（v10.7.0 起）與本目錄的母檔、底圖都是 rev01（commit 4de6bf6），與 Release `arena-masters-rev02` 中的 `3-1`／`3-2`／`3-3` 影片成對；這三支影片的 SHA-256 與下表 rev01 運鏡一致。第二輪（rev02）清空了匾額與帷幕兩側的墨竹圖樣，使用者判定有匾額的版本才正確，因此 rev02 不採用。Release 的 `3.png`（3840×2256）已換成 rev01 的重渲（有匾額，SHA-256 `32353a9c…`），可與這三支影片搭配。

- 美術基準：[`assets/arenas/bamboo-theater/stage.webp`](https://github.com/xdxd-lab/beast_fighter/blob/b63e8ed8bc3757b1901dba9ec946e2ba2c14a13f/assets/arenas/bamboo-theater/stage.webp)（v10.6.0 舊美術）。
- 場景三角面（不含角色）：396,153 → **666,186**，未為遠景降面。

Blender 4.3.2，Cycles／AgX。場景含模型、材質、燈光、相機，按遠／中／近景與主要道具分層。三條運鏡均為 1920×1128、24 fps、54 格（2.25 秒），末 6 張渲染格使用同一張固定底圖。原路徑為參照舊影片重建，非找回舊關鍵幀。

| 檔案 | Bytes | SHA-256 |
|---|---:|---|
| `bamboo-theater-master.blend` | 6,901,305 | `ab0696edd1fdd188907531bc2f43857ca8fc0ebc369002ef3db7941b3af7c395` |
| `bamboo-theater-stage.png` | 3,824,473 | `56f56f5389e9b558a48e4e9eb6b2f9b5c33fc540b0dcb6b4641b983aa9840cbe` |
| `bamboo-theater-intro-original-path.mp4`（Release `3-1.mp4`） | 7,585,969 | `81f1b576449c280bb1b1b533c2c45482b3a8712a4ecd46fa0c1d649db54cdc01` |
| `bamboo-theater-intro-aerial.mp4`（Release `3-2.mp4`） | 13,327,643 | `537848ce31a2d284f5c7a1115728326cfa9d9a7e680155eb44c587d72dbd2cad` |
| `bamboo-theater-intro-high-oblique.mp4`（Release `3-3.mp4`） | 11,365,525 | `fc29ff3c913c2515d50996840f23a547a1f90e097d36144fa7e9d9de1c1563dd` |

遊戲整合（BF7）實測：三支影片末格對 rev01 底圖 PSNR 36.1 dB，平均色差約 1/255，與其他三景同級（35.6–37.9 dB）。對 rev02 底圖只有 32.0 dB，差在匾額字與兩側墨竹梯紋。

## 第二輪（rev02，未採用）

移開三叢遮月的竹葉，隱藏帷幕兩側階梯狀墨竹圖樣與題匾文字。rev02 母檔為 6,891,765 bytes（SHA-256 `913b2b3ef15322133a5de5e4ff22831cad66816a5ace6329aaaa17c821956f58`），底圖為 3,802,817 bytes（SHA-256 `302d8fe81892c16c13dddd46a62a319ceb0993c833695ebd6a5fa95c7720b9a8`），保留在 commit ef2b2e6 的歷史中，本目錄已還原為 rev01。

[第二輪驗證紀錄](../REV02-VALIDATION.md)

## GitHub 入庫

- [bamboo-theater-master.blend](bamboo-theater-master.blend)（rev01，6,901,305 bytes；SHA-256 `ab0696edd1fdd188907531bc2f43857ca8fc0ebc369002ef3db7941b3af7c395`）
- [bamboo-theater-stage.png](bamboo-theater-stage.png)（rev01，3,824,473 bytes；SHA-256 `56f56f5389e9b558a48e4e9eb6b2f9b5c33fc540b0dcb6b4641b983aa9840cbe`）
