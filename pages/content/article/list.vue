<template>
	<view class="fix-top-window">
		<view class="uni-header">
			<uni-stat-breadcrumb class="uni-stat-breadcrumb-on-phone" />
			<view class="uni-group toolbar-row">
				<input
					v-model="filters.keyword"
					class="uni-search"
					type="text"
					placeholder="搜索标题或摘要"
					@confirm="search"
				/>
				<uni-data-select v-model="filters.type" class="toolbar-select" :localdata="typeOptions" placeholder="内容类型" />
				<uni-data-select v-model="filters.status" class="toolbar-select" :localdata="statusOptions" placeholder="发布状态" />
				<uni-data-select v-model="filters.isTop" class="toolbar-select" :localdata="flagOptions" placeholder="置顶状态" />
				<uni-data-select v-model="filters.isRecommend" class="toolbar-select" :localdata="flagOptions" placeholder="推荐状态" />
				<button class="uni-button hide-on-phone" type="default" size="mini" @click="search">搜索</button>
				<button class="uni-button hide-on-phone" type="default" size="mini" @click="resetFilters">重置</button>
				<button class="uni-button" type="primary" size="mini" @click="goAdd">新增内容</button>
				<button class="uni-button" type="primary" size="mini" :disabled="!selectedIndexs.length" @click="batchUpdateSelected({ status: 'published' }, '批量发布')">批量发布</button>
				<button class="uni-button" type="warn" size="mini" :disabled="!selectedIndexs.length" @click="batchUpdateSelected({ status: 'offline' }, '批量下线')">批量下线</button>
				<button class="uni-button" type="primary" size="mini" :disabled="!selectedIndexs.length" @click="batchUpdateSelected({ is_recommend: true }, '批量推荐')">批量推荐</button>
				<button class="uni-button" type="default" size="mini" :disabled="!selectedIndexs.length" @click="batchUpdateSelected({ is_recommend: false }, '取消推荐')">取消推荐</button>
				<button class="uni-button" type="primary" size="mini" :disabled="!selectedIndexs.length" @click="batchUpdateSelected({ is_top: true }, '批量置顶')">批量置顶</button>
				<button class="uni-button" type="default" size="mini" :disabled="!selectedIndexs.length" @click="batchUpdateSelected({ is_top: false }, '取消置顶')">取消置顶</button>
				<button class="uni-button" type="warn" size="mini" :disabled="!selectedIndexs.length" @click="batchDeleteSelected">批量删除</button>
			</view>
		</view>

		<view class="uni-container">
			<uni-table
				ref="table"
				:loading="loading"
				border
				stripe
				type="selection"
				:emptyText="errorMessage || '暂无内容'"
				@selection-change="selectionChange"
			>
				<uni-tr>
					<uni-th align="center">标题</uni-th>
					<uni-th align="center">类型</uni-th>
					<uni-th align="center">状态</uni-th>
					<uni-th align="center">推荐</uni-th>
					<uni-th align="center">置顶</uni-th>
					<uni-th align="center">排序值</uni-th>
					<uni-th align="center">发布时间</uni-th>
					<uni-th align="center">更新时间</uni-th>
					<uni-th align="center">操作</uni-th>
				</uni-tr>
				<uni-tr v-for="item in list" :key="`${item.type}-${item.id}`">
					<uni-td align="left">
						<view class="content-title">{{ item.title }}</view>
						<view class="content-summary">{{ item.summary || '暂无摘要' }}</view>
					</uni-td>
					<uni-td align="center">{{ typeText(item.type) }}</uni-td>
					<uni-td align="center">
						<view class="status-cell">
							<uni-tag size="small" :text="statusText(item.status)" :type="statusTagType(item.status)" />
							<view class="status-actions">
								<button
									v-for="action in quickStatusActions(item.status)"
									:key="action.value"
									class="uni-button status-action-button"
									size="mini"
									:type="action.buttonType"
									:disabled="rowUpdatingKey === `${item.type}-${item.id}`"
									@click="quickUpdateStatus(item, action.value)"
								>
									{{ action.text }}
								</button>
							</view>
						</view>
					</uni-td>
					<uni-td align="center">
						<view class="status-cell">
							<text>{{ item.isRecommend ? '是' : '否' }}</text>
							<button
								class="uni-button status-action-button"
								size="mini"
								:type="item.isRecommend ? 'default' : 'primary'"
								:disabled="rowUpdatingKey === `${item.type}-${item.id}`"
								@click="quickToggleFlag(item, 'is_recommend')"
							>
								{{ item.isRecommend ? '取消推荐' : '设为推荐' }}
							</button>
						</view>
					</uni-td>
					<uni-td align="center">
						<view class="status-cell">
							<text>{{ item.isTop ? '是' : '否' }}</text>
							<button
								class="uni-button status-action-button"
								size="mini"
								:type="item.isTop ? 'default' : 'primary'"
								:disabled="rowUpdatingKey === `${item.type}-${item.id}`"
								@click="quickToggleFlag(item, 'is_top')"
							>
								{{ item.isTop ? '取消置顶' : '设为置顶' }}
							</button>
						</view>
					</uni-td>
					<uni-td align="center">{{ item.sort }}</uni-td>
					<uni-td align="center">{{ formatTime(item.publishAt) }}</uni-td>
					<uni-td align="center">{{ formatTime(item.updatedAt) }}</uni-td>
					<uni-td align="center">
						<view class="uni-group">
							<button class="uni-button" size="mini" type="default" @click="goPreview(item)">预览</button>
							<button class="uni-button" size="mini" type="primary" @click="goEdit(item)">编辑</button>
							<button class="uni-button" size="mini" type="warn" @click="confirmDelete(item)">删除</button>
						</view>
					</uni-td>
				</uni-tr>
			</uni-table>

			<view class="uni-pagination-box">
				<uni-pagination
					show-icon
					show-page-size
					:page-size="pagination.size"
					:total="pagination.total"
					v-model="pagination.current"
					@change="onPageChanged"
					@pageSizeChange="changeSize"
				/>
			</view>
		</view>

		<!-- #ifndef H5 -->
		<fix-window />
		<!-- #endif -->
	</view>
