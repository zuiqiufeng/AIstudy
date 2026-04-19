const validator = {
	name: {
		rules: [{
			required: true,
			errorMessage: '请输入名称'
		}, {
			minLength: 2,
			maxLength: 30,
			errorMessage: '名称长度在 {minLength} 到 {maxLength} 个字符'
		}],
		label: '名称'
	},
	sort: {
		rules: [{
			format: 'int'
		}],
		label: '排序值'
	},
	status: {
		rules: [{
			range: [{
				text: '启用',
				value: 'enabled'
			}, {
				text: '停用',
				value: 'disabled'
			}]
		}],
		label: '状态'
	},
	description: {
		rules: [{
			maxLength: 120,
			errorMessage: '描述不能超过 {maxLength} 个字符'
		}],
		label: '描述'
	}
}

const enumConverter = {
	status_valuetotext: {
		enabled: '启用',
		disabled: '停用'
	}
}

export {
	validator,
	enumConverter
}
