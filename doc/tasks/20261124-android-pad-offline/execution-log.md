# 安卓平板离线版执行记录

## 2026-12-01：按用户要求提交与推送当前实现

- 用户明确要求“提交推送代码”；保存当前实现和待验收状态，不将实机及未完成 E2E 记为通过。
- REGRESSION: `npx vitest run` → PASS，14 文件 / 183 测试。
- REGRESSION: `javac -encoding UTF-8 --release 8 ...OfflineFiles.java ...OfflineFilesTest.java` 及 Java 测试 → PASS，持久化、scope 隔离、哈希完整性、长度完整性、失败更新和路径约束六项通过。
- BUILD: `npm run build` → PASS；`powershell -NoProfile -ExecutionPolicy Bypass -File android-client/build-apk.ps1 -SdkRoot D:/AndroidBuildTools/sdk -Stage PROD` → PASS，API 26/36、版本 2.0.2-offline、v2/v3 签名验证通过；未连接正式服务执行测试。
- 限制：真机完整下载/断网重开、旧安卓覆盖及真实 PDF/视频 E2E 仍待验收。上述限制已在提交前告知用户；本次不扩大测试和发布范围。
- Git 范围：仅安卓代码、共用入口必要接入、相关测试及本任务文档；不提交其他任务脏文件、构建产物或密钥。当前 main 比 origin/main 领先的 30 个已有提交保留原历史，本次正常推送会连同上传，不改写历史。

## 2026-11-30：已批准的 PROD 发布完成

- 用户同意一次性通过正常发布接口明确指定 yingtai-showroom / PROD。首次请求因会话过期返回业务码 401，未发布；刷新后台会话后返回业务码 0，releaseId 为 `20261130T091411Z-5f48303a33fe-70f3eea512e2`。
- 从 APK 配置的 8083 PROD 公开地址核对 current、manifest、product-detail-852：发布号与发布回执一致，manifestHash 为 `7db09d54aacaeb02d32def30bd026fa4a64c2360dae1b492802ecec8961571b1`，产品文档哈希与清单记录一致。两个视频和正确图片仍在，失效记录已移除。
- 按新文档指向的地址读取图片，实收 1116043 字节，与记录一致，SHA-256 与修复前保留的正确图片一致。此次不更换 APK；尚未验证用户设备首次完整下载和断网重开。

## 2026-11-30：确定附件地址冲突，待批准数据修复

- 用户已明确批准保留当前图片、移除旧失效绑定并重新发布正式展厅。
- Playwright 真实登录正式后台 `172.30.30.57:8081`，当前租户芋道源码，产品 852 / INT-129 / product_128 当前 V8、PUBLISHED，无既有草稿。通过基础编辑框删除 3.4 MB 的旧条目、保留两个视频和 1.1 MB 图片，保存后新建 V9 草稿；正常产品发布生成 V10 / revisionId 6192 / PUBLISHED。
- 保存请求附件编号为 9198354889917、9198354889918、9198354889923，旧编号已移除。原有字段值保留；表单额外提交了八个空字段，后端保存结果未保留这些空键。没有直接写库或删除存储文件。
- 通过公司信息页“手动发布展厅”及确认框执行发布，返回成功 `20261130T064312Z-be276b74dfa8-70f3eea512e2`。随后公开 PROD 最终核对失败：仍指向旧发布且包含坏附件。回看浏览器实际发布请求，payload 固定 stage=TEST；源码 CompanyWorkbench.vue releaseScope.stage 也硬编码 TEST。该次操作实际更新的是同服务器 TEST 指针，不是 PROD，不能宣称正式发布完成。
- 当前阻塞：后台没有 PROD 发布选择入口，用户规则要求接口仅作最终校验。本次需用户明确批准一次通过现有发布接口指定 siteKey=yingtai-showroom / stage=PROD 的例外；尚未调用该写接口，也未伪造 UI 或改写请求绕过规则。

