# Claude / Copilot Quota Widget (Übersicht)

桌面上可拖动的毛玻璃卡片,显示:

- **Claude** —— 套餐徽章(如 `Max 5x`)+ **官方 % 进度条**(`5-hour limit` / `Weekly` / `Sonnet`,
  **和 app 弹窗一字不差**)+ 脚注一行本机实时花费/燃烧率(ccusage)。
  - 官方 % 来自你**已登录的 claude.ai 浏览器会话**(Edge/Chrome),由 `claude_official.py` 取(见 §2/§7)。
- **Copilot** —— Premium requests 的**精确次数**(已用 / 上限)+ 百分比 + 月度重置;
  不限量的 Chat / Completions 显示成 `∞` 小药丸。右上角显示档位徽章(如 `Business`)。

> **为什么走浏览器 cookie ?** 官方 `/api/oauth/usage`(Claude Code 那个)限流坏掉没法轮询。但 **claude.ai 网页 API 是另一套**(自己的预算,不受影响),返回同样的 5h/weekly/sonnet %。它在 Cloudflare 后面,普通 curl 的 TLS 指纹会被拦,所以用 `curl_cffi` 模拟 Chrome 指纹 + 复用浏览器 cookie 鉴权。详见 §7。

文件位置:`~/Library/Application Support/Übersicht/widgets/quota.widget/`

- `quota.sh` — 取数脚本(输出 `{claude:…, copilot:…}` JSON)
- `index.jsx` — Übersicht UI(图标、进度条、拖拽逻辑)

---

## 1. 安装依赖

```bash
brew install --cask ubersicht   # widget runtime
brew install jq gh              # JSON / GitHub CLI
npm i -g ccusage                # Claude 脚注:本机实时花费/燃烧率(本地日志)

# Claude 官方 % 取数(claude.ai 浏览器会话 + 过 Cloudflare)——在 widget 目录建个 venv:
cd ~/Library/Application\ Support/Übersicht/widgets/quota.widget
/opt/homebrew/bin/python3 -m venv .venv
./.venv/bin/pip install curl_cffi
```

并确保你**在 Edge 或 Chrome 里登录了 claude.ai**(脚本复用这个会话的 cookie;默认先试 Edge,可用 `CLAUDE_COOKIE_BROWSER=chrome` 改)。首次运行 macOS 会问"是否允许访问 `Microsoft Edge Safe Storage` 钥匙串",点**始终允许**(读 cookie 解密密钥用)。

---

## 2. 准备凭证

### Claude（自动）

只要你在本机用 Claude Code 登录过,`Claude Code-credentials` 这条 Keychain 就存在,脚本直接读它里面的 OAuth access token,无需额外操作。**Claude Code 客户端会在后台自动续期这个 token**,所以只要你最近开过 Claude Code,它就是新的。

校验:

```bash
security find-generic-password -s 'Claude Code-credentials' -w \
  | jq -r '.claudeAiOauth.accessToken' | head -c 20 ; echo
```

应该看到 `sk-ant-oat01-...`。如果一直过期,去 Claude Code 里 `/login` 重登一次。

### GitHub Copilot

```bash
gh auth login    # 浏览器登录即可,无需任何额外 scope
```

> **不需要 `manage_billing:copilot` 等 billing scope** —— 新实现走的是 `copilot_internal` 接口,普通 gh token 就能调。

校验(用你**实际持有 Copilot 座位**的那个账号):

```bash
gh api /copilot_internal/user | jq '{plan: .copilot_plan, quotas: .quota_snapshots}'
```

应看到 `quota_snapshots`(chat / completions / premium_interactions)和额度数字。

---

## 3. 指定 Copilot 用哪个账号 ⭐

**关键**:你的 Copilot 座位可能挂在**和默认 gh 登录不同的账号**上(例如个人号 vs 公司/EMU 号)。脚本默认用 active 账号,可能取错人。

