<template>
	<view class="fix-top-window">
		<view class="uni-header">
			<uni-stat-breadcrumb class="uni-stat-breadcrumb-on-phone" />
			<view class="uni-group toolbar-row">
				<input
					v-model="filters.keyword"
					class="uni-search"
					type="text"
					:placeholder="`搜索${taxonomyLabel}名称或描述`"
					@confirm="search"
				/>
				<uni-data-select
					v-model="filters.status"
					class="toolbar-select"
					:localdata="statusOptions"
					placeholder="状态"
				/>
				<button class="uni-button hide-on-phone" type="default" size="mini" @click="search">搜索</button>
				<button class="uni-button hide-on-phone" type="default" size="mini" @click="resetFilters">重置</button>
				<button class="uni-button" type="primary" size="mini" @click="goAdd">新增{{ taxonomyLabel }}</button>
			</view>
		</view>

		<view class="uni-container">
			<uni-table :loading="loading" border stripe :emptyText="errorMessage || `暂无${taxonomyLabel}`">
				<uni-tr>
					<uni-th align="center">名称</uni-th>
					<uni-th align="center">状态</uni-th>
					<uni-th align="center">排序值</uni-th>
					<uni-th align="center">描述</uni-th>
					<uni-th align="center">更新时间</uni-th>
					<uni-th align="center">操作</uni-th>
				</uni-tr>
				<uni-tr v-for="item in list" :key="item.id">
					<uni-td align="center">{{ item.name }}</uni-td>
					<uni-td align="center">
						<view class="status-cell">
							<uni-tag size="small" :text="statusText(item.status)" :type="item.status === 'enabled' ? 'success' : 'default'" />
							<button
								class="uni-button status-action-button"
								size="mini"
								:type="item.status === 'enabled' ? 'warn' : 'primary'"
								@click="toggleStatus(item)"
							>
								{{ item.status === 'enabled' ? '停用' : '启用' }}
							</button>
						</view>
					</uni-td>
					<uni-td align="center">{{ item.sort }}</uni-td>
					<uni-td align="left">{{ item.description || '-' }}</uni-td>
					<uni-td align="center">{{ formatTime(item.updatedAt) }}</uni-td>
					<uni-td align="center">
						<view class="uni-group">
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
	listAdminCategories,
	updateAdminCategory,
	deleteAdminCategory,
	listAdminTags,
	updateAdminTag,
	deleteAdminTag
} from '@/js_sdk/ai-content-admin/taxonomy-service.js'

const apiByType = {
	category: {
		list: listAdminCategories,
		update: updateAdminCategory,
		remove: deleteAdminCategory,
		label: '分类',
		basePath: '/pages/content/category'
	},
	tag: {
		list: listAdminTags,
		update: updateAdminTag,
		remove: deleteAdminTag,
		label: '标签',
		basePath: '/pages/content/tag'
	}
}

export default {
	props: {
		taxonomyType: {
			type: String,
			default: 'category'
		}
	},
	data() {
		return {
			loading: false,
			errorMessage: '',
			list: [],
			filters: {
				keyword: '',
				status: ''
			},
			pagination: {
				current: 1,
				size: 20,
				total: 0
			},
			statusOptions: [{
				value: 'enabled',
				text: '启用'
			}, {
				value: 'disabled',
				text: '停用'
			}]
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
	onReady() {
		this.loadData()
	},
	methods: {
		statusText(status) {
			return status === 'disabled' ? '停用' : '启用'
		},
		formatTime(value) {
			return value ? this.$formatDate(value) : '-'
		},
		buildQuery() {
			return {
				keyword: this.filters.keyword,
				status: this.filters.status,
				page: this.pagination.current,
				pageSize: this.pagination.size
			}
		},
		async loadData() {
			this.loading = true
			this.errorMessage = ''
			try {
				const result = await this.api.list(this.buildQuery())
				this.list = result.list || []
				this.pagination.total = result.total || 0
			} catch (error) {
				this.errorMessage = error.message || `${this.taxonomyLabel}加载失败`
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
				status: ''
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
		goAdd() {
			uni.navigateTo({
				url: `${this.api.basePath}/add`,
				events: {
					refreshData: () => this.loadData()
				}
			})
		},
		goEdit(item) {
			uni.navigateTo({
				url: `${this.api.basePath}/edit?id=${item.id}`,
				events: {
					refreshData: () => this.loadData()
				}
			})
		},
		async toggleStatus(item) {
			uni.showLoading({
				title: '更新中...',
				mask: true
			})
			try {
				await this.api.update({
					id: item.id,
					name: item.name,
					sort: item.sort,
					description: item.description,
					status: item.status === 'enabled' ? 'disabled' : 'enabled'
				})
				uni.showToast({
					title: '状态已更新',
					icon: 'none'
				})
				this.loadData()
			} catch (error) {
				uni.showModal({
					content: error.message || '状态更新失败',
					showCancel: false
				})
			} finally {
				uni.hideLoading()
			}
		},
		confirmDelete(item) {
			uni.showModal({
				title: `删除${this.taxonomyLabel}`,
				content: `确定删除「${item.name}」吗？`,
				success: async ({ confirm }) => {
					if (!confirm) return
					uni.showLoading({
						title: '删除中...',
						mask: true
					})
					try {
						await this.api.remove({
							id: item.id
						})
						uni.showToast({
							title: '删除成功',
							icon: 'none'
						})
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

.status-cell {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8px;
}

.status-action-button {
	min-width: 68px;
}
</style>
