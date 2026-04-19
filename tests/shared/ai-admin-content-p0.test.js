const test = require('node:test')
const assert = require('node:assert/strict')

const {
	buildBatchPatch,
	buildPreviewRecord
} = require('../../uniCloud-aliyun/cloudfunctions/common/ai-admin-content-shared')

test('buildBatchPatch only keeps supported bulk-operation fields and updates timestamp', () => {
	const patch = buildBatchPatch({
		status: 'published',
		is_recommend: true,
		is_top: false,
		title: 'should-ignore'
	}, { now: 1234 })

	assert.deepEqual(patch, {
		status: 'published',
		is_recommend: true,
		is_top: false,
		updated_at: 1234
	})
})

test('buildPreviewRecord normalizes saved or draft content into a preview-friendly shape', () => {
	const knowledge = buildPreviewRecord({
		type: 'knowledge',
		title: 'AI 知识',
		intro: '知识摘要',
		cover: 'https://cdn.example.com/knowledge.png',
		tags: ['提示词'],
		category: '提示词',
		level: 'beginner',
		read_minutes: 8,
		audience: '职场新人',
		content: '正文内容'
	}, 'knowledge')

	const hot = buildPreviewRecord({
		type: 'hot',
		title: '热点标题',
		summary: '热点摘要',
		source_name: 'OpenAI',
		source_url: 'https://openai.com',
		blocks: [{ title: '正文', body: '热点正文' }]
	}, 'hot')

	assert.equal(knowledge.summary, '知识摘要')
	assert.equal(knowledge.category, '提示词')
	assert.equal(knowledge.read_minutes, 8)
	assert.equal(knowledge.blocks[0].body, '正文内容')
	assert.equal(hot.summary, '热点摘要')
	assert.equal(hot.source_name, 'OpenAI')
	assert.equal(hot.blocks[0].body, '热点正文')
})