1. 把持有 Copilot 的账号也加进 gh(gh 支持多账号并存,不影响你现有 git 操作):

   ```bash
   gh auth login    # 用持有 Copilot 座位的那个账号登录
   gh auth token -u <那个账号名>   # 验证能拿到 token(gho_/ghu_ 开头)
   ```

2. 在 `~/.zshenv` 里把它钉死:

   ```bash
   export COPILOT_GH_USER=<那个账号名>     # 例如 alice_acme-corp
   ```

   > 放 `~/.zshenv`(不是 `~/.zshrc`!)—— Übersicht 是 launchd 启动的 GUI 程序,只读 `~/.zshenv`。
   > 改完彻底退出 Übersicht(菜单栏 → Quit)再开一次才生效。

不再需要 `COPILOT_QUOTA` —— 上限(`entitlement`)接口直接返回。

---

## 4. 启动 widget

1. 打开 Übersicht(首次会请求**屏幕录制**权限,给一下 —— 它要把卡片画到桌面层)。
2. 菜单栏 → Übersicht → **Widgets…**,确认 `quota.widget` 已勾选。
3. 菜单栏 → Übersicht → **Refresh All Widgets**。
4. 卡片出现,默认在右上角。

### 移动位置

**鼠标按住卡片任意位置拖动**即可。位置存进 localStorage,刷新 / 重启 Übersicht / 重启 Mac 都记得。
想重置到右上角:清掉记忆即可 —— 菜单栏 Übersicht 的 widget 开发者工具里执行
`localStorage.removeItem('quota.widget.pos')`,或直接拖回去。

### 开机自启

把 Übersicht 加进登录项即可:**系统设置 → 通用 → 登录项**,或 Übersicht Preferences 里的 "Start at Login"。

---

## 5. 自检:脚本输出正常吗

```bash
COPILOT_GH_USER=<你的账号> bash \
  ~/Library/Application\ Support/Übersicht/widgets/quota.widget/quota.sh | jq
```

预期:

```json
{
  "claude": {
    "plan": "Max 5x",
    "official_status": "ok",
    "official_as_of": 1780821398,
    "official": {
      "five_hour":        { "utilization": 26.0, "resets_at": "2026-06-07T09:00:00+00:00" },
      "seven_day":        { "utilization": 19.0, "resets_at": "2026-06-08T17:00:00+00:00" },
      "seven_day_opus":   null,
      "seven_day_sonnet": { "utilization": 0.0, "resets_at": null }
    },
    "live": { "cost": 41.1, "tpm": 173229.8, "remaining_min": 23 }
  },
  "copilot": {
    "plan": "business",
    "reset_date": "2026-07-01",
    "quotas": [
      { "id": "chat",                 "unlimited": true,  "none": false, "entitlement": 0,    "used": 0,    "pct": 0    },
      { "id": "completions",          "unlimited": true,  "none": false, "entitlement": 0,    "used": 0,    "pct": 0    },
      { "id": "premium_interactions", "unlimited": false, "none": false, "entitlement": 6000, "used": 5170, "pct": 86.2 }
    ]
  }
}
```

`official` 为 `null` 时 `official_status` 说明原因(`session_invalid`/`no_venv`/`syncing`),widget 显示提示文字。Copilot 出错以 `{"error":"..."}` 返回。

---

## 6. 常见问题

**Claude 显示 `token expired — relogin Claude Code`**
- Claude Code 的 OAuth access token 约 8 小时失效,客户端会自动 refresh —— 只要最近开过 Claude Code 就是新的。一直过期就去 `/login`。

**Claude 显示 `claude.ai 登录过期 — 在 Edge 重新登录`**(`session_invalid`)
- 浏览器里的 claude.ai 会话过期/失效了。在 **Edge(或 Chrome)里重新打开 claude.ai 登录**即可,下次刷新自动恢复。
- ⚠️ 注意:浏览器**正在运行**时,磁盘里的 cookie 可能是旧快照。若刚登录仍报过期,**完全退出浏览器一次**(`Cmd+Q`)让 cookie 落盘,或换 `CLAUDE_COOKIE_BROWSER`。

