const test = require('node:test')
const assert = require('node:assert/strict')

const {
	COLLECTION_BY_TYPE,
	buildPayloadByType,
	formatAdminRow
} = require('../../uniCloud-aliyun/cloudfunctions/common/ai-admin-content-shared')

test('buildPayloadByType maps hot and knowledge records into collection-compatible payloads', () => {
	const hot = buildPayloadByType({
		type: 'hot',
		title: '热点标题',
		summary: '热点摘要',
		tags: ['AI', '办公'],
		blocks: [{ title: '正文', body: '热点正文' }],
		status: 'published'
	}, { now: 1000, keepCreateTime: false })

	const knowledge = buildPayloadByType({
		type: 'knowledge',
		title: '知识标题',
		summary: '知识摘要',
		category: '提示词',
		level: 'beginner',
		blocks: [{ title: '正文', body: '知识正文' }],
		status: 'draft'
	}, { now: 2000, keepCreateTime: false })

	assert.equal(COLLECTION_BY_TYPE.hot, 'article_hot')
	assert.equal(COLLECTION_BY_TYPE.knowledge, 'article_knowledge')
	assert.equal(hot.summary, '热点摘要')
	assert.equal(hot.content, '热点正文')
	assert.deepEqual(hot.tags, ['AI', '办公'])
	assert.equal(hot.created_at, 1000)
	assert.equal(knowledge.intro, '知识摘要')
	assert.equal(knowledge.content, '知识正文')
	assert.equal(knowledge.category, '提示词')
	assert.equal(knowledge.level, 'beginner')
	assert.equal(knowledge.created_at, 2000)
})

test('formatAdminRow normalizes collection rows for the unified admin list', () => {
	const row = formatAdminRow({
		_id: 'abc123',
		title: '统一列表标题',
		summary: '一段摘要',
		intro: '',
		status: 'published',
		is_top: true,
		is_recommend: false,
		sort: 80,
		publish_at: 3000,
		updated_at: 4000
	}, 'hot')

	assert.equal(row.id, 'abc123')
	assert.equal(row.type, 'hot')
	assert.equal(row.title, '统一列表标题')
	assert.equal(row.summary, '一段摘要')
	assert.equal(row.status, 'published')
	assert.equal(row.isTop, true)
	assert.equal(row.isRecommend, false)
	assert.equal(row.sort, 80)
	assert.equal(row.updatedAt, 4000)
})
