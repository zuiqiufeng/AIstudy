const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const { getQuickStatusActions } = require('../../js_sdk/ai-content-admin/status')

test('getQuickStatusActions offers explicit shortcuts for the remaining statuses', () => {
	assert.deepEqual(
		getQuickStatusActions('draft').map(item => item.value),
		['published', 'offline']
	)
	assert.deepEqual(
		getQuickStatusActions('published').map(item => item.value),
		['draft', 'offline']
	)
	assert.deepEqual(
		getQuickStatusActions('offline').map(item => item.value),
		['draft', 'published']
	)
})

test('content list page exposes quick status actions from the list view', () => {
	const source = fs.readFileSync(
		path.join(__dirname, '../../pages/content/article/list.vue'),
		'utf8'
	)

	assert.match(source, /quickStatusActions\(item\.status\)/)
	assert.match(source, /quickUpdateStatus\(item,\s*action\.value\)/)
})