- 用户新版截图提供具体 fileId `9198354889919`。追踪为 prepareAttachment，而非 manifest 媒体。
- 只读故障调查：核对当前已发布的 147 个产品详情、67 条附件绑定及 21 个不同文件 URL；没有写操作，没有执行正式服 E2E。
- 唯一大小不符为产品 852 的 `悦纤魔球长图.jpg`：旧 fileId `9198354889919` / displayOrder 3 声明 3566707 字节，新 fileId `9198354889923` / displayOrder 4 声明 1116043 字节，两者 URL 相同。现有 URL 正文为 1116043 字节，和设备实收值相同；可解码 JPEG 790×8479，结尾 FFD9。
- 审计按 URL 只读取一次正文，再对全部绑定分别比较。首次汇总按 URL 末条绑定比较会漏掉旧记录，已纠正汇总方式，最终 67 条绑定仅 1 条大小不符。
- 根因已收敛为发布附件记录与同地址实际文件不一致；尚不能证明两张原图业务内容相同。当前没有取得旧记录所对应的原图，不能自动删记录或改大小。
- 已写 `attachment-repair-plan.md`，提供保留当前图片、仅删除旧失效绑定并正常重新发布的具体方案，以及保留两份时重新上传原图的条件。
- 当前阻塞：用户规则默认不向 IntRuoyi 写数据；正式附件删除及重新发布需用户明确批准。本轮未改 APK，未放宽校验，未提交；真机完整安装仍未通过。

## 2026-11-30：手机文件字节数不符

- 截图确认媒体或附件期望 3566707 字节，实际 1116043。无法仅由该截图断定是传输中断还是源文件错误；不测试 PROD，不放宽校验。
- BDD：首次下载部分文件后失败，用户点击重试同一发布时，已校验文件应保留，仅重新获取缺失媒体；尺寸或哈希不符不得激活。明确标识失败文件，便于重复失败时定位。
- RED：第二个媒体中断后重试，首个媒体被请求两次。GREEN：只保留 releaseId 和 manifestHash 均匹配的暂存发布，避免重复计入空间预算。首文件请求一次、失败文件两次；安卓 runtime / storage 10 项通过。
- 2.0.2 请求原始编码、no-transform 和媒体类型；继续执行完整长度与哈希检查。文件读取或服务器长度异常显示文件编号；复用单位为完整文件，不是单文件的字节续传。
- TEST 覆盖安装通过。通过 Playwright 检查真实页面：普通模拟器链路仍出现 unexpected end of stream；另用 ADB 端口转发隔离模拟器网络后，媒体 product-484-audio-en 明确报 HTTP 500，本机代理记录上游 ECONNRESET。此文件大小不同，不能推断 PROD 根因。未通过本轮完整真实安装，不提交。
- PROD APK versionCode 4 / 2.0.2 通过 v2/v3 签名及清单检查，未在正式服测试。真机重复失败时需按资源编号核对发布文件与传输日志。

## 2026-11-30：手机一直转圈的回归修复

- 用户反馈首次打开一直转圈，已连接公司内网 Wi-Fi；未连接 ADB，尚不能确认手机具体异常。
- 源码确认：加载页面仅有动画，丢弃 runtime 的连接 / 下载 / 校验消息；完整安装约 718 MiB 的本机 TEST 内容也只显示动画，无法区分工作中和卡住。
- BDD: 可见启动状态 → Given 安卓首次启动；When runtime 报告连接或下载状态；Then 加载页显示状态文字、下载说明和进度，错误仍进入明确失败页。
- BDD: 安装进度 → Given 完整安装资源；When 完成每份文档和媒体；Then 报告已准备数量及总数，完成全部校验后才激活。
- 保持现有网页默认加载样式；安卓显式开启可见状态。用户此前已授权沿用当前展厅样式。
- 网络验证依赖：等待手机浏览器访问当前 PROD release 地址的结果；不在正式服务器运行测试。
- 用户截图确认手机可读取 PROD current JSON：194 文档、612 媒体、installBytes=742474873（约 708 MiB）。只能确认该地址可达，不能确认所有媒体下载和应用原生请求成功。
- RED: `npx vitest run src/medical-kiosk.test.js src/android-runtime.test.js -t 'Android installation status|completed document'` → 两项 FAIL：加载页丢弃进度、runtime 未报告文件计数。
- GREEN: 同命令 → 两项 PASS。新增显示状态的内容转义检查也通过；保留原网页 icon-only 默认状态，仅安卓启用文字说明。
- 实现：显示 runtime 当前连接 / 下载 / 校验阶段；按完成文档数和媒体数报告进度与已准备 MiB；完成所有校验才激活的行为不变。版本提升为 versionCode=3 / 2.0.1-offline，同签名可覆盖安装。
- REGRESSION: 全套 182 项中 181 PASS，按钮图标生成用例受 15 秒超时影响 FAIL；随后单独执行 `npx vitest run src/button-control-icons.test.js` → 8 PASS，耗时 14.5 秒。未修改超时或测试预期掩盖该失败，完整并行套件本次不记为全绿。
- 新 TEST 包 `adb install -r` → Success。仅清除本任务模拟器 emulator-5554 的 TEST 应用数据，以真实本机 TEST 内容验证首次启动；没有操作用户手机数据。
- 使用 Playwright 技能与 CLI 操作真实 APK WebView：加载页可见“正在下载资源”及首次完整下载说明；本机 TEST 下载随后报 unexpected end of stream，进入“展厅数据加载失败”，真实“重新加载”按钮可触发重试并再次明确报告同一错误。原生日志为 Http1xStream FixedLengthSource.read / fetchJson 和 installAsset，未绕过字节数或哈希校验。
- 本机 curl 只读最终核查：TEST current、manifest 返回 200；manifest 声明长度和本机读取长度均为 162792。手机及模拟器的所有文件下载成功尚不能由此推断。
- 新版文档 / 媒体动态计数已完成单元验证，真实安装因上述传输失败未走到最终完成；不声称新版完整下载 E2E 通过。此前 2026-11-24 的离线验收仍只代表 2.0.0 当次测试。
- PROD 2.0.1 重新构建及 v2/v3 签名、aapt2 清单验证 PASS；ZIP CRC、资源 STORED 格式与正斜线路径检查 PASS。SHA-256=17D47FB1FDF9F114F29B34544C014A4D898A149910F380C21CECCCB58E4B8154。
- 未访问正式服务器执行测试；继续等待手机新版的具体进度或错误，保留未提交状态。