**Claude 显示 `缺 .venv/curl_cffi`**(`no_venv`)
- 没建 venv。见 §1 最后那段:在 widget 目录 `python3 -m venv .venv && ./.venv/bin/pip install curl_cffi`。

**Claude 官方 % 卡住不更新 / 一直 `同步中`**
- 多半是钥匙串没放行。手动跑一次看报错:`./.venv/bin/python claude_official.py`;若弹"允许访问 Safe Storage"点始终允许。
- 脚注 `5h block $…`(ccusage 本机花费)不受影响,始终实时。没有它就 `npm i -g ccusage`。

**Claude 显示 `no Claude credentials`**
- 没登录过 Claude Code,或 Keychain service name 不是 `Claude Code-credentials`。

**Copilot 显示 `no quota_snapshots` / 取到的是别的账号**
- 你的 Copilot 座位不在 active gh 账号上。见 §3:加对账号 + 在 `~/.zshenv` 设 `COPILOT_GH_USER`。
- 验证:`gh auth token -u <账号>` 能出 token,且 `gh api /copilot_internal/user` 有 `quota_snapshots`。

**Premium 显示 `none · paid plans only`**
- 该账号是免费版 Copilot,premium request 额度为 0。换成持有付费/Business 座位的账号(§3)。

**进度条颜色**
- ≥70% 橙,≥90% 红;Claude 条用珊瑚色品牌渐变。阈值在 `index.jsx` 的 `fillClass()` 改。

**想换刷新频率**
- `index.jsx` 里 `refreshFrequency`(毫秒),默认 60_000 = 1 分钟。别调太低以免触发限流。

---

## 7. 数据来源说明

- **Claude 官方 % — claude.ai 网页会话(`claude_official.py`):**
  - 端点(和 macOS 菜单栏 App [ClaudeMeter](https://github.com/eddmann/ClaudeMeter) 一致):`GET https://claude.ai/api/organizations` 取 org uuid → `GET …/organizations/{uuid}/usage` 返回 `five_hour`/`seven_day`/`seven_day_sonnet`(`utilization` + `resets_at`),**与 app 完全一致**。
  - **鉴权**:复用浏览器(Edge/Chrome)里已登录的 claude.ai cookie。从 Chromium cookie 库(SQLite)读出,用 macOS 钥匙串里的 `… Safe Storage` 密钥解密(PBKDF2-SHA1 + AES-128-CBC)。
  - **过 Cloudflare**:claude.ai 在 Cloudflare 后面,会按 TLS/JA3 指纹拦普通 curl,所以用 [`curl_cffi`](https://github.com/lexiforest/curl_cffi) 的 `impersonate="chrome"` 模拟浏览器握手,并带上 `cf_clearance` cookie。
  - **为什么不用官方 `/api/oauth/usage`**(Claude Code 那个):已知坏接口,限流极狠没法轮询([claude-code #31637](https://github.com/anthropics/claude-code/issues/31637),Anthropic 关成 "not planned");且你开着 Claude Code 时客户端自己占满该 token 的限流窗口,widget 抢不到。claude.ai 网页 API 是另一套预算,不受影响。
  - **脆弱点**:sessionKey / `cf_clearance` 会过期,过期就在浏览器重登 claude.ai;浏览器运行时磁盘 cookie 可能滞后(`Cmd+Q` 退出可强制落盘)。
  - **脚注实时花费**:ccusage 解析 `~/.claude/projects/**/*.jsonl` 给当前块的 $/燃烧率(本地、零 API)。套餐徽章从 Keychain `rateLimitTier` 推断。
- **GitHub `/copilot_internal/user`** — 编辑器(VSCode / JetBrains)显示额度用的同一个接口。返回 `quota_snapshots`:chat / completions / premium_interactions 的 `entitlement`(上限)、`remaining`(剩余)、`percent_remaining`,外加 `quota_reset_date`。鉴权用普通 gh OAuth token,**无需 billing scope**。

参考:
- [Übersicht](https://tracesof.net/uebersicht/)
