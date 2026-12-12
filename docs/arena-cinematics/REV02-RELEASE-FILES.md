# 萌獸鬥技場｜REV02 Release 檔名對照

2026-12-12（台灣時間）。[GitHub Release：四景母帶 REV02](https://github.com/xdxd-lab/beast_fighter/releases/tag/arena-masters-rev02) 目前有 4 張 PNG、12 支 MP4（四景各三條運鏡）。此 Release 標為 **Pre-release**，只存放母帶；檔案雜湊以 Release 頁面的 digest 為準。舊的 `1-0.png` 至 `4-0.png` 已自 Release 移除。

## 四座擂台

| 場景 | 4K 母圖：上傳名 ← 原名 | 原路徑參考 | 俯視下降 | 斜上方回正 |
|---|---|---|---|---|
| 雪山擂台 | [`1.png`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/1.png) ← `snow-arena-stage-3840.png` | [`1-1.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/1-1.mp4) ← `snow-arena-original.mp4` | [`1-2.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/1-2.mp4) ← `snow-arena-aerial.mp4` | [`1-3.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/1-3.mp4) ← `snow-arena-diagonal.mp4` |
| 潮汐玻璃港 | [`2.png`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/2.png) ← `tide-harbor-stage-3840.png` | [`2-1.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/2-1.mp4) ← `tide-harbor-original.mp4` | [`2-2.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/2-2.mp4) ← `tide-harbor-aerial.mp4` | [`2-3.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/2-3.mp4) ← `tide-harbor-diagonal.mp4` |
| 月下竹影戲臺 | [`3.png`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/3.png) ← `bamboo-theater-stage-3840.png` | [`3-1.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/3-1.mp4) ← `bamboo-theater-original.mp4` | [`3-2.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/3-2.mp4) ← `bamboo-theater-aerial.mp4` | [`3-3.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/3-3.mp4) ← `bamboo-theater-diagonal.mp4` |
| 雲階雷鼓台 | [`4.png`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/4.png) ← `thunder-terrace-stage-3840.png` | [`4-1.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/4-1.mp4) ← `thunder-terrace-original.mp4` | [`4-2.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/4-2.mp4) ← `thunder-terrace-aerial.mp4` | [`4-3.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/4-3.mp4) ← `thunder-terrace-diagonal.mp4` |

- **PNG：**四張都是 3840×2256。`1.png`、`2.png`、`4.png` 與 [REV02 校驗紀錄](REV02-VALIDATION.md)一致；`3.png` 是月下竹影戲臺 **rev01** 的 3840 重渲（有「竹影臺」匾額），與 `3-1`～`3-3` 影片同為 rev01，不是 REV02 版竹影底圖。
- **MP4：**12 支都已播放確認：1920×1128、24 fps、54 格、2.25 秒，H.264 yuv420p。`3-1`～`3-3` 為竹影 rev01 影片。
- **遊戲使用的檔案：**v10.7.0 遊戲載入的是本 repo 由母帶重新編碼的 `assets/pilot/`、`assets/arenas/*`（WebP 底圖與 1920／1280 兩級 WebM／MP4，見 [ARENA-ART-REFRESH](../ARENA-ART-REFRESH.md)）；Release 只是母帶，遊戲不會直接下載。

## Release 目前附件 SHA-256

以下抄錄自 GitHub Release 的附件 digest；若與 Release 頁面不同，以 Release 為準。這不是原始無損母帶的雜湊清單。

```text
7086950590de845b7357b6140df99b2a9d18e61977c33de9457f5940bd961d97  1.png
32713612a0272010205541ca1cc68b8495f33d9890799a34a72e7a726fec6ce5  1-1.mp4
0a660986823ac666f4213c4a22e255e68d392599ba73ec22e7d6500512805f71  1-2.mp4
05a93dfb0a6623a1f21ba68dcd69db2be2c5fc4c3ffd8a33291d622018b7efbd  1-3.mp4
5c33d84621db85c4300b079500aa6de05319a97ab7cbd1555dc6203acf47dd3b  2.png
b4c253aa4078c620588f1ab6e9f1423d266def97a42ad89f84bca51f56edb523  2-1.mp4
f709107af2b0aa73ef203e82eb446b55ffad4273e3e88f857a0549454b003d3e  2-2.mp4
82424df0a022798eb849bcb6bd900c35d1a80a1607edc484173bd67eea3156d4  2-3.mp4
32353a9cf9aeec4026303319d0f80abd437fa60bb0a06b722b95116e7efe9ba1  3.png
81f1b576449c280bb1b1b533c2c45482b3a8712a4ecd46fa0c1d649db54cdc01  3-1.mp4
537848ce31a2d284f5c7a1115728326cfa9d9a7e680155eb44c587d72dbd2cad  3-2.mp4
fc29ff3c913c2515d50996840f23a547a1f90e097d36144fa7e9d9de1c1563dd  3-3.mp4
a0e2b50a966996fdf4ca56502a202da0bd6365b08bca79d781191808735f9101  4.png
c380ad3b0b0a879708db731cce1b93c859601c2b81d50945c9af0e7b4d3e6e43  4-1.mp4
c7f429b58ec49a8ebf69a12865bec0b2a62c674f409c77f6809b128ecc348c1f  4-2.mp4
17dffe36d344961bd3bd15cac6a8ed07c5093b33ccc40796963ccd034e004d97  4-3.mp4
```