## 2026-11-24：需求与前置调查

- 用户要求：下载完整内容后断网使用，尽可能兼容更多安卓版本；当前设备 vivo Pad6 Pro。
- 已阅读当前项目 AGENTS.md 与 spec-driven-delivery 技能；前端样式规范路径读取失败，文件不存在。
- 上一项已提交任务 `20261021-contract-revision-comments/task.md` 状态 completed。未更改其他任务文件。
- 已检查 package.json、main.js、medical-kiosk.js、showroom-release-runtime.js、showroom-api.js 及项目离线设计。
- 本机检查结果：Java/Javac 21、Node、npm 可用；PATH 未发现安卓 SDK 管理器、ADB、Gradle；默认 SDK 目录不存在，安卓 SDK 环境变量未设置。
- 本轮仅新增需求及调查文档，没有生产代码变更，没有执行 TDD 或 E2E，未生成 APK，未声称已验证离线或安卓兼容。

## BDD 验收场景（待实现与执行）

- BDD: 首次完整安装 → Given 新安装且设备联网，有真实测试发布包和足够空间；When 下载内容；Then 所有约定文档及媒体校验通过后才显示离线就绪。
- BDD: 断网冷启动 → Given 已完整安装内容；When 断网并彻底退出后重开应用；Then 无需远程请求成功即可进入首页并访问全部已安装展厅和产品。
- BDD: 重启设备 → Given 已完整安装且设备断网；When 重启平板再打开应用；Then 本地内容仍可访问。
- BDD: 离线媒体与附件 → Given 包内所有媒体和附件已校验下载；When 断网切换中英文并打开图片、音频、视频、PDF；Then 内容均读取本地文件，失败明确显示而不跳转远程地址。
- BDD: 首次安装失败 → Given 本地无完整内容；When 下载中断、文件损坏或空间不足；Then 显示具体失败原因，不显示离线就绪，不以不完整内容成功进入展厅。
- BDD: 更新失败 → Given 已存在已验证内容；When 新内容下载或校验失败；Then 原 active 不变、原内容可用，明确显示更新失败原因。
- BDD: 更新成功 → Given 旧内容可用且有新版本；When 新版本完整下载并校验成功；Then 一次性切换版本，中英文、图片和附件不混用版本。
- BDD: 广泛兼容 → Given 最低目标系统及最低 WebView、主流系统、vivo Pad6 Pro；When 安装、联网下载、断网重启并浏览；Then 功能通过，未达到要求的运行环境显示明确错误，不使用隐式兼容 shim。

## 后续执行要求

## 2026-11-24：用户授权继续

