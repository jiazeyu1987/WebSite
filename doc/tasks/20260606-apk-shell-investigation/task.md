# APK 壳实现调查

## 任务目标

查看当前 APK 壳相关实现方式，确认仓库内是否存在 Android/APK 壳源码、构建脚本或已产出的 APK，并整理当前可确认的壳边界。

## 里程碑

- [x] M1：确认上一任务状态，创建本任务文档。
- [x] M2：搜索 Website 仓库内 APK、Android、WebView、壳相关源码和文档。
- [x] M3：如 Website 仓库未包含 APK 壳，扩大到关联项目路径做只读定位。
- [x] M4：整理结论、更新执行证据和任务状态。

## 预期验证

- `rg --files -g "*.apk" -g "*android*" -g "*webview*"`
- `rg -n "APK|apk|Android|android|WebView|webview|壳|Win7 native|win7_native|TWA|Capacitor|Cordova|gradle|keystore" -S .`
- 只读检查相关任务文档、启动脚本和构建配置。

## 调查结论

- 当前 Website 仓库 `D:\ProjectPackage\Website` 不包含 Android 工程或 APK 产物；APK 壳位于关联仓库 `D:\ProjectPackage\Website-WindowsClient\android-client`。
- 当前 APK 是原生 Android WebView 壳，不是 Capacitor、Cordova、TWA，也没有把 Website `dist` 或离线 `www` 资源打进 APK。
- 壳入口是 `com.yingtai.showroom.MainActivity`，运行时创建全屏 `WebView`，加载固定地址 `http://172.30.30.57:8083/`，并追加 `client_entry` 查询参数避免复用旧入口。
- Android manifest 只声明 `INTERNET` 权限；应用包名为 `com.yingtai.showroom`，版本 `1/1.0.0`，`minSdk 23`，`targetSdk 35`。
- 明文 HTTP 由 `network_security_config.xml` 只对 `172.30.30.57` 显式放开，`application` 层仍设置 `usesCleartextTraffic="false"`。
- WebView 开启 JavaScript、DOM Storage、Database，并使用自定义 `WebViewClient` 拦截同源资源。
- 壳内置两类运行时处理：缓存同源 `/assets/` 与 `/showroom/assets/` 启动资源到 Android cache；对远端旧 `/assets/index-*.js` runtime 做已知模式补丁，避免旧 CacheStorage/blob 媒体路径在壳内失效。
- 返回键先调用网页 `window.__yingtaiClientGoBack()`，网页未处理时才走 `webView.goBack()`，再退到后台。
- 构建不依赖 Gradle wrapper；`scripts/build-apk.ps1` 使用 D 盘 Android 环境和官方 SDK 工具链 `aapt2`、`javac`、`d8`、`zipalign`、`apksigner` 手工生成 debug APK。
- 当前可安装 APK 与 debug 构建产物一致：`D:\ProjectPackage\Website-WindowsClient\android-client\app\build\outputs\apk\debug\app-debug.apk` 和 `D:\ProjectPackage\Website-WindowsClient\output\AndroidClient\YingtaiShowroomClient.apk` 均为 `29562` 字节，SHA-256 为 `2F1BF22EAD590F207D3ED05E5F0993F7F3E49C58A99E594D321DEB9B4B4CA3CE`。
- 当前输出文件名与 README/构建脚本文档存在差异：文档和脚本记录的是 `YingtaiShowroomClient-debug.apk`，实际输出目录当前存在的是 `YingtaiShowroomClient.apk`。

## 当前状态

completed

## 完成记录

- 只读检查 Website 仓库、关联 `Website-WindowsClient` 仓库和当前 APK 产物。
- `node android-client\tests\static-checks.mjs` 通过。
- `apksigner verify --verbose app-debug.apk` 通过，v1/v2/v3 签名有效。
- `aapt2 dump badging app-debug.apk` 通过，确认包名、版本、权限、label、minSdk 和 targetSdk。
