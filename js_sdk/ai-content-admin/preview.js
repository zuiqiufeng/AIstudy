function normalizePreviewBlocks(blocks = [], content = '') {
	const normalized = (Array.isArray(blocks) ? blocks : [])
		.map((item, index) => ({
			title: String(item && item.title ? item.title : `小节 ${index + 1}`).trim(),
			body: String(item && item.body ? item.body : '').trim(),
			quote: Boolean(item && item.quote)
		}))
		.filter(item => item.title || item.body)

	if (normalized.length) {
		return normalized
	}

	return [{
		title: '正文',
		body: String(content || '').trim(),
		quote: false
	}]
}

function normalizeAdminPreviewPayload(input = {}, type = '') {
	const resolvedType = type || input.type || 'hot'

	return {
		id: input.id || '',
		type: resolvedType,
		title: String(input.title || '').trim(),
		summary: String(input.summary || input.intro || '').trim(),
		cover: String(input.cover || '').trim(),
		tags: Array.isArray(input.tags) ? input.tags.filter(Boolean) : [],
		status: input.status || 'draft',
		publish_at: input.publish_at || '',
		category: String(input.category || '').trim(),
		level: String(input.level || '').trim(),
		read_minutes: Number(input.read_minutes) || 0,
		audience: String(input.audience || '').trim(),
		source_name: String(input.source_name || '').trim(),
		source_url: String(input.source_url || '').trim(),
		blocks: normalizePreviewBlocks(input.blocks, input.content)
	}
}

export {
	normalizeAdminPreviewPayload
}