- 用户确认：PROD；沿用当前展厅样式。仅将 PROD 配置用于最终安装包，不在正式环境执行测试。
- Android SDK 官方命令行工具已下载至 D:/AndroidBuildTools，SHA-256 与官网一致；安装 SDK 平台、Build Tools、Platform Tools 中。
- BDD: 安卓持久化存储 → Given native 文件存储；When 写入元数据、发布文档与媒体并重新创建 JS 适配器；Then 数据及本地媒体地址仍可读取，作用域不能交叉。
- BDD: 完整离线入口 → Given 安卓本地入口；When 启动；Then 强制完整下载、直接注入 runtime 以避免远程设置阻塞，附件调用安卓阅读器。
- BDD: 离线发布验证 → Given 发布文档包含远程附件；When 激活发布；Then 已发布 assetId/hash 使用本地资产，未纳入 manifest 的外链必须在准备阶段下载并记录，不得宣布虚假离线完成。

后续实际执行证据见下文；此前前置检查结果仅表示调查当时的状态。

## 2026-11-24：实现与 RED / GREEN

- 用户确认平板尚未到货，到货后再做实机验证。
- RED: `npx vitest run src/android-native-bridge.test.js src/android-release-storage.test.js` → 新模块尚不存在，两个测试套件导入失败。
- GREEN: 实现请求关联、错误与超时、native 持久化存储适配器，初始 6 个契约测试通过。测试内存桥仅为单元测试，不作为真实数据验收。
- RED: `npx vitest run src/android-runtime.test.js` → 断网启动先等网络导致 renderCount=0；附件准备失败仍然激活；后续离线轮询抛出错误而不再调度。对应场景逐一失败后实现。
- GREEN: 完整资源模式先呈现已安装内容；激活前完成附件准备；仅处理已持久化并显式报告的同步失败，继续下次检查。三个 runtime 单元测试通过。
- RED: 编译 `OfflineFilesTest.java` → OfflineFiles 尚不存在，4 处 cannot find symbol。
- GREEN: Java 主机真实临时文件测试 → PASS: persistence, scope isolation, hash integrity, length integrity, failed update, path confinement。校验失败不会覆盖原字节，部分文件不激活。
- RED: 原生附件打开回调的旧错误覆盖新操作 → `src/medical-kiosk.test.js` 新用例出现 OLD_OPEN_FAILED。
- GREEN: 只处理当前附件打开序号的错误；新增用例通过。
- BDD: 网页重建时旧请求不能冒充新请求 → Given 旧桥已发送请求；When 创建新桥且旧响应晚到；Then 新桥只接受自己的响应。
- RED: `npx vitest run src/android-native-bridge.test.js` → expected '1' not to be '1'。
- GREEN: 请求 ID 增加随机会话前缀，3 个桥测试通过；原生协议仍以字符串关联。
- BDD: 断网冷启动批量读取 → Given 数百个已安装文件；When 读取已安装发布；Then native 一次返回文档与本地媒体索引，不逐文件跨桥等待。
- RED: `npx vitest run src/android-release-storage.test.js` → 产品文档返回 null。
- GREEN: native readRelease 快照加 JS 当前会话索引；5 个适配器契约测试通过。索引每次读取发布时从真实文件刷新，不是额外数据来源。

## APK 构建故障与修复

- 官方 SDK：Platform 36、Build Tools 35.0.0、Platform Tools；Java/Javac 21。最低 API 26，目标 API 36，无 JNI 架构限制。
- 首次 APK 在模拟器白屏；实际 AssetManager 找不到本地资源。检查 ZIP 发现 Windows aapt2 写入反斜线，路径检查报 APK_ASSET_PATH_INVALID。
- 规范路径后的初步脚本依赖当前 PowerShell 已加载的压缩程序集；无 profile 执行报 ZipArchiveMode 类型缺失，改为显式加载。
- .NET 原地修改 ZIP 导致 Android 解析清单失败；.NET NoCompression 仍为 DEFLATE，安装报 resources.arsc 必须 STORED 并对齐。
- 使用 JDK 标准 ZipOutputStream 重新生成正斜线、STORED 条目，再 zipalign。最终 `adb install -r` → Success；覆盖安装保留已下载内容。
- TEST 构建命令：`powershell -NoProfile -ExecutionPolicy Bypass -File android-client/build-apk.ps1 -SdkRoot D:/AndroidBuildTools/sdk -Origin http://10.0.2.2:4186 -Stage TEST` → PASS。
- PROD 构建命令：`powershell -NoProfile -ExecutionPolicy Bypass -File android-client/build-apk.ps1 -SdkRoot D:/AndroidBuildTools/sdk -Stage PROD` → PASS。v2/v3 签名验证通过；aapt2 badging 确认 minSdk 26 / targetSdk 36。仅构建和静态检查，未连接正式服务测试。
- PROD APK SHA-256：83657825375C32A68A010DA1DD61189B9891E7F2FBF4B81A72A912B0D5CE3C28。

