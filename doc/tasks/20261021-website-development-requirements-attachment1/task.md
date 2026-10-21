# 网站开发合同附件修订

## Task Goal

在用户指定的完整源合同中，将附件1和附件2替换为 Website 网站开发要求，沿用附件结构和样式，篇幅与原文接近。

## Milestones

- [x] 确认源合同结构及网站功能范围。
- [x] 用 OfficeCLI 替换附件1需求表及附件2功能说明。
- [x] 核对正文、金额、附件字数、渲染和文件有效性。
- [x] 覆盖用户指定的源文件并核对文件哈希。

## Expected Verification

正文及原金额保持一致；附件无物流需求；保留五行两列表格和附件2分节结构；DOCX校验和视觉核对通过。

## Current Status

completed

## Verification

- OfficeCLI batch：34项操作全部成功。
- 源合同正文70个节点内容及格式逐项一致，忽略Word自动生成的textId元数据。
- 附件文字从924字调整为969字，约为原文104.9%；不含物流、顺丰、德邦、出库等原需求。
- 保留原报价45000元及优惠价35000元。
- OfficeCLI validate：Validation passed: no errors found.
- 已检查全合同及第7至8页附件渲染，内容可读；保留原表格和标题结构。
- 已覆盖 C:/Users/BJB110/Documents/软件开发服务合同20260626瑛泰(对接物流公司接口)(2).docx；与修订文件SHA256一致。