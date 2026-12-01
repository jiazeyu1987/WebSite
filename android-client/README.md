# 安卓平板离线展厅

应用内置现有展厅页面。第一次联网下载完整发布内容并完成校验后，文档、图片、讲解音频与附件保存在应用持久化目录；以后断网也能重新打开。新版本下载失败时明确提示，已安装版本继续可用。

## 安装与使用

1. 将 `output/YingtaiShowroom-Android-PROD-debug.apk` 复制到平板，允许文件管理器安装此应用。
2. 首次打开时，平板须能访问公司内网 `http://172.30.30.57:8083`。对应展厅为 `yingtai-showroom`，环境为 `PROD`。
3. 保持网络连接、留出足够存储空间，等待完整内容安装成功进入展厅。首次安装失败时会显示错误，可恢复网络后重试。
   2.0.1 起加载页显示文档数量、媒体数量及已准备 MiB；首次内容可能达到约 708 MiB，耗时取决于内网下载速度。媒体数量包含已下载并复用的文件，不需要卸载清除已下载内容。
4. 成功进入后可断开网络。清除应用数据或卸载会删除已下载内容，需要重新下载；普通退出或设备重启不会删除。

Android 8.0（API 26）及以上是最低系统目标，还需 Chromium 108 及以上的 Android System WebView。系统版本较新也可能搭配旧 WebView，应用会检查必要能力并明确报错。已验证的系统为 Android 15 模拟器及 WebView 124；其他系统与 vivo Pad6 Pro 实机仍待验证。

附件内置阅读器支持 PDF、可解码的图片、UTF-8 文本（不超过 2 MiB）和设备支持的视频编码。其他附件格式明确提示不支持；不依赖平板另装阅读器。当前真实 TEST 发布包只有文本附件，因此 PDF、视频及不同设备的解码兼容性尚未完成真实内容验收。

此包使用本机调试证书签名，用于本次安装验证。后续正式分发应确定并保管稳定的正式签名；更换证书通常不能直接覆盖安装。请勿为换包擅自卸载已有应用，以免丢失下载内容。

## 构建

本项目直接使用官方 Android SDK 工具，不需要 Gradle。前置条件为 Node/npm、已安装的项目依赖、JDK，以及 SDK Platform 36、Build Tools 35.0.0；安装验证另需 Platform Tools。

```powershell
npm ci
powershell -NoProfile -ExecutionPolicy Bypass -File android-client/build-apk.ps1 -SdkRoot D:/AndroidBuildTools/sdk -Stage PROD
```

构建脚本将前端资源打入 APK，编译 Java、生成 DEX、规范 ZIP 路径、对齐并签名；签名和清单验证失败会立即停止。签名文件位于 `%LOCALAPPDATA%/YingtaiShowroomBuild/android-debug.keystore`，不进入仓库。

本机模拟器测试包必须显式指定 TEST 和本机服务器：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File android-client/build-apk.ps1 -SdkRoot D:/AndroidBuildTools/sdk -Origin http://10.0.2.2:4186 -Stage TEST
```

默认 HTTP 白名单仅允许正式内网地址、127.0.0.1 和安卓模拟器主机地址 10.0.2.2。更换 HTTP 主机时必须同步修改网络安全配置；HTTPS 可使用有效证书。PROD 不开启 WebView 调试，不在正式服务器执行测试。

## 验证

```powershell
npx vitest run
javac -encoding UTF-8 --release 8 -d output/android-host-tests android-client/src/com/yingtai/showroom/OfflineFiles.java android-client/tests/OfflineFilesTest.java
java -cp output/android-host-tests com.yingtai.showroom.OfflineFilesTest
```

JS 测试中的内存数据只用于单元契约测试。真实内容 E2E 使用本机 TEST 发布包、安卓模拟器和 Playwright；断开内容服务器后执行冷启动、浏览和媒体检查。只读最终校验脚本为 `tests/verify-installed-release.js`，拒绝在 PROD APK 中运行。详细证据与未完成检查见 `doc/tasks/20261124-android-pad-offline/execution-log.md`。
