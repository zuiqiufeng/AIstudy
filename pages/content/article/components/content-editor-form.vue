<template>
	<view class="uni-container">
		<uni-forms ref="form" v-model="formData" :rules="rules" validateTrigger="bind" @submit="submit">
			<uni-forms-item name="type" label="内容类型" required>
				<uni-data-select
					v-if="mode === 'add'"
					v-model="formData.type"
					:localdata="typeOptions"
					:clear="false"
					placeholder="请选择内容类型"
				/>
				<view v-else class="readonly-value">{{ typeText(formData.type) }}</view>
			</uni-forms-item>

			<uni-forms-item name="title" label="标题" required>
				<uni-easyinput v-model="formData.title" :clearable="false" placeholder="请输入标题" />
			</uni-forms-item>

			<uni-forms-item name="summary" label="摘要" required>
				<uni-easyinput
					v-model="formData.summary"
					type="textarea"
					:clearable="false"
					placeholder="请输入摘要"
				/>
			</uni-forms-item>

			<uni-forms-item name="cover" label="封面图">
				<uni-file-picker
					v-model="coverFileList"
					return-type="object"
					file-mediatype="image"
					limit="1"
					mode="grid"
					:image-styles="{ width: '240rpx', height: '160rpx' }"
					@success="handleCoverSuccess"
					@delete="handleCoverDelete"
				/>
				<view class="form-link-row">
					<text class="form-tip">上传后会自动回填封面地址，也可以手动填写外链</text>
				</view>
				<uni-easyinput v-model="formData.cover" :clearable="false" placeholder="请输入封面地址" />
			</uni-forms-item>

			<uni-forms-item name="tags" label="标签" class="flex-center-x">
				<view class="taxonomy-field">
					<uni-data-checkbox
						:multiple="true"
						:localdata="tagOptions"
						v-model="formData.tags"
					/>
					<view class="taxonomy-links">
						<text class="link-btn" @click="goTaxonomyList('tag')">管理标签</text>
					</view>
				</view>
			</uni-forms-item>

			<uni-forms-item name="status" label="发布状态" required>
				<uni-data-select
					v-model="formData.status"
					:localdata="statusOptions"
					:clear="false"
					placeholder="请选择状态"
				/>
			</uni-forms-item>

			<uni-forms-item name="publish_at" label="发布时间">
				<uni-datetime-picker v-model="formData.publish_at" type="datetime" return-type="timestamp" />
			</uni-forms-item>

			<uni-forms-item name="sort" label="排序值">
				<uni-easyinput v-model="formData.sort" type="number" :clearable="false" placeholder="值越大越靠前" />
			</uni-forms-item>

			<uni-forms-item name="is_top" label="置顶">
				<switch :checked="formData.is_top" @change="bindBoolean('is_top', $event.detail.value)" />
			</uni-forms-item>

			<uni-forms-item name="is_recommend" label="推荐">
				<switch :checked="formData.is_recommend" @change="bindBoolean('is_recommend', $event.detail.value)" />
			</uni-forms-item>

			<template v-if="formData.type === 'hot'">
				<uni-forms-item name="source_name" label="信息来源">
					<uni-easyinput v-model="formData.source_name" :clearable="false" placeholder="请输入来源名称" />
				</uni-forms-item>
				<uni-forms-item name="source_url" label="来源链接">
					<uni-easyinput v-model="formData.source_url" :clearable="false" placeholder="请输入来源链接" />
				</uni-forms-item>
			</template>

			<template v-else>
				<uni-forms-item name="category" label="分类">
					<view class="taxonomy-field">
						<uni-data-select
							v-model="formData.category"
							:localdata="categoryOptions"
							placeholder="请选择分类"
							:clear="false"
						/>
						<view class="taxonomy-links">
							<text class="link-btn" @click="goTaxonomyList('category')">管理分类</text>
						</view>
					</view>
				</uni-forms-item>
				<uni-forms-item name="level" label="难度">
					<uni-data-select
						v-model="formData.level"
						:localdata="levelOptions"
						:clear="false"
						placeholder="请选择难度"
					/>
				</uni-forms-item>
				<uni-forms-item name="read_minutes" label="阅读时长">
					<uni-easyinput v-model="formData.read_minutes" type="number" :clearable="false" placeholder="分钟数" />
				</uni-forms-item>
				<uni-forms-item name="audience" label="适合人群">
					<uni-easyinput v-model="formData.audience" :clearable="false" placeholder="如：职场新人 / 内容运营" />
				</uni-forms-item>
			</template>

			<view class="block-editor">
				<view class="block-editor__head">
					<text class="block-editor__title">正文小节</text>
					<button class="uni-button" size="mini" type="primary" @click="addBlock">新增小节</button>
				</view>

				<view v-for="(block, index) in formData.blocks" :key="index" class="block-editor__item">
					<view class="block-editor__item-head">
						<text>小节 {{ index + 1 }}</text>
						<button
							class="uni-button"
							size="mini"
							type="warn"
							:disabled="formData.blocks.length === 1"
							@click="removeBlock(index)"
						>
							删除
						</button>
					</view>

					<uni-easyinput
						v-model="block.title"
						:clearable="false"
						class="block-editor__input"
						placeholder="请输入小节标题"
					/>
					<uni-easyinput
						v-model="block.body"
						type="textarea"
						:clearable="false"
						class="block-editor__input"
						placeholder="请输入小节正文"
					/>
				</view>
			</view>

			<view class="uni-button-group">
				<button style="width: 120px;" type="primary" class="uni-button" @click="submitForm">
					{{ mode === 'edit' ? '保存修改' : '创建内容' }}
				</button>
				<button style="width: 120px; margin-left: 15px;" class="uni-button" @click="previewCurrent">
					预览内容
				</button>
				<navigator open-type="navigateBack" style="margin-left: 15px;">
					<button style="width: 100px;" class="uni-button">返回</button>
				</navigator>
			</view>
		</uni-forms>
	</view>
