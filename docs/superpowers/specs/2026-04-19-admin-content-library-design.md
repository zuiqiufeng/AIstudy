# 后台内容库设计

## 目标

在 `uni-admin` 基础架子中补一套适配当前小程序业务的内容管理模块，用统一后台界面管理两类内容：

- `AI 热点`
- `AI 知识`

后台界面统一，但底层继续兼容小程序现有的两张业务表：

- `article_hot`
- `article_knowledge`

这样可以先把管理端跑通，而不用立即重写小程序前台的读取逻辑。

## 范围

本轮只做第一阶段 MVP：

- 内容列表页
- 内容新增页
- 内容编辑页
- 顶部或左侧可见的后台菜单入口
- 对 `article_hot` / `article_knowledge` 的统一增删改查封装

本轮不做：

- 分类/标签独立管理页
- 审核流
- 富文本编辑器
- 小程序前台 API 改造

## 数据策略

### 后台统一，底层分表

后台列表和编辑器使用统一字段模型：

- `type`
- `title`
- `summary`
- `cover`
- `tags`
- `status`
- `publish_at`
- `is_top`
- `is_recommend`
- `sort`
- `blocks`

按内容类型写入不同表：

### 热点表 `article_hot`

- 保留现有字段：`title` `summary` `content` `cover` `tags` `source_name` `source_url` `publish_at` `is_recommend` `is_top` `status`
- 新增后台需要但前台兼容的字段：`sort` `blocks`

### 知识表 `article_knowledge`

- 保留现有字段：`title` `intro` `content` `cover` `category` `level` `is_recommend` `status`
- 新增后台需要但前台兼容的字段：`tags` `publish_at` `is_top` `sort` `blocks` `read_minutes` `audience`

## 页面结构

### 内容列表页

筛选：

- 内容类型
- 发布状态
- 是否推荐
- 是否置顶
- 关键词

表格列：

- 标题
- 类型
- 状态
- 推荐
- 置顶
- 排序值
- 发布时间
- 更新时间
- 操作

操作：

- 新增
- 编辑
- 删除
- 快速切换状态

### 内容编辑页

公共字段：

- 内容类型
- 标题
- 摘要
- 封面
- 标签
- 发布状态
- 发布时间
- 是否推荐
- 是否置顶
- 排序值

热点扩展字段：

- 信息来源
- 来源链接

知识扩展字段：

- 分类
- 难度
- 阅读时长
- 适合人群

正文：

- 结构化小节数组 `blocks`
- 每块支持：`title` `body`
- 保存时自动拼接为 `content` 纯文本，保持现有小程序详情页可读

## 技术实现

### 前端

复用 `uni-admin` 现有模式：

- 页面放在 `pages/content/article`
- 列表页走 `uni-table`
- 表单页走 `uni-forms`
- 后台菜单先放到 `admin.config.js` 静态菜单里，确保马上可见

### 云端

增加一个后台专用云对象：

- `ai-admin-content-co`

职责：

- 统一查询两张表并合并成后台列表
- 按 `type` 分发到不同集合
- 统一处理新增、编辑、删除、详情读取
- 统一把结构化 `blocks` 转成当前前台兼容的 `content`

## 兼容性要求

- 不破坏小程序现有 `ai-content-co`
- 不改变前台现有的 `listHotArticles / listKnowledgeArticles / getArticleDetail` 行为
- 新增字段必须对旧前台读取逻辑透明

## 验证

本轮至少验证：

- 纯函数测试：内容 payload 映射与分表策略
- 新云对象 JS 语法检查
- 后台页面代码静态检查级别自查

