<template>
	<taxonomy-editor-form
		v-if="recordId"
		taxonomy-type="category"
		mode="edit"
		:record-id="recordId"
		@saved="handleSaved"
	/>
</template>

<script>
import TaxonomyEditorForm from '../components/taxonomy-editor-form.vue'

export default {
	components: {
		TaxonomyEditorForm
	},
	data() {
		return {
			recordId: ''
		}
	},
	onLoad(options) {
		this.recordId = options.id || ''
	},
	methods: {
		handleSaved() {
			this.getOpenerEventChannel().emit('refreshData')
			setTimeout(() => uni.navigateBack(), 500)
		}
	}
}
</script>