## 本机真实内容与离线 E2E

- 使用本机 TEST 服务，未修改 IntRuoyi 或正式环境。最初 IPv4 代理连接失败，确认 Java 服务仅监听 IPv6 后改用 `[::1]:48081`，没有改用 mock。
- Android 15 x86_64 平板模拟器，WebView 124.0.6367.219，分辨率 2560×1600（CSS 1280×800）。仅 TEST 开启 WebView 调试。
- Playwright CLI 通过 ADB 转发连接真实 APK WebView，首次完整安装真实发布 `20260920T065700Z-cdf9733a057e-a9f4a0972f80`。
- 安装后停止本任务启动的 4186 内容代理，确认无该端口监听；APK 内页面仍由本地资源提供。强制停止应用再打开。
- PASS：离线冷启动显示已安装展柜；更新检查失败明确展示，当前版本仍可浏览。
- PASS：通过真实“下一个展厅”控件进入“心内介植入展柜”；通过真实产品卡进入“一次性使用三通旋塞”详情，图片与说明存在。
- PASS：通过产品附件按钮打开应用内文本阅读器；只读 UI 树确认出现实际文件内容，包含“Tenant: 测试租户”，并非模拟文件。
- Playwright Android 原生按钮操作缺少 Android driver；`npx playwright install android` 下载未完成，停止该依赖步骤。附件返回通过应用生命周期重启完成，未把原生返回按钮验证记为通过。
- PASS：离线点击“播放讲解”，观察真实 HTMLMediaElement currentTime=0.180441、readyState=4；src 为 appassets 本地持久化音频路径，无媒体错误。未替换真实 play 方法行为，只记录其实际元素。
- PASS：真实“语言切换”控件切换为 Cardiac Intervention Implant Showcase，产品名称与讲解文本为英文；截图 `output/android-offline-english.png` 已查看，布局和图片正常。
- 最终只读 native 校验（脚本拒绝 PROD）：state=active、assetInstallState=complete、196 份文档、618 个媒体、753021554 字节（约 718 MiB），所有资源 URL 为本地路径；一个 text/plain 附件。当前页面 16 个图片均完成加载且来自本地域名。
- 注意：本机 TEST 原始产品字段“在售国家 / BU / 适应症”中存在乱码，名称和讲解正常。本轮没有猜测转换或改写源数据，未将这些字段的内容质量记为通过。
- PASS：内容服务器保持关闭，重启 Android 模拟器后重新启动应用；Playwright 确认已保存的英文语言与展柜恢复，最终只读索引仍为 196 文档 / 618 资源 / complete，当前 16 张图片均成功加载。
- PASS：重启后点击英文 Play narration，真实音频 currentTime=0.029349、readyState=4，来源仍是本地文件；通过上一展厅控件返回 Home，英文公司讲解正文可见。
- PASS：重启后通过 Open company detail 打开公司详情，Company Profile、Development History、Park Introduction 等已发布内容可见。

## 回归与尚未执行的验证

- REGRESSION: `npx vitest run` → 14 files / 180 tests PASS（包含 81 个 kiosk 测试）。
- REGRESSION: Java 真实文件测试再次执行 → 六项 PASS。
- REGRESSION: `npm run build` → PASS，现有网页入口仍能构建。
- PROD APK 最终静态检查：ZIP CRC / 正斜线路径 / 内置 index.html / STORED resources.arsc / zipalign 4 字节检查均通过；DEX 包含指定正式服务器及 siteKey。APK 大小 7192102 字节，未访问正式服务器。
- UTF-8 复读：新增 Java、README 及任务文档共 9 个文件读取成功。
- vivo Pad6 Pro、Android 8/10 等其他系统：未执行，用户明确延后实机检查。
- PDF / 视频真实附件播放：未执行，本机真实发布包缺少相应附件；内置实现已编译，不据此宣称 E2E 成功。
- 新发布版本下载中断或哈希损坏的真实发布链：单元 / 文件校验覆盖，尚未通过真实前端发布入口构造并验证更新失败。
- 不提交本轮改动，等待缺失的必要验证；保留 task 状态为待验收。安装包和使用文档可供用户拿到平板后安装验证。
