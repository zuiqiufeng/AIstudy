const taxonomyCo = uniCloud.importObject('ai-admin-taxonomy-co', {
	customUI: true
})

function listTaxonomy(type, params = {}) {
	return taxonomyCo.listTaxonomy({
		type,
		...params
	})
}

function getTaxonomyDetail(type, params = {}) {
	return taxonomyCo.getTaxonomyDetail({
		type,
		...params
	})
}

function createTaxonomy(type, params = {}) {
	return taxonomyCo.createTaxonomy({
		type,
		...params
	})
}

function updateTaxonomy(type, params = {}) {
	return taxonomyCo.updateTaxonomy({
		type,
		...params
	})
}

function deleteTaxonomy(type, params = {}) {
	return taxonomyCo.deleteTaxonomy({
		type,
		...params
	})
}

export function listAdminCategories(params) {
	return listTaxonomy('category', params)
}

export function getAdminCategoryDetail(params) {
	return getTaxonomyDetail('category', params)
}

export function createAdminCategory(params) {
	return createTaxonomy('category', params)
}

export function updateAdminCategory(params) {
	return updateTaxonomy('category', params)
}

export function deleteAdminCategory(params) {
	return deleteTaxonomy('category', params)
}

export function listAdminTags(params) {
	return listTaxonomy('tag', params)
}

export function getAdminTagDetail(params) {
	return getTaxonomyDetail('tag', params)
}

export function createAdminTag(params) {
	return createTaxonomy('tag', params)
}

export function updateAdminTag(params) {
	return updateTaxonomy('tag', params)
}

export function deleteAdminTag(params) {
	return deleteTaxonomy('tag', params)
}

export function listEnabledOptions() {
	return taxonomyCo.listEnabledOptions()
}

export function createAdminAsset(params) {
	return taxonomyCo.createAsset(params)
}
