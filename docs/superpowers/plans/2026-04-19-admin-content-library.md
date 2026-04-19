# Admin Content Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first working admin content module for the AI mini program, with a unified admin UI that manages the existing `article_hot` and `article_knowledge` collections.

**Architecture:** Add a small shared mapping layer plus a dedicated cloud object to normalize two business collections into one admin-facing content model. The admin frontend then uses that unified service for list and edit flows while keeping the mini-program data shape compatible.

**Tech Stack:** uni-admin, uni-app, uniCloud database, uniCloud cloud object, uni-table, uni-forms, Node test runner

---

### Task 1: Shared Mapping and Test Coverage

**Files:**
- Create: `D:/Documents/HBuilderProjects/AI知识管理系统/tests/shared/ai-admin-content-shared.test.js`
- Create: `D:/Documents/HBuilderProjects/AI知识管理系统/uniCloud-aliyun/cloudfunctions/common/ai-admin-content-shared/index.js`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test')
const assert = require('node:assert/strict')
const {
  buildPayloadByType,
  formatAdminRow
} = require('../../uniCloud-aliyun/cloudfunctions/common/ai-admin-content-shared')

test('buildPayloadByType maps hot and knowledge content into collection payloads', () => {
  const hot = buildPayloadByType({
    type: 'hot',
    title: '热点标题',
    summary: '热点摘要',
    blocks: [{ title: '正文', body: '热点正文' }]
  })

  const knowledge = buildPayloadByType({
    type: 'knowledge',
    title: '知识标题',
    summary: '知识摘要',
    category: '提示词',
    blocks: [{ title: '正文', body: '知识正文' }]
  })

  assert.equal(hot.summary, '热点摘要')
  assert.equal(hot.content, '热点正文')
  assert.equal(knowledge.intro, '知识摘要')
  assert.equal(knowledge.content, '知识正文')
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test "D:\\Documents\\HBuilderProjects\\AI知识管理系统\\tests\\shared\\ai-admin-content-shared.test.js"`

Expected: FAIL with missing module or missing function

- [ ] **Step 3: Write minimal implementation**

Create the shared helper with:

- `COLLECTION_BY_TYPE`
- `buildPayloadByType`
- `formatAdminRow`
- `normalizeBlocks`
- `buildPlainContent`

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test "D:\\Documents\\HBuilderProjects\\AI知识管理系统\\tests\\shared\\ai-admin-content-shared.test.js"`

Expected: PASS

### Task 2: Admin-Side Schemas and Validator

**Files:**
- Create: `D:/Documents/HBuilderProjects/AI知识管理系统/js_sdk/validator/ai-content.js`
- Create: `D:/Documents/HBuilderProjects/AI知识管理系统/uniCloud-aliyun/database/article_hot.schema.json`
- Create: `D:/Documents/HBuilderProjects/AI知识管理系统/uniCloud-aliyun/database/article_knowledge.schema.json`

- [ ] **Step 1: Add validator and enum converter**

Include:

- content type enum
- status enum
- knowledge level enum
- filter helper

- [ ] **Step 2: Add schema files aligned to the existing mini-program collections**

Ensure each schema keeps current frontend fields and adds optional admin-only fields like `sort`, `blocks`, `tags`, `publish_at`, `is_top`.

- [ ] **Step 3: Sanity-check schema JSON**

Run: `Get-Content` on both schema files and confirm valid JSON structure

Expected: valid JSON with expected required fields

### Task 3: Cloud Object for Unified Admin Content

**Files:**
- Create: `D:/Documents/HBuilderProjects/AI知识管理系统/uniCloud-aliyun/cloudfunctions/ai-admin-content-co/index.obj.js`

- [ ] **Step 1: Implement unified list/detail/create/update/delete methods**

Methods:

- `listContent`
- `getContentDetail`
- `createContent`
- `updateContent`
- `deleteContent`

- [ ] **Step 2: Wire the cloud object to the shared helper**

Use the helper to:

- resolve collection name by type
- normalize editor payload
- format list rows

- [ ] **Step 3: Run syntax verification**

Run: `node --check "D:\\Documents\\HBuilderProjects\\AI知识管理系统\\uniCloud-aliyun\\cloudfunctions\\ai-admin-content-co\\index.obj.js"`

Expected: exit code 0

### Task 4: Admin Pages, Routing, and Menu Entry

**Files:**
- Modify: `D:/Documents/HBuilderProjects/AI知识管理系统/admin.config.js`
- Modify: `D:/Documents/HBuilderProjects/AI知识管理系统/pages.json`
- Create: `D:/Documents/HBuilderProjects/AI知识管理系统/pages/content/article/list.vue`
- Create: `D:/Documents/HBuilderProjects/AI知识管理系统/pages/content/article/add.vue`
- Create: `D:/Documents/HBuilderProjects/AI知识管理系统/pages/content/article/edit.vue`
- Create: `D:/Documents/HBuilderProjects/AI知识管理系统/pages/content/article/components/content-editor-form.vue`

- [ ] **Step 1: Add menu entry and routes**

Expose:

- `内容管理`
- `内容列表`
- `新增内容`
- `编辑内容`

- [ ] **Step 2: Build the list page**

Support:

- type/status/recommend/top filters
- keyword search
- unified rows from both collections
- edit and delete actions

- [ ] **Step 3: Build the editor form**

Support:

- common fields
- type-specific fields
- repeatable `blocks`
- save and back actions

- [ ] **Step 4: Build add/edit wrappers**

Add mode:

- empty form

Edit mode:

- load cloud object detail by `id + type`

### Task 5: Verification

**Files:**
- Verify: `D:/Documents/HBuilderProjects/AI知识管理系统/tests/shared/ai-admin-content-shared.test.js`
- Verify: `D:/Documents/HBuilderProjects/AI知识管理系统/uniCloud-aliyun/cloudfunctions/ai-admin-content-co/index.obj.js`

- [ ] **Step 1: Run targeted test**

Run: `node --test "D:\\Documents\\HBuilderProjects\\AI知识管理系统\\tests\\shared\\ai-admin-content-shared.test.js"`

Expected: PASS

- [ ] **Step 2: Run syntax check on the cloud object**

Run: `node --check "D:\\Documents\\HBuilderProjects\\AI知识管理系统\\uniCloud-aliyun\\cloudfunctions\\ai-admin-content-co\\index.obj.js"`

Expected: exit code 0

- [ ] **Step 3: Review requirements against implementation**

Checklist:

- unified admin UI
- still writes to `article_hot` / `article_knowledge`
- list page exists
- add/edit page exists
- menu entry visible

