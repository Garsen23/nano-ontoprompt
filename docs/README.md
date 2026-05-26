# 上传文档模板与说明

本目录用于沉淀 nano-ontoprompt 的上传文档规范，帮助业务用户在上传前先把知识整理成适合 LLM 提取的结构。

## 文件说明

| 文件 | 用途 |
| --- | --- |
| `upload-business-knowledge-template.md` | 业务知识梳理模板。业务用户可复制后填写，再上传到系统。 |
| `upload-document-guide.md` | 上传文档说明书。解释推荐格式、填写规则、质量检查和常见问题。 |
| `nano-ontoprompt-upload-guide.html` | 模板与说明书合并版 HTML，适合直接浏览或打印。 |

## 推荐使用方式

1. 先阅读 `upload-document-guide.md` 或打开 HTML 合并版。
2. 复制 `upload-business-knowledge-template.md`，按实际业务填写。
3. 在系统的本体详情页 `Files` 标签上传填写后的模板文档。
4. 如有供应商清单、指标表、客户表等结构化数据，可补充上传 `.xlsx` 或 `.csv`。
5. 在 `LLM Extract` 标签选择 Prompt 和模型后开始提取。

## 前端入口

前端已将这些文件放入 `frontend/public/docs/`，上传页会提供模板下载和说明书查看入口。

