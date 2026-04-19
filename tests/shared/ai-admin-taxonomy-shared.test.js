const test = require('node:test')
const assert = require('node:assert/strict')

const {
	COLLECTION_BY_TAXONOMY_TYPE,
	normalizeTaxonomyPayload,
	formatTaxonomyRow,
	buildTaxonomyOption,
	buildAssetPayload
} = require('../../uniCloud-aliyun/cloudfunctions/common/ai-admin-taxonomy-shared')

test('normalizeTaxonomyPayload normalizes category and tag records for admin CRUD', () => {
	const category = normalizeTaxonomyPayload('category', {
		name: 'AI 办公',
		sort: '12',
		status: 'enabled',
		description: '办公提效分类'
	}, { now: 1000, keepCreateTime: false })

	const tag = normalizeTaxonomyPayload('tag', {
		name: 'ClaudeCode',
		sort: 5,
		status: 'disabled',
		description: '开发工具标签'
	}, { now: 2000, keepCreateTime: false })

	assert.equal(COLLECTION_BY_TAXONOMY_TYPE.category, 'ai_content_category')
	assert.equal(COLLECTION_BY_TAXONOMY_TYPE.tag, 'ai_content_tag')
	assert.equal(category.name, 'AI 办公')
	assert.equal(category.sort, 12)
	assert.equal(category.status, 'enabled')
	assert.equal(category.created_at, 1000)
	assert.equal(tag.name, 'ClaudeCode')
	assert.equal(tag.sort, 5)
	assert.equal(tag.status, 'disabled')
	assert.equal(tag.created_at, 2000)
})

test('formatTaxonomyRow and buildTaxonomyOption provide list and selector shapes', () => {
	const row = formatTaxonomyRow('tag', {
		_id: 'tag-1',
		name: '提示词',
		sort: 9,
		status: 'enabled',
		description: '高频标签',
		updated_at: 3000,
		created_at: 2000
	})
	const option = buildTaxonomyOption(row)

	assert.equal(row.id, 'tag-1')
	assert.equal(row.type, 'tag')
	assert.equal(row.name, '提示词')
	assert.equal(row.sort, 9)
	assert.equal(option.value, '提示词')
	assert.equal(option.text, '提示词')
})

test('buildAssetPayload normalizes uploaded cover metadata for later reuse', () => {
	const payload = buildAssetPayload({
		name: 'cover.png',
		file_id: 'cloud://cover-1',
		file_url: 'https://cdn.example.com/cover.png',
		file_type: 'image',
		size: 1024,
		usage: 'content-cover'
	}, { now: 4000 })

	assert.equal(payload.name, 'cover.png')
	assert.equal(payload.file_id, 'cloud://cover-1')
	assert.equal(payload.file_url, 'https://cdn.example.com/cover.png')
	assert.equal(payload.file_type, 'image')
	assert.equal(payload.size, 1024)
	assert.equal(payload.usage, 'content-cover')
	assert.equal(payload.created_at, 4000)
	assert.equal(payload.updated_at, 4000)
})