</template>

<script>
import {
	deleteAdminContent,
	listAdminContent,
	updateAdminContent,
	batchUpdateAdminContent,
	batchDeleteAdminContent
} from '@/js_sdk/ai-content-admin/service.js'

const STATUS_ACTIONS = {
	draft: [{
		value: 'published',
		text: '发布',
		buttonType: 'primary'
	}, {
		value: 'offline',
		text: '下线',
		buttonType: 'warn'
	}],
	published: [{
		value: 'draft',
		text: '转草稿',
		buttonType: 'default'
	}, {
		value: 'offline',
		text: '下线',
		buttonType: 'warn'
	}],
	offline: [{
		value: 'draft',
		text: '转草稿',
		buttonType: 'default'
	}, {
		value: 'published',
		text: '重新发布',
		buttonType: 'primary'
	}]
}

function getQuickStatusActions(status) {
	const actions = STATUS_ACTIONS[status]
	if (!actions) {
		return []
	}
	return actions.map(item => ({ ...item }))
}

export default {
	data() {
		return {
			loading: false,
			errorMessage: '',
			list: [],
			selectedIndexs: [],
			rowUpdatingKey: '',
			filters: {
				keyword: '',
				type: '',
				status: '',
				isTop: '',
				isRecommend: ''
			},
			pagination: {
				current: 1,
				size: 20,
				total: 0
			},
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
			flagOptions: [{
				value: '1',
				text: '是'
			}, {
				value: '0',
				text: '否'
			}]
		}
	},
	onReady() {
		this.loadData()
	},
	methods: {
		typeText(value) {
			const current = this.typeOptions.find(item => item.value === value)
			return current ? current.text : value
		},
		statusText(value) {
			const current = this.statusOptions.find(item => item.value === value)
			return current ? current.text : value
		},
		statusTagType(value) {
			if (value === 'published') return 'success'
			if (value === 'offline') return 'warning'
			return 'default'
		},
		quickStatusActions(status) {
			return getQuickStatusActions(status)
		},
		formatTime(value) {
			return value ? this.$formatDate(value) : '-'
		},
		buildQuery() {
			return {
				...this.filters,
				page: this.pagination.current,
				pageSize: this.pagination.size
			}
		},
		async loadData() {
			this.loading = true
			this.errorMessage = ''
			try {
				const result = await listAdminContent(this.buildQuery())
				this.list = result.list || []
				this.pagination.total = result.total || 0
			} catch (error) {
				this.errorMessage = error.message || '内容加载失败'
			} finally {
				this.loading = false
			}
		},
		search() {
			this.pagination.current = 1
			this.loadData()
		},
		resetFilters() {
			this.filters = {
				keyword: '',
				type: '',
				status: '',
				isTop: '',
				isRecommend: ''
			}
			this.pagination.current = 1
			this.loadData()
		},
		changeSize(size) {
			this.pagination.size = size
			this.pagination.current = 1
			this.loadData()
		},
		onPageChanged(event) {
			this.pagination.current = event.current
			this.loadData()
		},
		selectionChange(event) {
			this.selectedIndexs = event.detail.index || []
		},
		selectedItems() {
			return this.selectedIndexs.map(index => {
				const current = this.list[index] || {}
				return {
					id: current.id,
					type: current.type
				}
			}).filter(item => item.id && item.type)
		},
		clearSelection() {
			this.selectedIndexs = []
			if (this.$refs.table && this.$refs.table.clearSelection) {
				this.$refs.table.clearSelection()
			}
		},
		goAdd() {
			uni.navigateTo({
				url: './add',
				events: {
					refreshData: () => this.loadData()
				}
			})
		},
		goEdit(item) {
			uni.navigateTo({
				url: `./edit?id=${item.id}&type=${item.type}`,
				events: {
					refreshData: () => this.loadData()
				}
			})
		},
		goPreview(item) {
			uni.navigateTo({
				url: `./preview?id=${item.id}&type=${item.type}`
			})
		},
		async quickUpdateStatus(item, status) {
			const rowKey = `${item.type}-${item.id}`
			this.rowUpdatingKey = rowKey
			uni.showLoading({
				title: '更新中...',
				mask: true
			})
			try {
				await updateAdminContent({
					id: item.id,
					type: item.type,
					status
				})
				uni.showToast({
					title: `已更新为${this.statusText(status)}`,
					icon: 'none'
				})
				this.clearSelection()
				this.loadData()
			} catch (error) {
				uni.showModal({
					content: error.message || '状态更新失败',
					showCancel: false
				})
			} finally {
				this.rowUpdatingKey = ''
				uni.hideLoading()
			}
		},
		async quickToggleFlag(item, field) {
			const rowKey = `${item.type}-${item.id}`
			this.rowUpdatingKey = rowKey
			uni.showLoading({
				title: '更新中...',
				mask: true
			})
			try {
				await updateAdminContent({
					id: item.id,
					type: item.type,
					[field]: !item[field === 'is_top' ? 'isTop' : 'isRecommend']
				})
				uni.showToast({
					title: '操作成功',
					icon: 'none'
				})
				this.clearSelection()
				this.loadData()
			} catch (error) {
				uni.showModal({
					content: error.message || '操作失败',
					showCancel: false
				})
			} finally {
				this.rowUpdatingKey = ''
				uni.hideLoading()
			}
		},
		async batchUpdateSelected(patch, actionText = '批量更新') {
			const items = this.selectedItems()
			if (!items.length) {
				return
			}
			uni.showLoading({
				title: '处理中...',
				mask: true
			})
			try {
				await batchUpdateAdminContent({
					items,
					patch
				})
				uni.showToast({
					title: `${actionText}成功`,
					icon: 'none'
				})
				this.clearSelection()
				this.loadData()
			} catch (error) {
				uni.showModal({
					content: error.message || `${actionText}失败`,
					showCancel: false
				})
			} finally {
				uni.hideLoading()
			}
		},
		batchDeleteSelected() {
			const items = this.selectedItems()
			if (!items.length) {
				return
			}
			uni.showModal({
				title: '批量删除',
				content: `确定删除选中的 ${items.length} 条内容吗？`,
				success: async ({ confirm }) => {
					if (!confirm) return
					uni.showLoading({
						title: '删除中...',
						mask: true
					})
					try {
						await batchDeleteAdminContent({
							items
						})
						uni.showToast({
							title: '删除成功',
							icon: 'none'
						})
						this.clearSelection()
						this.loadData()
					} catch (error) {
						uni.showModal({
							content: error.message || '删除失败',
							showCancel: false
						})
					} finally {
						uni.hideLoading()
					}
				}
			})
		},
		confirmDelete(item) {
			uni.showModal({
				title: '确认删除',
				content: `确定删除《${item.title}》吗？`,
				success: async ({ confirm }) => {
					if (!confirm) return
					uni.showLoading({
						title: '删除中...',
						mask: true
					})
					try {
						await deleteAdminContent({
							id: item.id,
							type: item.type
						})
						uni.showToast({
							title: '删除成功',
							icon: 'none'
						})
						this.clearSelection()
						this.loadData()
					} catch (error) {
						uni.showModal({
							content: error.message || '删除失败',
							showCancel: false
						})
					} finally {
						uni.hideLoading()
					}
				}
			})
		}
	}
}
</script>

<style scoped>
.toolbar-row {
	flex-wrap: wrap;
	gap: 8px;
}

.toolbar-select {
	min-width: 120px;
}

.content-title {
	font-weight: 600;
	color: #303133;
}

.content-summary {
	margin-top: 6px;
	font-size: 12px;
	line-height: 1.6;
	color: #909399;
}

.status-cell {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8px;
}

.status-actions {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: 6px;
}

.status-action-button {
	min-width: 68px;
}
</style>
