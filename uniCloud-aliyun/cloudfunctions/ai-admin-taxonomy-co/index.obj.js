const db = uniCloud.database()
const {
	resolveTaxonomyCollection,
	normalizeTaxonomyPayload,
	formatTaxonomyRow,
	compareTaxonomyRows,
	buildTaxonomyOption,
	buildAssetPayload
} = require('ai-admin-taxonomy-shared')

const collections = {
	category: db.collection('ai_content_category'),
	tag: db.collection('ai_content_tag'),
	asset: db.collection('ai_content_asset')
}

function matchesFilter(row, filters = {}) {
	const keyword = String(filters.keyword || '').trim().toLowerCase()

	if (filters.status && row.status !== filters.status) {
		return false
	}
	if (!keyword) {
		return true
	}
	return `${row.name} ${row.description}`.toLowerCase().includes(keyword)
}

async function queryTaxonomyRows(type) {
	const { data } = await collections[type]
		.orderBy('updated_at', 'desc')
		.limit(200)
		.get()

	return (data || []).map(item => formatTaxonomyRow(type, item))
}

module.exports = {
	async listTaxonomy({
		type = '',
		keyword = '',
		status = '',
		page = 1,
		pageSize = 20
	} = {}) {
		const collectionType = type === 'category' ? 'category' : 'tag'
		const rows = await queryTaxonomyRows(collectionType)
		const filtered = rows
			.filter(item => matchesFilter(item, { keyword, status }))
			.sort(compareTaxonomyRows)

		const current = Math.max(Number(page) || 1, 1)
		const size = Math.max(Number(pageSize) || 20, 1)
		const start = (current - 1) * size

		return {
			list: filtered.slice(start, start + size),
			total: filtered.length,
			page: current,
			pageSize: size
		}
	},

	async getTaxonomyDetail({ id, type } = {}) {
		if (!id || !type) {
			throw new Error('TAXONOMY_ID_AND_TYPE_REQUIRED')
		}
		const collection = db.collection(resolveTaxonomyCollection(type))
		const res = await collection.doc(id).get()
		const record = res.data && res.data[0]
		if (!record) {
			throw new Error('TAXONOMY_NOT_FOUND')
		}
		return formatTaxonomyRow(type, record)
	},

	async createTaxonomy(payload = {}) {
		if (!payload.type) {
			throw new Error('TAXONOMY_TYPE_REQUIRED')
		}
		const record = normalizeTaxonomyPayload(payload.type, payload, {
			now: Date.now(),
			keepCreateTime: false
		})
		const res = await db.collection(resolveTaxonomyCollection(payload.type)).add(record)
		return {
			id: res.id,
			type: payload.type
		}
	},

	async updateTaxonomy(payload = {}) {
		if (!payload.id || !payload.type) {
			throw new Error('TAXONOMY_ID_AND_TYPE_REQUIRED')
		}
		const collection = db.collection(resolveTaxonomyCollection(payload.type))
		const existed = await collection.doc(payload.id).get()
		const record = existed.data && existed.data[0]
		if (!record) {
			throw new Error('TAXONOMY_NOT_FOUND')
		}
		const updatePayload = normalizeTaxonomyPayload(payload.type, {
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

	async deleteTaxonomy({ id, type } = {}) {
		if (!id || !type) {
			throw new Error('TAXONOMY_ID_AND_TYPE_REQUIRED')
		}
		await db.collection(resolveTaxonomyCollection(type)).doc(id).remove()
		return {
			id,
			type
		}
	},

	async listEnabledOptions() {
		const [categories, tags] = await Promise.all([
			queryTaxonomyRows('category'),
			queryTaxonomyRows('tag')
		])

		return {
			categories: categories
				.filter(item => item.status === 'enabled')
				.map(buildTaxonomyOption),
			tags: tags
				.filter(item => item.status === 'enabled')
				.map(buildTaxonomyOption)
		}
	},

	async createAsset(payload = {}) {
		const record = buildAssetPayload(payload, {
			now: Date.now()
		})
		const res = await collections.asset.add(record)
		return {
			id: res.id,
			file_url: record.file_url,
			file_id: record.file_id
		}
	}
}
