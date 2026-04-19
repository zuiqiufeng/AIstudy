const COLLECTION_BY_TAXONOMY_TYPE = {
	category: 'ai_content_category',
	tag: 'ai_content_tag',
	asset: 'ai_content_asset'
}

const TAXONOMY_STATUS_OPTIONS = ['enabled', 'disabled']

function normalizeName(value) {
	return String(value || '').trim()
}

function normalizeDescription(value) {
	return String(value || '').trim()
}

function normalizeSlug(value, fallback = '') {
	const input = String(value || '').trim()
	if (input) {
		return input
			.toLowerCase()
			.replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
			.replace(/^-+|-+$/g, '')
	}
	return normalizeName(fallback)
}

function resolveTaxonomyCollection(type) {
	if (!COLLECTION_BY_TAXONOMY_TYPE[type]) {
		throw new Error('INVALID_TAXONOMY_TYPE')
	}
	return COLLECTION_BY_TAXONOMY_TYPE[type]
}

function normalizeTaxonomyPayload(type, input = {}, options = {}) {
	const now = options.now || Date.now()
	const payload = {
		name: normalizeName(input.name),
		slug: normalizeSlug(input.slug, input.name),
		sort: Number.isFinite(Number(input.sort)) ? Number(input.sort) : 0,
		status: TAXONOMY_STATUS_OPTIONS.includes(input.status) ? input.status : 'enabled',
		description: normalizeDescription(input.description),
		updated_at: now
	}

	if (!options.keepCreateTime) {
		payload.created_at = input.created_at || now
	}

	return payload
}

function formatTaxonomyRow(type, doc = {}) {
	return {
		id: doc._id || '',
		type,
		name: normalizeName(doc.name),
		slug: normalizeSlug(doc.slug, doc.name),
		sort: Number.isFinite(Number(doc.sort)) ? Number(doc.sort) : 0,
		status: TAXONOMY_STATUS_OPTIONS.includes(doc.status) ? doc.status : 'enabled',
		description: normalizeDescription(doc.description),
		createdAt: doc.created_at || 0,
		updatedAt: doc.updated_at || doc.created_at || 0
	}
}

function compareTaxonomyRows(a, b) {
	if (b.sort !== a.sort) {
		return b.sort - a.sort
	}
	return (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)
}

function buildTaxonomyOption(input = {}) {
	const name = normalizeName(input.name || input.text || input.value)
	return {
		value: name,
		text: name,
		disabled: input.status === 'disabled'
	}
}

function buildAssetPayload(input = {}, options = {}) {
	const now = options.now || Date.now()
	return {
		name: normalizeName(input.name),
		file_id: String(input.file_id || '').trim(),
		file_url: String(input.file_url || '').trim(),
		file_type: String(input.file_type || 'image').trim(),
		size: Number.isFinite(Number(input.size)) ? Number(input.size) : 0,
		usage: String(input.usage || 'content-cover').trim(),
		updated_at: now,
		created_at: input.created_at || now
	}
}

module.exports = {
	COLLECTION_BY_TAXONOMY_TYPE,
	TAXONOMY_STATUS_OPTIONS,
	resolveTaxonomyCollection,
	normalizeTaxonomyPayload,
	formatTaxonomyRow,
	compareTaxonomyRows,
	buildTaxonomyOption,
	buildAssetPayload
}
