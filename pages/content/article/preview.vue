<template>
	<view class="preview-page">
		<view class="preview-card preview-card--hero">
			<view class="preview-kicker">{{ preview.type === 'knowledge' ? 'AI知识预览' : 'AI热点预览' }}</view>
			<view class="preview-title">{{ preview.title || '未命名内容' }}</view>
			<view class="preview-summary">{{ preview.summary || '暂无摘要' }}</view>
			<image v-if="preview.cover" class="preview-cover" :src="preview.cover" mode="aspectFill" />
			<view v-if="preview.tags.length" class="preview-tags">
				<text v-for="tag in preview.tags" :key="tag" class="preview-tag">{{ tag }}</text>
			</view>
		</view>

		<view class="preview-card" v-if="preview.type === 'knowledge'">
			<view class="preview-section-title">知识信息</view>
			<view class="preview-meta-row"><text class="preview-meta-label">分类</text><text>{{ preview.category || '-' }}</text></view>
			<view class="preview-meta-row"><text class="preview-meta-label">难度</text><text>{{ levelText(preview.level) }}</text></view>
			<view class="preview-meta-row"><text class="preview-meta-label">阅读时长</text><text>{{ preview.read_minutes || 0 }} 分钟</text></view>
			<view class="preview-meta-row"><text class="preview-meta-label">适合人群</text><text>{{ preview.audience || '-' }}</text></view>
		</view>

		<view class="preview-card" v-else>
			<view class="preview-section-title">热点信息</view>
			<view class="preview-meta-row"><text class="preview-meta-label">来源</text><text>{{ preview.source_name || '-' }}</text></view>
			<view class="preview-meta-row"><text class="preview-meta-label">链接</text><text class="preview-link">{{ preview.source_url || '-' }}</text></view>
		</view>

		<view class="preview-card">
			<view class="preview-section-title">正文预览</view>
			<view v-for="(block, index) in preview.blocks" :key="index" class="preview-block">
				<view class="preview-block__title">{{ block.title || `小节 ${index + 1}` }}</view>
				<view class="preview-block__body">{{ block.body || '暂无正文' }}</view>
			</view>
		</view>
	</view>
</template>

<script>
import { getAdminContentPreview } from '@/js_sdk/ai-content-admin/service.js'
import { normalizeAdminPreviewPayload } from '@/js_sdk/ai-content-admin/preview.js'

function createEmptyPreview() {
	return normalizeAdminPreviewPayload({
		type: 'hot',
		blocks: [{ title: '正文', body: '' }]
	})
}

export default {
	data() {
		return {
			loading: false,
			mode: 'saved',
			contentId: '',
			contentType: 'hot',
			preview: createEmptyPreview()
		}
	},
	onLoad(options) {
		this.mode = options.mode || 'saved'
		this.contentId = options.id || ''
		this.contentType = options.type || 'hot'

		if (this.mode === 'draft') {
			const eventChannel = this.getOpenerEventChannel()
			if (eventChannel && eventChannel.on) {
				eventChannel.on('previewData', (payload) => {
					this.preview = normalizeAdminPreviewPayload(payload, payload.type || this.contentType)
				})
			}
			return
		}

		this.loadSavedPreview()
	},
	methods: {
		levelText(value) {
			if (value === 'advanced') return '高级'
			if (value === 'intermediate') return '进阶'
			return '入门'
		},
		async loadSavedPreview() {
			if (!this.contentId || !this.contentType) {
				return
			}
			this.loading = true
			try {
				const result = await getAdminContentPreview({
					id: this.contentId,
					type: this.contentType
				})
				this.preview = normalizeAdminPreviewPayload(result, result.type || this.contentType)
			} catch (error) {
				uni.showModal({
					content: error.message || '预览加载失败',
					showCancel: false
				})
			} finally {
				this.loading = false
			}
		}
	}
}
</script>

<style scoped>
.preview-page {
	padding: 24px;
	background: #f5f7fb;
	min-height: 100vh;
}

.preview-card {
	margin-bottom: 16px;
	padding: 24px;
	border-radius: 18px;
	background: #ffffff;
	box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
}

.preview-kicker {
	font-size: 12px;
	font-weight: 600;
	letter-spacing: 0.08em;
	color: #2563eb;
}

.preview-title {
	margin-top: 12px;
	font-size: 30px;
	line-height: 1.3;
	font-weight: 700;
	color: #111827;
}

.preview-summary {
	margin-top: 12px;
	font-size: 15px;
	line-height: 1.8;
	color: #4b5563;
}

.preview-cover {
	width: 100%;
	height: 240px;
	margin-top: 20px;
	border-radius: 16px;
	background: #eef2ff;
}

.preview-tags {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	margin-top: 16px;
}

.preview-tag {
	padding: 6px 12px;
	border-radius: 999px;
	background: #eef2ff;
	color: #3730a3;
	font-size: 12px;
	font-weight: 600;
}

.preview-section-title {
	font-size: 18px;
	font-weight: 700;
	color: #111827;
}

.preview-meta-row {
	display: flex;
	justify-content: space-between;
	gap: 12px;
	padding: 12px 0;
	border-bottom: 1px solid #eef2f7;
	font-size: 14px;
	color: #374151;
}

.preview-meta-row:last-child {
	border-bottom: none;
}

.preview-meta-label {
	color: #6b7280;
}

.preview-link {
	max-width: 70%;
	word-break: break-all;
	text-align: right;
}

.preview-block {
	padding: 18px 0;
	border-bottom: 1px solid #eef2f7;
}

.preview-block:last-child {
	border-bottom: none;
	padding-bottom: 0;
}

.preview-block__title {
	font-size: 16px;
	font-weight: 700;
	color: #111827;
}

.preview-block__body {
	margin-top: 10px;
	font-size: 14px;
	line-height: 1.9;
	color: #374151;
	white-space: pre-wrap;
}
</style>
