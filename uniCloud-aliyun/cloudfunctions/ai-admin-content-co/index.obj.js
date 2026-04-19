const db = uniCloud.database()
const {
	resolveCollection,
	buildPayloadByType,
	formatAdminRow,
	hydrateEditorRecord,
	compareAdminRows,
	buildBatchPatch,
	buildPreviewRecord
} = require('ai-admin-content-shared')

const collections = {
	hot: db.collection('article_hot'),
	knowledge: db.collection('article_knowledge')
}

function pickTypes(type) {
	if (type === 'hot' || type === 'knowledge') {
		return [type]
	}
	return ['hot', 'knowledge']
}

function matchesFilter(row, filters = {}) {
	const keyword = String(filters.keyword || '').trim().toLowerCase()

	if (filters.status && row.status !== filters.status) {
		return false
	}
	if (filters.isTop !== '' && filters.isTop !== undefined && Boolean(Number(filters.isTop)) !== row.isTop) {
		return false
	}
	if (filters.isRecommend !== '' && filters.isRecommend !== undefined && Boolean(Number(filters.isRecommend)) !== row.isRecommend) {
		return false
	}
	if (!keyword) {
		return true
	}
	return `${row.title} ${row.summary}`.toLowerCase().includes(keyword)
}

function normalizeItems(items = []) {
	return (Array.isArray(items) ? items : [])
		.map(item => ({
			id: item && item.id ? String(item.id) : '',
			type: item && item.type ? String(item.type) : ''
		}))
		.filter(item => item.id && (item.type === 'hot' || item.type === 'knowledge'))
}

async function queryCollectionRows(type) {
	const { data } = await collections[type]
		.orderBy('updated_at', 'desc')
		.limit(200)
		.get()

	return (data || []).map(item => formatAdminRow(item, type))
}

module.exports = {
	async listContent({
		type = '',
		status = '',
		keyword = '',
		isTop = '',
		isRecommend = '',
		page = 1,
		pageSize = 20
	} = {}) {
		const types = pickTypes(type)
		const buckets = await Promise.all(types.map(item => queryCollectionRows(item)))
		const merged = buckets.flat()
			.filter(item => matchesFilter(item, { status, keyword, isTop, isRecommend }))
			.sort(compareAdminRows)

		const current = Math.max(Number(page) || 1, 1)
		const size = Math.max(Number(pageSize) || 20, 1)
		const start = (current - 1) * size

		return {
			list: merged.slice(start, start + size),
			total: merged.length,
			page: current,
			pageSize: size
		}
	},

	async getContentDetail({ id, type } = {}) {
		if (!id || !type) {
			throw new Error('CONTENT_ID_AND_TYPE_REQUIRED')
		}
		const collectionName = resolveCollection(type)
		const collection = db.collection(collectionName)
		const res = await collection.doc(id).get()
		const record = res.data && res.data[0]
		if (!record) {
			throw new Error('CONTENT_NOT_FOUND')
		}
		return hydrateEditorRecord(record, type)
	},

	async createContent(payload = {}) {
		if (!payload.type) {
			throw new Error('CONTENT_TYPE_REQUIRED')
		}
		const collectionName = resolveCollection(payload.type)
		const record = buildPayloadByType(payload, {
			now: Date.now(),
			keepCreateTime: false
		})
		const res = await db.collection(collectionName).add(record)
		return {
			id: res.id,
			type: payload.type
		}
	},

	async updateContent(payload = {}) {
		if (!payload.id || !payload.type) {
			throw new Error('CONTENT_ID_AND_TYPE_REQUIRED')
		}
		const collectionName = resolveCollection(payload.type)
		const collection = db.collection(collectionName)
		const existed = await collection.doc(payload.id).get()
		const record = existed.data && existed.data[0]
		if (!record) {
			throw new Error('CONTENT_NOT_FOUND')
		}
		const updatePayload = buildPayloadByType({
			...record,
			...payload
		}, {
			now: Date.now(),
			keepCreateTime: true
		})
		await collection.doc(payload.id).update(updatePayload)
		return {
			id: payload.id,
			type: payload.type
		}
	},

	async batchUpdateContent({ items = [], patch = {} } = {}) {
		const records = normalizeItems(items)
		if (!records.length) {
			throw new Error('CONTENT_ITEMS_REQUIRED')
		}
		const updatePayload = buildBatchPatch(patch, {
			now: Date.now()
		})
		if (Object.keys(updatePayload).length <= 1) {
			throw new Error('CONTENT_BATCH_PATCH_REQUIRED')
		}

		await Promise.all(records.map(item => {
			const collectionName = resolveCollection(item.type)
			return db.collection(collectionName).doc(item.id).update(updatePayload)
		}))

		return {
			updated: records.length
		}
	},

	async batchDeleteContent({ items = [] } = {}) {
		const records = normalizeItems(items)
		if (!records.length) {
			throw new Error('CONTENT_ITEMS_REQUIRED')
		}

		await Promise.all(records.map(item => {
			const collectionName = resolveCollection(item.type)
			return db.collection(collectionName).doc(item.id).remove()
		}))

		return {
			deleted: records.length
		}
	},

	async getPreviewContent({ id, type } = {}) {
		if (!id || !type) {
			throw new Error('CONTENT_ID_AND_TYPE_REQUIRED')
		}
		const collectionName = resolveCollection(type)
		const res = await db.collection(collectionName).doc(id).get()
		const record = res.data && res.data[0]
		if (!record) {
			throw new Error('CONTENT_NOT_FOUND')
		}
		return buildPreviewRecord(record, type)
	},

	async deleteContent({ id, type } = {}) {
		if (!id || !type) {
			throw new Error('CONTENT_ID_AND_TYPE_REQUIRED')
		}
		const collectionName = resolveCollection(type)
		await db.collection(collectionName).doc(id).remove()
		return {
			id,
			type
		}
	}
}
