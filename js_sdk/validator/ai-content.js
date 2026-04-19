const validator = {
	type: {
		rules: [{
			required: true,
			errorMessage: '请选择内容类型'
		}, {
			format: 'string'
		}, {
			range: [{
				text: 'AI热点',
				value: 'hot'
			}, {
				text: 'AI知识',
				value: 'knowledge'
			}]
		}],
		label: '内容类型'
	},
	title: {
		rules: [{
			required: true,
			errorMessage: '请输入标题'
		}, {
			minLength: 4,
			maxLength: 80,
			errorMessage: '标题长度在 {minLength} 到 {maxLength} 个字符'
		}],
		label: '标题'
	},
	summary: {
		rules: [{
			required: true,
			errorMessage: '请输入摘要'
		}, {
			minLength: 8,
			maxLength: 200,
			errorMessage: '摘要长度在 {minLength} 到 {maxLength} 个字符'
		}],
		label: '摘要'
	},
	status: {
		rules: [{
			required: true,
			errorMessage: '请选择状态'
		}, {
			range: [{
				text: '草稿',
				value: 'draft'
			}, {
				text: '已发布',
				value: 'published'
			}, {
				text: '已下线',
				value: 'offline'
			}]
		}],
		label: '状态'
	},
	level: {
		rules: [{
			range: [{
				text: '入门',
				value: 'beginner'
			}, {
				text: '进阶',
				value: 'intermediate'
			}, {
				text: '高级',
				value: 'advanced'
			}]
		}],
		label: '难度'
	},
	sort: {
		rules: [{
			format: 'int'
		}],
		label: '排序值'
	},
	read_minutes: {
		rules: [{
			format: 'int'
		}],
		label: '阅读时长'
	},
	source_url: {
		rules: [{
			format: 'string'
		}],
		label: '来源链接'
	}
}

const enumConverter = {
	type_valuetotext: {
		hot: 'AI热点',
		knowledge: 'AI知识'
	},
	status_valuetotext: {
		draft: '草稿',
		published: '已发布',
		offline: '已下线'
	},
	level_valuetotext: {
		beginner: '入门',
		intermediate: '进阶',
		advanced: '高级'
	}
}

function filterToWhere(filter, command) {
	const where = {}
	for (const field in filter) {
		const current = filter[field]
		if (!current) continue
		const { type, value } = current
		switch (type) {
			case 'search':
				if (typeof value === 'string' && value.trim()) {
					where[field] = new RegExp(value.trim(), 'i')
				}
				break
			case 'select':
				if (Array.isArray(value) && value.length) {
					where[field] = command.in(value)
				}
				break
			case 'timestamp':
				if (Array.isArray(value) && value.length === 2) {
					where[field] = command.and([command.gte(value[0]), command.lte(value[1])])
				}
				break
		}
	}
	return where
}

export {
	validator,
	enumConverter,
	filterToWhere
}
