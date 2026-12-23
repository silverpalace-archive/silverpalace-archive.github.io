# 白银之城 · 破幕档案 (Silver Palace Gacha Dossier)

纯前端《白银之城》（Silver Palace）抽卡记录分析工具，零后端、免安装，所有解析与存储均在浏览器本机完成。

- **在线地址**：https://silverpalace-archive.github.io/

## 快速使用（Windows PC）

1. 本机登录过一次《白银之城》PC 端（无需保持游戏开启）。
2. 打开 **Windows PowerShell**，运行下方命令：
   ```powershell
   $env:SP_WEB_URL="https://silverpalace-archive.github.io/"; $wc=New-Object Net.WebClient; $wc.Encoding=[Text.Encoding]::UTF8; iex $wc.DownloadString("https://silverpalace-archive.github.io/fetch_gacha.ps1")
   ```
3. 脚本会只读本机 `HeSDK` 缓存并直连官方接口拉取全部 5 个卡池（含已关闭的新手池），随后自动打开分析页面完成归档；同时也会在本地导出 JSON 备份并复制导入码到剪贴板。

## 特性

- **开屏总览**：五星平均、UP 平均、不歪率和当前保底一屏看完，每个五星花了多少抽按卡池点击切换，记录多了自动翻页。
- **零后端隐私保护**：仅在用户本机直连官方接口，不安装 HTTPS 根证书、不修改系统代理、不上传任何登录凭证。
- **适配官方保底规则**：限时剧目 100 抽、限时独白 80 抽内必得当期限定，歪了不重置；固定剧目和固定独白 80 抽、首演剧目 50 抽内必得五星。
- **增量去重合并**：基于有序序列重叠对齐算法，无唯一 ID 亦可安全合并多期记录，支持多 UID 切换与 JSON 备份导出。
- **官风双主题与完整图鉴**：默认使用浅色的「白银卷宗」，可一键切换到深色的「暗夜剧场」；内置 22 张官方角色立绘、全角色头像、全动机卡面与 5 大剧目视觉横幅。

## 字体

- 标题字体 `assets/fonts/sp-song.woff2` 是 Noto Serif SC 的子集，按 SIL OFL 1.1 授权（见同目录的 `OFL.txt`）。它只包含界面文字用到的字，改了标题或卡池名以后，缺的字会显示成系统字体，需要重新生成子集。
- 装饰用的英文字体 Cinzel 从 Google Fonts 加载，加载不到时改用系统字体，不影响使用。

## 免责声明

本项目为非官方玩家自制开源工具，游戏角色立绘、动机卡面与场景美术素材版权均归乐元素《白银之城》官方所有。
