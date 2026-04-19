<template>
	<content-editor-form mode="add" @saved="handleSaved" />
</template>

<script>
import ContentEditorForm from './components/content-editor-form.vue'

export default {
	components: {
		ContentEditorForm
	},
	methods: {
		handleSaved() {
			this.getOpenerEventChannel().emit('refreshData')
			setTimeout(() => uni.navigateBack(), 500)
		}
	}
}
</script>
