<template>
	<taxonomy-editor-form taxonomy-type="category" mode="add" @saved="handleSaved" />
</template>

<script>
import TaxonomyEditorForm from '../components/taxonomy-editor-form.vue'

export default {
	components: {
		TaxonomyEditorForm
	},
	methods: {
		handleSaved() {
			this.getOpenerEventChannel().emit('refreshData')
			setTimeout(() => uni.navigateBack(), 500)
		}
	}
}
</script>
