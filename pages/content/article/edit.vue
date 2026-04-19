<template>
	<content-editor-form
		v-if="contentId && contentType"
		mode="edit"
		:content-id="contentId"
		:content-type="contentType"
		@saved="handleSaved"
	/>
</template>

<script>
import ContentEditorForm from './components/content-editor-form.vue'

export default {
	components: {
		ContentEditorForm
	},
	data() {
		return {
			contentId: '',
			contentType: 'hot'
		}
	},
	onLoad(options) {
		this.contentId = options.id || ''
		this.contentType = options.type || 'hot'
	},
	methods: {
		handleSaved() {
			this.getOpenerEventChannel().emit('refreshData')
			setTimeout(() => uni.navigateBack(), 500)
		}
	}
}
</script>
