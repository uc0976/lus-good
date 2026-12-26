# 有路用（小路的好物分享）：設定教學

網站本身是 `index.html`，商品資料來自 Google 試算表。還沒接上試算表之前，網站會先讀 `data/` 資料夾裡的備份資料，所以第一步上傳完就能看到完整網站。

```
index.html          網站
data/items.csv      備份資料（商品）
data/translations.csv 備份資料（翻譯）
photos/             商品照片
```

---

## 一、把網站放上 GitHub Pages

1. 登入 [GitHub](https://github.com)（沒有帳號就先註冊）。
2. 右上角 **+** → **New repository**。
   - Repository name：例如 `lus-good`
   - 選 **Public**（免費帳號的 GitHub Pages 需要公開的 repository）
   - 按 **Create repository**。
3. 在新的 repository 頁面點 **uploading an existing file**（或 **Add file → Upload files**）。
4. 把這個壓縮檔解開後的**所有檔案和資料夾**（`index.html`、`data`、`photos`、`README.md`）一起拖進去，按 **Commit changes**。
5. 到 **Settings → Pages**：
   - Source 選 **Deploy from a branch**
   - Branch 選 **main**、資料夾選 **/(root)**，按 **Save**。
6. 等 1～2 分鐘，重新整理 Pages 設定頁，上方會出現網址，例如 `https://你的帳號.github.io/lus-good/`。

## 二、把資料匯入 Google 試算表

1. 打開 [Google 雲端硬碟](https://drive.google.com) → **新增 → 檔案上傳**，選 `小路的好物分享-資料.xlsx`。
2. 雙擊上傳好的檔案，選上方的 **用 Google 試算表開啟**。
3. 選單 **檔案 → 儲存為 Google 試算表**。這一步很重要：網站讀不到 .xlsx，只讀得到 Google 試算表格式。之後都編輯這份新的試算表。
4. 右上角 **共用** → 「一般存取權」改成 **知道連結的任何人**，角色是 **檢視者** → **完成**。
5. 看瀏覽器網址列，複製 `/d/` 和 `/edit` 中間那一長串，這就是試算表 ID。例如：
   `https://docs.google.com/spreadsheets/d/`**`1AbCdEfGh...`**`/edit`

> 分頁名稱「商品」「翻譯」不要改，網站靠名稱找資料。

## 三、讓網站改讀試算表

1. 回到 GitHub 的 repository，點 `index.html` → 右上角鉛筆圖示（Edit）。
2. 按 Ctrl+F（Mac 是 Cmd+F）搜尋 `sheetId:""`。
3. 把試算表 ID 貼進引號裡，變成 `sheetId:"1AbCdEfGh..."`。
4. 按 **Commit changes**。等 1～2 分鐘，網站就會改從試算表讀資料。

之後新增或修改商品，只要改試算表就好，不用再動 GitHub。改完大約 1～5 分鐘內網站會更新（Google 有快取）。

## 四、新增照片

1. 在 GitHub 打開 `photos` 資料夾 → **Add file → Upload files** → 上傳照片 → **Commit changes**。
2. 在試算表「照片」欄寫 `photos/檔名.jpg | 圖說`，一行一張。第一張會當上方小圖。
3. 心得裡要放某張照片，就寫 `![圖說](photos/檔名.jpg)`。

建議：檔名用英文和數字（例如 `camera-front.jpg`），照片寬度 1200 px 以下的 JPG，網頁比較快。也可以直接填其他網站的完整圖片網址。

## 五、常見問題

- **網站沒更新**：GitHub 和 Google 都有快取，等幾分鐘後強制重新整理（Ctrl+Shift+R，Mac 是 Cmd+Shift+R）。
- **網站顯示的是舊資料**：通常是試算表沒有設成「知道連結的任何人」，或還是 .xlsx 格式，網站讀不到就會改用 `data/` 裡的備份資料。
- **「購入」被試算表改成日期**：選取那一欄 → **格式 → 數字 → 純文字**，再重新輸入 `2026-11`。（就算變成日期，網站也看得懂。）
- **翻譯沒填**：該語言會自動顯示華語；長文章會在上方註明「尚未翻譯」。
- **想先確認寫法**：試算表的「說明」分頁有每個欄位和 Markdown 的寫法。
- **想讓某個字搜得到某件商品**：在「商品」分頁最後面加一欄，標題打 `關鍵字`。每件商品填想被搜到的詞，用逗號隔開，例如 `迪卡儂, 登山, 玉山, 羊毛`。不填也沒關係。搜尋會比對名稱、品牌、通路和關鍵字，關鍵字不會顯示在頁面上。

## 安全提醒

- 試算表設成「知道連結的任何人都能檢視」，代表拿到連結的人看得到內容，但**只有你的 Google 帳號能編輯**。不要在試算表放私人資料。
- 網站會過濾心得裡的程式碼（例如 `<script>`），避免頁面被弄壞。

## 六、離線寫心得（心得編輯器）

`editor.html` 是給自己用的心得編輯器，沒有網路也能寫，預覽跟網站長得一樣。

**第一次設定（要有網路）**
1. 把 `editor.html`、`sw.js`、`editor.webmanifest`、`editor-icon-180.png`、`editor-icon-192.png`、`editor-icon-512.png` 上傳到 GitHub，跟 `index.html` 放在同一層。
2. 用手機開 `網站網址/editor.html`，等狀態列出現「可離線使用」。
3. 加到主畫面：iPhone 用 Safari 按分享 → **加入主畫面**；Android 用 Chrome 按右上角 ⋮ → **加到主畫面**。

**平常使用**
- 草稿自動存在這支手機，按「草稿」可以切換、新增或刪除。
- 工具列可以插入小標、清單、表格、圖片和 `[輪播]`；「台羅調號」先打字母再按調號（á à â ā a̍ ⁿ o͘）。
- 想預覽輪播，就在「照片欄」貼上跟試算表一樣的照片清單。
- 寫完按「複製」，有網路時貼到試算表的「心得」欄。

**注意**
- 草稿只存在那支手機的瀏覽器裡。清除瀏覽器資料會一起刪掉，重要的草稿可以按「下載這篇 .md」備份。
- 網站改版後，請我重新產生 `editor.html`，預覽才會跟上新樣式。

## 七、外掛與 3D 模型

`index.html` 只負責文章。其他功能都是「外掛」，放在旁邊的檔案，新增功能不用改 `index.html`。

```
plugins.json            外掛清單
plugins/viewer3d.js     外掛：文章裡的「看 3D」按鈕
plugins/viewer3d.html   3D 檢視畫面
models/商品名稱.js       一個商品一個 3D 模型
```

**讓某篇文章出現「看 3D」**
1. 把模型檔上傳到 `models` 資料夾。
2. 在試算表「商品」分頁的 `3D` 欄填 `Y`（檔名跟商品 id 一樣時），或直接填檔名。兩個以上用逗號隔開，例如 `sagami-original-001, sagami-blister`。

**新增外掛**
1. 把新的 `.js` 上傳到 `plugins` 資料夾。
2. 在 `plugins.json` 加一行，注意每行之間要有逗號，最後一行不用：

```
[
  { "file": "viewer3d.js", "on": true },
  { "file": "new-feature.js", "on": true }
]
```

檔名只能用英文、數字、`-` 和 `_`。想暫時關掉某個外掛，把 `true` 改成 `false`。

**外掛的寫法**（給 Claude 或工程師看）

```js
export default function (LU, 設定) {
  LU.on('review', ({ item, root }) => {  // 文章頁畫好之後；列表頁用 'list'
    LU.col(item, '欄名');                 // 讀「商品」分頁的任何一欄
  });
}
```

## 字型

網站全站使用「源流明體 GenRyuMin2 TW」（SIL OFL 1.1，作者 But Ko），放在 `fonts/` 資料夾，已切成小檔：
- `genryu-m-0` / `genryu-b-0`：網站目前用到的字，打開網頁一定會下載
- 其他編號：Big5 常用字，頁面有用到才下載
- 字型裡沒有的字，會改用 Cardo、Noto Serif TC 或系統字型顯示

之後新文章用到很多新字時，可以請 Claude 重新執行 `make_fonts.py` 更新 `fonts/`。
