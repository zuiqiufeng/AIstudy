<template>
	<view class="uni-container">
		<uni-forms ref="form" v-model="formData" :rules="rules" validateTrigger="bind" @submit="submit">
			<uni-forms-item name="name" :label="`${taxonomyLabel}名称`" required>
				<uni-easyinput v-model="formData.name" :clearable="false" :placeholder="`请输入${taxonomyLabel}名称`" />
			</uni-forms-item>
			<uni-forms-item name="sort" label="排序值">
				<uni-easyinput v-model="formData.sort" type="number" :clearable="false" placeholder="值越大越靠前" />
			</uni-forms-item>
			<uni-forms-item name="status" label="状态">
				<uni-data-select v-model="formData.status" :localdata="statusOptions" :clear="false" />
			</uni-forms-item>
			<uni-forms-item name="description" label="描述">
				<uni-easyinput
					v-model="formData.description"
					type="textarea"
					:clearable="false"
					:placeholder="`请输入${taxonomyLabel}描述`"
				/>
			</uni-forms-item>

			<view class="uni-button-group">
				<button style="width: 120px;" type="primary" class="uni-button" @click="submitForm">
					{{ mode === 'edit' ? '保存修改' : `创建${taxonomyLabel}` }}
				</button>
				<navigator open-type="navigateBack" style="margin-left: 15px;">
					<button style="width: 100px;" class="uni-button">返回</button>
				</navigator>
			</view>
		</uni-forms>
	</view>
</template>

<script>
import { validator } from '@/js_sdk/validator/ai-taxonomy.js'
import {
	createAdminCategory,
	getAdminCategoryDetail,
	updateAdminCategory,
	createAdminTag,
	getAdminTagDetail,
	updateAdminTag
} from '@/js_sdk/ai-content-admin/taxonomy-service.js'

const apiByType = {
	category: {
		create: createAdminCategory,
		getDetail: getAdminCategoryDetail,
		update: updateAdminCategory,
		label: '分类'
	},
	tag: {
		create: createAdminTag,
		getDetail: getAdminTagDetail,
		update: updateAdminTag,
		label: '标签'
	}
}

function createDefaultForm() {
	return {
		name: '',
		sort: 0,
		status: 'enabled',
		description: ''
	}
}

function getValidator(fields) {
	const result = {}
	fields.forEach((field) => {
		if (validator[field]) {
			result[field] = validator[field]
		}
	})
	return result
}

export default {
	props: {
		taxonomyType: {
			type: String,
			default: 'category'
		},
		mode: {
			type: String,
			default: 'add'
		},
		recordId: {
			type: String,
			default: ''
		}
	},
	emits: ['saved'],
	data() {
		return {
			formData: createDefaultForm(),
			statusOptions: [{
				value: 'enabled',
				text: '启用'
			}, {
				value: 'disabled',
				text: '停用'
			}],
			rules: {
				...getValidator(['name', 'sort', 'status', 'description'])
			}
		}
	},
	computed: {
		api() {
			return apiByType[this.taxonomyType] || apiByType.category
		},
		taxonomyLabel() {
			return this.api.label
		}
	},
	created() {
		if (this.mode === 'edit' && this.recordId) {
			this.loadDetail()
		}
	},
	methods: {
		submitForm() {
			this.$refs.form.submit()
		},
		async loadDetail() {
			try {
				const result = await this.api.getDetail({
					id: this.recordId
				})
				this.formData = {
					...createDefaultForm(),
					...result
				}
			} catch (error) {
				uni.showModal({
					content: error.message || `${this.taxonomyLabel}加载失败`,
					showCancel: false
				})
			}
		},
		buildPayload() {
			return {
				id: this.recordId,
				name: String(this.formData.name || '').trim(),
				sort: Number(this.formData.sort) || 0,
				status: this.formData.status || 'enabled',
				description: String(this.formData.description || '').trim()
			}
		},
		async submit(event) {
			const { errors } = event.detail
			if (errors) {
				return
			}

			uni.showLoading({
				title: '提交中...',
				mask: true
			})
			try {
				const payload = this.buildPayload()
				const result = this.mode === 'edit'
					? await this.api.update(payload)
					: await this.api.create(payload)
				uni.showToast({
					title: this.mode === 'edit' ? '修改成功' : '创建成功',
					icon: 'none'
				})
				this.$emit('saved', result)
			} catch (error) {
				uni.showModal({
					content: error.message || '提交失败',
					showCancel: false
				})
			} finally {
				uni.hideLoading()
			}
		}
	}
}
</script>