</template>

<script>
import { validator } from '@/js_sdk/validator/ai-content.js'
import {
	createAdminContent,
	getAdminContentDetail,
	updateAdminContent
} from '@/js_sdk/ai-content-admin/service.js'
import {
	listEnabledOptions,
	createAdminAsset
} from '@/js_sdk/ai-content-admin/taxonomy-service.js'

function formatFilePickerValue(url) {
	return url ? {
		name: '',
		extname: '',
		url
	} : {}
}

function createDefaultBlock() {
	return {
		title: '正文',
		body: ''
	}
}

function createDefaultForm(type = 'hot') {
	return {
		type,
		title: '',
		summary: '',
		cover: '',
		tags: [],
		status: 'draft',
		publish_at: Date.now(),
		sort: 0,
		is_top: false,
		is_recommend: false,
		source_name: '',
		source_url: '',
		category: '',
		level: 'beginner',
		read_minutes: 5,
		audience: '',
		blocks: [createDefaultBlock()]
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
		mode: {
			type: String,
			default: 'add'
		},
		contentId: {
			type: String,
			default: ''
		},
		contentType: {
			type: String,
			default: 'hot'
		}
	},
	emits: ['saved'],
	data() {
		return {
			loading: false,
			formData: createDefaultForm(this.contentType || 'hot'),
			coverFileList: {},
			categoryOptions: [],
			tagOptions: [],
			typeOptions: [{
				value: 'hot',
				text: 'AI热点'
			}, {
				value: 'knowledge',
				text: 'AI知识'
			}],
			statusOptions: [{
				value: 'draft',
				text: '草稿'
			}, {
				value: 'published',
				text: '已发布'
			}, {
				value: 'offline',
				text: '已下线'
			}],
			levelOptions: [{
				value: 'beginner',
				text: '入门'
			}, {
				value: 'intermediate',
				text: '进阶'
			}, {
				value: 'advanced',
				text: '高级'
			}],
			rules: {
				...getValidator(['type', 'title', 'summary', 'status', 'level', 'sort', 'read_minutes', 'source_url'])
			}
		}
	},
	created() {
		this.loadEnabledOptions()
		if (this.mode === 'edit') {
			this.loadDetail()
		}
	},
	methods: {
		typeText(value) {
			const current = this.typeOptions.find(item => item.value === value)
			return current ? current.text : value
		},
		bindBoolean(field, value) {
			this.formData[field] = value
		},
		addBlock() {
			this.formData.blocks.push(createDefaultBlock())
		},
		removeBlock(index) {
			if (this.formData.blocks.length === 1) {
				return
			}
			this.formData.blocks.splice(index, 1)
		},
		submitForm() {
			this.$refs.form.submit()
		},
		async loadEnabledOptions() {
			try {
				const result = await listEnabledOptions()
				this.categoryOptions = result.categories || []
				this.tagOptions = result.tags || []
			} catch (error) {
				console.error('loadEnabledOptions failed', error)
			}
		},
		async loadDetail() {
			if (!this.contentId || !this.contentType) {
				return
			}
			this.loading = true
			try {
				const result = await getAdminContentDetail({
					id: this.contentId,
					type: this.contentType
				})
				this.formData = {
					...createDefaultForm(result.type || this.contentType),
					...result,
					tags: Array.isArray(result.tags) ? result.tags : []
				}
				this.coverFileList = formatFilePickerValue(result.cover)
			} catch (error) {
				uni.showModal({
					content: error.message || '内容加载失败',
					showCancel: false
				})
			} finally {
				this.loading = false
			}
		},
		buildBlocks() {
			return (this.formData.blocks || [])
				.map(item => ({
					title: String(item.title || '').trim(),
					body: String(item.body || '').trim()
				}))
				.filter(item => item.title || item.body)
		},
		buildSubmitPayload() {
			const blocks = this.buildBlocks()

			return {
				id: this.contentId,
				type: this.formData.type,
				title: String(this.formData.title || '').trim(),
				summary: String(this.formData.summary || '').trim(),
				cover: String(this.formData.cover || '').trim(),
				tags: Array.isArray(this.formData.tags) ? this.formData.tags.filter(Boolean) : [],
				status: this.formData.status,
				publish_at: this.formData.publish_at || Date.now(),
				sort: Number(this.formData.sort) || 0,
				is_top: Boolean(this.formData.is_top),
				is_recommend: Boolean(this.formData.is_recommend),
				source_name: String(this.formData.source_name || '').trim(),
				source_url: String(this.formData.source_url || '').trim(),
				category: String(this.formData.category || '').trim(),
				level: this.formData.level,
				read_minutes: Number(this.formData.read_minutes) || 5,
				audience: String(this.formData.audience || '').trim(),
				blocks
			}
		},
		async handleCoverSuccess(res) {
			const tempFile = (res.tempFiles && res.tempFiles[0]) || {}
			const fileUrl = (res.tempFilePaths && res.tempFilePaths[0]) || tempFile.url || ''
			this.formData.cover = fileUrl
			this.coverFileList = formatFilePickerValue(fileUrl)

			if (!fileUrl) {
				return
			}

			try {
				await createAdminAsset({
					name: tempFile.name || 'content-cover',
					file_id: tempFile.fileID || '',
					file_url: fileUrl,
					file_type: 'image',
					size: tempFile.size || 0,
					usage: 'content-cover'
				})
				uni.showToast({
					title: '封面上传成功',
					icon: 'none'
				})
			} catch (error) {
				uni.showModal({
					content: error.message || '封面记录失败',
					showCancel: false
				})
			}
		},
		handleCoverDelete() {
			this.formData.cover = ''
			this.coverFileList = {}
		},
		goTaxonomyList(type) {
			uni.navigateTo({
				url: type === 'category' ? '/pages/content/category/list' : '/pages/content/tag/list'
			})
		},
		previewCurrent() {
			const payload = this.buildSubmitPayload()
			uni.navigateTo({
				url: `/pages/content/article/preview?mode=draft&type=${payload.type}`,
				success: (res) => {
					res.eventChannel.emit('previewData', payload)
				}
			})
		},
		async submit(event) {
			const { errors } = event.detail
			if (errors) {
				return
			}
			const payload = this.buildSubmitPayload()
			if (payload.type === 'knowledge' && !payload.category) {
				uni.showModal({
					content: '知识内容请选择分类',
					showCancel: false
				})
				return
			}
			if (!payload.blocks.length || !payload.blocks.some(item => item.body)) {
				uni.showModal({
					content: '请至少填写一个有正文内容的小节',
					showCancel: false
				})
				return
			}
			uni.showLoading({
				title: '提交中...',
				mask: true
			})
			try {
				const result = this.mode === 'edit'
					? await updateAdminContent(payload)
					: await createAdminContent(payload)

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

<style scoped>
::v-deep .uni-forms-item__label {
	width: 96px !important;
}

.readonly-value {
	padding: 10px 0;
	color: #303133;
}

.taxonomy-field {
	width: 100%;
}

.taxonomy-links,
.form-link-row {
	display: flex;
	align-items: center;
	gap: 10px;
	margin-top: 8px;
}

.link-btn {
	font-size: 12px;
	color: #2563eb;
}

.form-tip {
	font-size: 12px;
	color: #6b7280;
}

.block-editor {
	margin-top: 20px;
	padding-top: 8px;
	border-top: 1px solid #ebeef5;
}

.block-editor__head,
.block-editor__item-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
}

.block-editor__title {
	font-size: 15px;
	font-weight: 600;
	color: #303133;
}

.block-editor__item {
	margin-top: 16px;
	padding: 16px;
	border-radius: 12px;
	background: #f8fafc;
	border: 1px solid #ebeef5;
}

.block-editor__input {
	margin-top: 12px;
}
</style>
