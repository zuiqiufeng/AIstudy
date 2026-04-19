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

module.exports = {
	STATUS_ACTIONS,
	getQuickStatusActions
}
