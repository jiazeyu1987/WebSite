# Project Error Prevention Memory

- 前端测试不能只看单测和build；还要补live runtime联调验证真实服务合同；证据: 20260523-showroom-release-current-500
- 测试判责先抓真实payload与状态码；不要只靠本地夹具或重组数据猜合同口径；证据: 20260523-showroom-release-current-500
- E2E遇到遮挡或层级异常不要force click掩盖；先记录真实交互状态再提缺陷；证据: 20260523-showroom-home-product-access-check
