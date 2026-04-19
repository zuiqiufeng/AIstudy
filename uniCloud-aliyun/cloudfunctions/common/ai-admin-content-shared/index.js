const COLLECTION_BY_TYPE = {
	hot: 'article_hot',
	knowledge: 'article_knowledge'
}

const STATUS_OPTIONS = ['draft', 'published', 'offline']
const LEVEL_OPTIONS = ['beginner', 'intermediate', 'advanced']
const BATCH_PATCH_FIELDS = ['status', 'is_recommend', 'is_top']

function ensureArrayStrings(value) {
	if (!Array.isArray(value)) {
		return []
	}
	return value
		.map(item => String(item || '').trim())
		.filter(Boolean)
}

function normalizeBlocks(blocks = []) {
	return (Array.isArray(blocks) ? blocks : [])
		.map((item, index) => ({
			title: String(item && item.title ? item.title : `小节 ${index + 1}`).trim(),
			body: String(item && item.body ? item.body : '').trim(),
			quote: Boolean(item && item.quote)
		}))
		.filter(item => item.title || item.body)
}

function buildPlainContent(blocks = []) {
	return normalizeBlocks(blocks)
		.map(item => item.body)
		.filter(Boolean)
		.join('\n\n')
}

function resolveCollection(type) {
	if (!COLLECTION_BY_TYPE[type]) {
		throw new Error('INVALID_CONTENT_TYPE')
	}
	return COLLECTION_BY_TYPE[type]
}

function buildPayloadByType(input = {}, options = {}) {
	const now = options.now || Date.now()
	const blocks = normalizeBlocks(input.blocks)
	const content = String(input.content || buildPlainContent(blocks)).trim()
	const basePayload = {
		title: String(input.title || '').trim(),
		cover: String(input.cover || '').trim(),
		tags: ensureArrayStrings(input.tags),
		is_recommend: Boolean(input.is_recommend),
		is_top: Boolean(input.is_top),
		sort: Number.isFinite(Number(input.sort)) ? Number(input.sort) : 0,
		status: STATUS_OPTIONS.includes(input.status) ? input.status : 'draft',
		publish_at: input.publish_at || now,
		content,
		blocks,
		view_count: Number.isFinite(Number(input.view_count)) ? Number(input.view_count) : 0,
		favorite_count: Number.isFinite(Number(input.favorite_count)) ? Number(input.favorite_count) : 0,
		updated_at: now
	}

	if (!options.keepCreateTime) {
		basePayload.created_at = input.created_at || now
	}

	if (input.type === 'knowledge') {
		return {
			...basePayload,
			intro: String(input.summary || input.intro || '').trim(),
			category: String(input.category || '').trim(),
			level: LEVEL_OPTIONS.includes(input.level) ? input.level : 'beginner',
			read_minutes: Number.isFinite(Number(input.read_minutes)) ? Number(input.read_minutes) : 5,
			audience: String(input.audience || '').trim()
		}
	}

	return {
		...basePayload,
		summary: String(input.summary || '').trim(),
		source_name: String(input.source_name || '').trim(),
		source_url: String(input.source_url || '').trim()
	}
}

function formatAdminRow(doc = {}, type = 'hot') {
	return {
		id: doc._id || '',
		type,
		title: doc.title || '',
		summary: doc.summary || doc.intro || '',
		status: doc.status || 'draft',
		isTop: Boolean(doc.is_top),
		isRecommend: Boolean(doc.is_recommend),
		sort: Number.isFinite(Number(doc.sort)) ? Number(doc.sort) : 0,
		publishAt: doc.publish_at || 0,
		updatedAt: doc.updated_at || doc.created_at || 0
	}
}

function hydrateEditorRecord(doc = {}, type = 'hot') {
	return {
		id: doc._id || '',
		type,
		title: doc.title || '',
		summary: doc.summary || doc.intro || '',
		cover: doc.cover || '',
		tags: ensureArrayStrings(doc.tags),
		status: doc.status || 'draft',
		publish_at: doc.publish_at || '',
		is_top: Boolean(doc.is_top),
		is_recommend: Boolean(doc.is_recommend),
		sort: Number.isFinite(Number(doc.sort)) ? Number(doc.sort) : 0,
		source_name: doc.source_name || '',
		source_url: doc.source_url || '',
		category: doc.category || '',
		level: doc.level || 'beginner',
		read_minutes: Number.isFinite(Number(doc.read_minutes)) ? Number(doc.read_minutes) : 5,
		audience: doc.audience || '',
		blocks: normalizeBlocks(doc.blocks && doc.blocks.length ? doc.blocks : [{ title: '正文', body: doc.content || '' }])
	}
}

function buildBatchPatch(input = {}, options = {}) {
	const now = options.now || Date.now()
	const patch = {
		updated_at: now
	}

	if (STATUS_OPTIONS.includes(input.status)) {
		patch.status = input.status
	}
	if (typeof input.is_recommend === 'boolean') {
		patch.is_recommend = input.is_recommend
	}
	if (typeof input.is_top === 'boolean') {
		patch.is_top = input.is_top
	}

	return patch
}

function buildPreviewRecord(doc = {}, type = 'hot') {
	const resolvedType = type === 'knowledge' ? 'knowledge' : 'hot'
	const blocks = normalizeBlocks(doc.blocks && doc.blocks.length
		? doc.blocks
		: [{ title: '正文', body: doc.content || '', quote: false }]
	)

	return {
		id: doc._id || doc.id || '',
		type: resolvedType,
		title: doc.title || '',
		summary: resolvedType === 'knowledge'
			? String(doc.summary || doc.intro || '').trim()
			: String(doc.summary || '').trim(),
		cover: String(doc.cover || '').trim(),
		tags: ensureArrayStrings(doc.tags),
		status: STATUS_OPTIONS.includes(doc.status) ? doc.status : 'draft',
		publish_at: doc.publish_at || doc.updated_at || doc.created_at || '',
		category: String(doc.category || '').trim(),
		level: LEVEL_OPTIONS.includes(doc.level) ? doc.level : 'beginner',
		read_minutes: Number.isFinite(Number(doc.read_minutes)) ? Number(doc.read_minutes) : 5,
		audience: String(doc.audience || '').trim(),
		source_name: String(doc.source_name || '').trim(),
		source_url: String(doc.source_url || '').trim(),
		blocks: blocks.length ? blocks : [{ title: '正文', body: '', quote: false }]
	}
}

function compareAdminRows(a, b) {
	if (Number(b.isTop) !== Number(a.isTop)) {
		return Number(b.isTop) - Number(a.isTop)
	}
	if (b.sort !== a.sort) {
		return b.sort - a.sort
	}
	return (b.publishAt || b.updatedAt || 0) - (a.publishAt || a.updatedAt || 0)
}

module.exports = {
	COLLECTION_BY_TYPE,
	STATUS_OPTIONS,
	LEVEL_OPTIONS,
	BATCH_PATCH_FIELDS,
	resolveCollection,
	normalizeBlocks,
	buildPlainContent,
	buildPayloadByType,
	formatAdminRow,
	hydrateEditorRecord,
	buildBatchPatch,
	buildPreviewRecord,
	compareAdminRows
}
