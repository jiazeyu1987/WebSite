# APK 壳实现调查执行记录

CHECK: 上一任务状态 -> PASS，`doc/tasks/20260606-product-card-attachment-gold-border/task.md` 当前状态为 `completed`。

CHECK: Website 仓库 APK 文件搜索 -> PASS，`rg --files -g "*.apk" -g "*android*" -g "*webview*"` 未在 `D:\ProjectPackage\Website` 找到 APK 或 Android 工程。

CHECK: Website 仓库壳关键字搜索 -> PASS，Website 侧只有 Win7 native 命令、桌面 WebView 记录和旧 Android WebView 任务引用，没有当前 APK 壳源码。

CHECK: 关联项目定位 -> PASS，找到 Android 工程 `D:\ProjectPackage\Website-WindowsClient\android-client`，包含 `AndroidManifest.xml`、`MainActivity.java`、`app/build.gradle`、`scripts/build-apk.ps1` 和当前 APK 产物。

CHECK: Android manifest -> PASS，包名 `com.yingtai.showroom`，版本 `1/1.0.0`，只声明 `android.permission.INTERNET`，入口 Activity 为 `.MainActivity`，`launchMode="singleTask"`。

CHECK: MainActivity 壳实现 -> PASS，原生 `Activity` 创建 `WebView` 并加载 `http://172.30.30.57:8083/`；开启 JS/DOM Storage/Database；拦截同源资源缓存；按已知模式补丁远端旧 runtime；返回键先调用 `window.__yingtaiClientGoBack()`。

CHECK: APK 内容检查 -> PASS，`app-debug.apk` 包内只有 `AndroidManifest.xml`、`classes.dex`、图标、`network_security_config.xml`、resources 和签名文件，无打包的 Website 静态站点资源。

CHECK: `node android-client\tests\static-checks.mjs` -> PASS，现有静态校验确认 URL、WebView、网络安全配置、D 盘工具链、脚本补丁和启动资源缓存关键点。

CHECK: `apksigner verify --verbose android-client\app\build\outputs\apk\debug\app-debug.apk` -> PASS，v1/v2/v3 签名有效，签名者数量 1。

CHECK: `aapt2 dump badging android-client\app\build\outputs\apk\debug\app-debug.apk` -> PASS，包名 `com.yingtai.showroom`，versionCode `1`，versionName `1.0.0`，label `瑛泰展厅`，minSdk `23`，targetSdk `35`，权限 `INTERNET`。

CHECK: 当前 APK hash 对齐 -> PASS，`android-client\app\build\outputs\apk\debug\app-debug.apk` 与 `output\AndroidClient\YingtaiShowroomClient.apk` 均为 `29562` 字节，SHA-256 均为 `2F1BF22EAD590F207D3ED05E5F0993F7F3E49C58A99E594D321DEB9B4B4CA3CE`。

CHECK: 输出文件名差异 -> PASS，README 和构建脚本记录 `output\AndroidClient\YingtaiShowroomClient-debug.apk`，但当前输出目录实际存在 `output\AndroidClient\YingtaiShowroomClient.apk`。

CLOSEOUT: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260606-apk-shell-investigation --mode preview` -> PASS，无删除候选、无阻塞、无警告。
