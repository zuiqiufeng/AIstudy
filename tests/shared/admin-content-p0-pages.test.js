const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

function readProjectFile(relativePath) {
	return fs.readFileSync(path.join(__dirname, '../..', relativePath), 'utf8')
}

test('admin routes and menu expose category, tag, and preview pages for content operations', () => {
	const pagesJson = readProjectFile('pages.json')
	const adminConfig = readProjectFile('admin.config.js')

	assert.match(pagesJson, /"path": "article\/preview"/)
	assert.match(pagesJson, /"path": "category\/list"/)
	assert.match(pagesJson, /"path": "tag\/list"/)
	assert.match(adminConfig, /ai-content-category/)
	assert.match(adminConfig, /ai-content-tag/)
})

test('content list page supports selection, batch actions, and preview entry', () => {
	const source = readProjectFile('pages/content/article/list.vue')

	assert.match(source, /type="selection"/)
	assert.match(source, /batchUpdateSelected/)
	assert.match(source, /batchDeleteSelected/)
	assert.match(source, /goPreview\(item\)/)
	assert.doesNotMatch(source, /require\(/)
	assert.doesNotMatch(source, /from\s+['"]@\/js_sdk\/ai-content-admin\/status\.js['"]/)
	assert.match(source, /const STATUS_ACTIONS =/)
	assert.match(source, /quickStatusActions\(status\)/)
})

test('content editor supports taxonomy options, cover upload, and draft preview', () => {
	const source = readProjectFile('pages/content/article/components/content-editor-form.vue')

	assert.match(source, /loadEnabledOptions/)
	assert.match(source, /uni-file-picker/)
	assert.match(source, /uni-data-checkbox/)
	assert.match(source, /previewCurrent/)
})
