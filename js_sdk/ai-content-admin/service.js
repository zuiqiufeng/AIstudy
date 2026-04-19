const contentAdminCo = uniCloud.importObject('ai-admin-content-co', {
	customUI: true
})

export function listAdminContent(params) {
	return contentAdminCo.listContent(params)
}

export function getAdminContentDetail(params) {
	return contentAdminCo.getContentDetail(params)
}

export function createAdminContent(params) {
	return contentAdminCo.createContent(params)
}

export function updateAdminContent(params) {
	return contentAdminCo.updateContent(params)
}

export function batchUpdateAdminContent(params) {
	return contentAdminCo.batchUpdateContent(params)
}

export function batchDeleteAdminContent(params) {
	return contentAdminCo.batchDeleteContent(params)
}

export function getAdminContentPreview(params) {
	return contentAdminCo.getPreviewContent(params)
}

export function deleteAdminContent(params) {
	return contentAdminCo.deleteContent(params)
}
