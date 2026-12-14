// Run: node tests/cjt188-protocol.cjs — synthetic data only, no device logs.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const window = { registerProtocol() {} }
const context = vm.createContext({ window, Uint8Array, document: { getElementById() { return null } } })
for (const file of ['parse-view', 'cjt188-protocol']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/' + file + '.js'), 'utf8'), context)
const parse = window.cjt188ParseFrame
const find = window.cjt188FindFrame
const byteMap = window.cjt188ByteMap
const hex = s => Uint8Array.from(s.split(' ').map(x => parseInt(x, 16)))
const seal = bytes => Uint8Array.from([...bytes, bytes.reduce((sum, b) => (sum + b) & 255, 0), 0x16])
const ack = seal(hex('68 10 12 34 56 78 90 12 34 83 03 81 0A 01'))
const read = seal([...hex('68 10 12 34 56 78 90 12 34 81 16 90 1F 02'),
	...hex('01 00 00 00 29 02 00 00 00 29 00 00 00 00 00 00 00 00 03')])
const write = seal(hex('68 10 12 34 56 78 90 12 34 95 03 A0 18 03'))
const request = window.cjt188BuildDownFrame({ cmd: 3, addr: 'AA AA AA AA AA AA AA', seq: 1 })

// 下发按表号填写, 组帧时倒成地址域的低字节在前; 普通与超声共用; 全 A 广播; 新表号同规则
for (const build of [window.cjt188BuildDownFrame, window.skUltrasonicBuildDownFrame]) {
	const f = build({ cmd: 3, addr: '07060504030201', seq: 1, preamble: false })
	assert.deepEqual(Array.from(f.slice(2, 9)), [1, 2, 3, 4, 5, 6, 7])
	assert.equal(window.cjt188LogView(parse(f)).subject.value, '07060504030201')
	assert.deepEqual(Array.from(build({ cmd: 3, addr: '0706 0504 0302 01', preamble: false }).slice(2, 9)), [1, 2, 3, 4, 5, 6, 7])
	for (const b of ['AA AA AA AA AA AA AA', 'aaaaaaaaaaaaaa']) assert.ok(Array.from(build({ cmd: 3, addr: b, preamble: false }).slice(2, 9)).every(x => x === 0xaa))
	for (const bad of ['', '0102030405060', '010203040506070', '0102030405060A', null]) assert.throws(() => build({ cmd: 3, addr: bad }), /14 位数字/)
}
{
	const w = window.cjt188BuildDownFrame({ cmd: 0x15, addr: 'AAAAAAAAAAAAAA', newAddr: '07060504030201', preamble: false })
	assert.deepEqual(Array.from(w.slice(14, 21)), [1, 2, 3, 4, 5, 6, 7])
	assert.match(parse(w).decoded, /新表号 = 01020304050607 \(表号=07060504030201\)/)
	assert.throws(() => window.cjt188BuildDownFrame({ cmd: 0x15, addr: 'AAAAAAAAAAAAAA', newAddr: 'AAAAAAAAAAAAAA' }), /广播/)
}

// 写底度字段以 10L 为单位，不得悄悄舍入或截断超范围值。
for (const build of [window.cjt188BuildDownFrame, window.skUltrasonicBuildDownFrame]) {
	const degreeFrame = value => build({ cmd: 0x16, addr: 'AA AA AA AA AA AA AA', degreeM3: value, preamble: false })
	for (const [value, expected] of [
		['0', '00 00 00 00'], ['0.01', '01 00 00 00'],
		['12.34', '34 12 00 00'], ['12.3400', '34 12 00 00'],
		[12.34, '34 12 00 00'], ['0.29', '29 00 00 00'],
		['999999.99', '99 99 99 99'],
	]) {
		assert.deepEqual(Array.from(degreeFrame(value).slice(14, 18)), Array.from(hex(expected)), String(value))
	}
	for (const value of ['12.345', '12.344', '0.001']) assert.throws(() => degreeFrame(value), /两位小数|0\.01/)
	for (const value of ['', ' ', '-1', '12.34abc', 'NaN', 'Infinity', NaN, Infinity, null, undefined]) assert.throws(() => degreeFrame(value))
	assert.throws(() => degreeFrame('1000000'), /最大|范围|999999\.99/)
}

for (const frame of [request, ack, read, write]) {
	const expected = parse(frame)
	assert.equal(expected.ok, true)
	for (const prefix of [[], [0xfe], [0xfe, 0xfe, 0xfe]]) {
		const input = Uint8Array.from([...prefix, ...frame, 0x68, 0x10])
		const result = parse(input)
		assert.equal(result.ok, true)
		assert.deepEqual(result.fields, expected.fields)
		assert.equal(result.decoded, expected.decoded)
		assert.equal(result.frameOffset, prefix.length)
		assert.deepEqual(Array.from(result.raw), Array.from(input))
		const map = byteMap(result)
		assert.equal(map.length, input.length)
		assert.deepEqual(map.slice(prefix.length, -2), byteMap(expected))
		assert.ok(map.slice(0, prefix.length).every(label => label.includes('前导')))
		assert.ok(map.slice(-2).every(label => label === ''))
		const found = find(input)
		assert.equal(found.found, true)
		assert.deepEqual(found.frame, frame)
		assert.equal(found.prefix, prefix.length)
		assert.equal(found.suffix, 2)
	}
}
assert.match(parse(read).decoded, /BCD值=1/)
assert.match(parse(read).decoded, /BCD值=2/)
assert.match(parse(read).decoded, /异常\/未知/)

const noise = hex('00 00 C0 40 00')
assert.equal(find([...noise, ...ack]).found, true)
assert.equal(parse(noise).ok, false)
assert.ok(byteMap(parse(noise)).every(label => label === ''))
for (const input of [[], [0xfe, 0xfe], [0xfe, 0x68], [0x68, 0x10], [...ack.slice(0, -1)]]) {
	assert.equal(parse(input).ok, false)
}
for (const pos of [ack.length - 2, ack.length - 1]) {
	const bad = ack.slice()
	bad[pos] ^= 1
	const input = [0xfe, 0xfe, 0xfe, ...bad]
	assert.equal(parse(input).ok, false)
	assert.equal(find(input).found, false)
	assert.match(parse(input).errors.join(), pos === ack.length - 2 ? /校验和/ : /帧尾/)
}
for (const length of [0, 1, 2]) {
	const input = seal([...ack.slice(0, 10), length, ...Array(length).fill(0)])
	assert.equal(parse(input).ok, false)
	assert.equal(find(input).found, false)
}

// Reproduce the firmware's misplaced address copy, recomputing its checksum.
const damaged = Array.from(write.slice(0, -2))
damaged.splice(1, 7, ...hex('12 34 56 78 90 12 34'))
const malformed = [0xfe, 0xfe, 0xfe, ...seal(damaged), 0x68, 0x10]
const result = parse(malformed)
assert.equal(result.ok, false)
assert.match(result.errors.join(), /疑似写表号应答地址偏移错误/)
assert.equal(find(malformed).found, false)
assert.ok(byteMap(result).slice(3).every(label => label === ''))
const corrupted = malformed.slice()
corrupted[17] ^= 1
assert.doesNotMatch(parse(corrupted).errors.join(), /地址偏移/)

// Fake-DOM regression: valve operation options must preserve hexadecimal values through frame building.
{
	class Element {
		constructor(value = '') {
			this.value = value
			this.dataset = {}
			this.style = {}
			this.options = []
			this.listeners = {}
			this.checked = true
		}
		set innerHTML(value) { if (value === '') this.options = [] }
		addEventListener(type, callback) { this.listeners[type] = callback }
		appendChild(option) {
			this.options.push(option)
			if (this.options.length === 1) this.selectedIndex = 0
		}
		querySelector() { return null }
		click() { if (this.listeners.click) this.listeners.click() }
	}
	const elements = new Map()
	const ids = [
		'cjt188-down-cmd', 'cjt188-down-addr', 'cjt188-down-addr-reset', 'cjt188-down-seq',
		'cjt188-down-preamble', 'cjt188-down-param-group', 'cjt188-down-param-label',
		'cjt188-down-param-val', 'cjt188-down-param-sel', 'cjt188-down-err', 'cjt188-down-build',
		'cjt188-down-send', 'cjt188-down-preview', 'serial-protocol-select', 'cjt188-down-title',
		'cjt188-down-card', 'sk-down-card', 'sk-rw-card', 'sk-batch-card', 'serial-protocol-advanced',
	]
	for (const id of ids) elements.set(id, new Element(id === 'cjt188-down-cmd' ? '0x04' : id === 'serial-protocol-select' ? 'cjt188' : ''))
	const fakeDocument = {
		getElementById(id) { return elements.get(id) || null },
		createElement() { return new Element() },
	}
	const uiContext = vm.createContext({
		window: { registerProtocol() {} },
		document: fakeDocument,
		localStorage: { getItem(k) { return store.has(k) ? store.get(k) : null }, setItem(k, v) { store.set(k, String(v)) } },
		Uint8Array,
	})
	// 旧版按帧字节顺序存的地址, 载入时转成表号; 生成后存成 14 位表号
	const store = new Map([['cjt188DownAddr', '01 02 03 04 05 06 07']])
	vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/cjt188-protocol.js'), 'utf8'), uiContext)
	assert.equal(elements.get('cjt188-down-addr').value, '07060504030201')
	const paramSel = elements.get('cjt188-down-param-sel')
	assert.deepEqual(paramSel.options.map(option => option.textContent), ['0x55 开阀', '0x77 除锈', '0x99 关阀'])
	Object.defineProperty(paramSel, 'value', { configurable: true, get() { return this.options[this.selectedIndex].value } })
	elements.get('cjt188-down-build').click()
	const defaultFrame = hex(elements.get('cjt188-down-preview').value)
	assert.deepEqual(Array.from(defaultFrame.slice(parse(defaultFrame).frameOffset + 2, parse(defaultFrame).frameOffset + 9)), [1, 2, 3, 4, 5, 6, 7])
	assert.equal(store.get('cjt188DownAddr'), '07060504030201')
	assert.equal(defaultFrame[parse(defaultFrame).frameOffset + 14], 0x55)
	assert.equal(elements.get('cjt188-down-err').textContent, '')
	for (const protocol of ['cjt188', 'sk-ultrasonic']) {
		elements.get('serial-protocol-select').value = protocol
		for (const [index, op] of [0x55, 0x77, 0x99].entries()) {
			paramSel.selectedIndex = index
			elements.get('cjt188-down-preview').value = ''
			elements.get('cjt188-down-build').click()
			const built = hex(elements.get('cjt188-down-preview').value)
			const parsed = parse(built)
			assert.equal(parsed.ok, true)
			assert.equal(built[parsed.frameOffset + 14], op)
			assert.equal(elements.get('cjt188-down-err').textContent, '')
		}
	}
	const cmdSel = elements.get('cjt188-down-cmd')
	cmdSel.value = '0x16'
	cmdSel.listeners.change()
	const paramVal = elements.get('cjt188-down-param-val')
	assert.match(paramVal.placeholder, /12\.34/)
	assert.doesNotMatch(paramVal.placeholder, /12\.345/)
	for (const protocol of ['cjt188', 'sk-ultrasonic']) {
		elements.get('serial-protocol-select').value = protocol
		for (const value of ['12.345', '12.34abc', '']) {
			paramVal.value = value
			elements.get('cjt188-down-preview').value = ''
			elements.get('cjt188-down-build').click()
			assert.equal(elements.get('cjt188-down-preview').value, '')
			assert.notEqual(elements.get('cjt188-down-err').textContent, '')
			let sends = 0
			const sender = new Element()
			sender.listeners.click = () => { sends++ }
			elements.set('serial-protocol-send', sender)
			elements.get('cjt188-down-send').click()
			assert.equal(sends, 0)
		}
		paramVal.value = '12.34'
		elements.get('cjt188-down-build').click()
		assert.equal(elements.get('cjt188-down-err').textContent, '')
		const built = hex(elements.get('cjt188-down-preview').value)
		assert.deepEqual(Array.from(built.slice(parse(built).frameOffset + 14, parse(built).frameOffset + 18)), [0x34, 0x12, 0, 0])
	}
}

// 日志「解析」视图模型: 合法帧给带 title 的模型，垃圾数据返回 null；模型里的文本保持原样，转义是渲染器的事
const J = x => JSON.parse(JSON.stringify(x))
{
	const m = J(window.cjt188LogView(parse(read)))
	assert.equal(m.title, '读数据')
	assert.equal(m.code, '0x01')
	assert.equal(m.dir, 'up')
	// 地址域 A0~A6 低字节在前, 表号按 A6→A0 读出
	assert.deepEqual(m.subject, { label: '表号', value: '34129078563412' })
	const addrAck = parse(seal(hex('68 10 01 02 03 04 05 06 07 83 03 81 0A 02')))
	assert.equal(addrAck.fields.表号, '01020304050607 (表号=07060504030201)')
	assert.equal(window.cjt188LogView(addrAck).subject.value, '07060504030201')
	assert.ok(m.badges.some(b => b.text === '应答') && m.badges.some(b => b.kind === 'ok'))
	assert.deepEqual(m.sections[0].pairs[0], ['当前累计流量', 'BCD 1', '单位标识 0x29'])
	assert.equal(window.cjt188LogView(parse(request)).dir, 'down')
	assert.equal(window.cjt188LogView(parse(request)).subject.value.includes('广播'), true)
	// 校验和错误仍给模型，但带醒目的失败徽标
	const bad = read.slice()
	bad[bad.length - 2] ^= 1
	assert.ok(window.cjt188LogView(parse(bad)).badges.some(b => b.kind === 'bad'))
	for (const junk of [[], [0xfe, 0xfe], hex('00 11 22 33'), noise, [0x68, 0x10]]) assert.equal(window.cjt188LogView(parse(junk)), null)
	// 设备字符串原样放进模型，渲染时才转义
	const evil = J(window.cjt188LogView({ fields: { 功能码: { value: '0x01', name: '<img src=x>' }, 表号: '<script>', 数据标识: '', 序号: 0 }, dir: 'up', errors: [], ctrl: 0x81, dataLen: 3, csOk: true, endOk: true }))
	assert.equal(evil.title, '<img src=x>')
	assert.equal(evil.subject.value, '<script>')
	const html = window.ParseView.render(evil)
	assert.ok(!html.includes('<img') && !html.includes('<script>') && html.includes('&lt;script&gt;'))
}

// 东剑超声 68 10 校准系数指令: 0x2B/0xAB (正向), 0x2C/0xAC (反向), 数据前缀固定 03 00 00
{
	const floatsToBytes = (arr) => {
		const out = new Uint8Array(arr.length * 4)
		const dv = new DataView(out.buffer)
		arr.forEach((v, i) => dv.setFloat32(i * 4, v, true))
		return Array.from(out)
	}
	const hexSpaced = (b) => Array.from(b, x => x.toString(16).toUpperCase().padStart(2, '0')).join(' ')

	// 1. 构造请求帧（即使传非 0 seq，0x2B/0x2C 第3字节固定为 00）
	for (const build of [window.cjt188BuildDownFrame, window.skUltrasonicBuildDownFrame]) {
		const fwdReq = build({ cmd: 0x2b, addr: 'AA AA AA AA AA AA AA', seq: 9, preamble: true })
		const revReq = build({ cmd: 0x2c, addr: 'AA AA AA AA AA AA AA', seq: 9, preamble: true })
		assert.equal(hexSpaced(fwdReq), 'FE FE FE 68 10 AA AA AA AA AA AA AA 2B 03 03 00 00 4F 16')
		assert.equal(hexSpaced(revReq), 'FE FE FE 68 10 AA AA AA AA AA AA AA 2C 03 03 00 00 50 16')
		const fp = parse(fwdReq)
		const rp = parse(revReq)
		assert.equal(fp.ok, true)
		assert.equal(rp.ok, true)
		assert.equal(fp.dir, 'down')
		assert.equal(rp.dir, 'down')
		assert.match(fp.decoded, /正向校准系数请求/)
		assert.match(rp.decoded, /反向校准系数请求/)
	}

	// 2. 解析 0xAB / 0xAC 应答帧（含正负 7 个小端 float）
	const posVals = [0.021, 0.011, 0.012, 0.022, 0.023, 0.024, 0.025]
	const negVals = [0.024, 0.025, 0.023, 0.011, 0.005, -0.002, -0.009]
	const posAck = [0xfe, 0xfe, 0xfe, ...seal([...hex('68 10 01 02 03 04 05 06 07 AB 1F 03 00 00'), ...floatsToBytes(posVals)])]
	const negAck = [0xfe, 0xfe, 0xfe, ...seal([...hex('68 10 01 02 03 04 05 06 07 AC 1F 03 00 00'), ...floatsToBytes(negVals)])]
	const posRes = parse(posAck)
	const negRes = parse(negAck)
	assert.equal(posRes.ok, true)
	assert.equal(negRes.ok, true)
	assert.equal(posRes.dir, 'up')
	assert.equal(negRes.dir, 'up')
	assert.equal(posRes.decoded, '正向校准系数 = [0.021, 0.011, 0.012, 0.022, 0.023, 0.024, 0.025] (小流量→大流量)')
	assert.equal(negRes.decoded, '反向校准系数 = [0.024, 0.025, 0.023, 0.011, 0.005, -0.002, -0.009] (小流量→大流量)')
	assert.equal(find(posAck).found, true)
	assert.equal(find(negAck).found, true)
	const posView = J(window.cjt188LogView(posRes))
	assert.equal(posView.title, '读正向校准系数')
	assert.deepEqual(posView.sections[0].pairs[0], ['正向校准系数', '[0.021, 0.011, 0.012, 0.022, 0.023, 0.024, 0.025]', '小流量→大流量'])
	const negView = window.ParseView.render(window.cjt188LogView(negRes))
	assert.ok(negView.includes('[0.024, 0.025, 0.023, 0.011, 0.005, -0.002, -0.009]'))

	// ByteMap 逐段标注 7 个浮点系数
	const posMap = byteMap(posRes)
	assert.equal(posMap.length, posAck.length)
	assert.ok(posMap[3 + 14].includes('正向校准系数[1] = 0.021'))
	assert.ok(posMap[3 + 14 + 24].includes('正向校准系数[7] = 0.025'))

	// 3. 全 0 应答表示读取失败
	const zeroAck = seal([...hex('68 10 01 02 03 04 05 06 07 AB 1F 03 00 00'), ...Array(28).fill(0)])
	const zeroRes = parse(zeroAck)
	assert.equal(zeroRes.ok, true)
	assert.equal(zeroRes.decoded, '正向校准系数 = 读取失败 (全0)')

	// 4. 前缀错误（00 03 00 或 03 00 01）与长度不足/过长报错
	const badIdent = parse(seal([...hex('68 10 01 02 03 04 05 06 07 AB 1F 00 03 00'), ...floatsToBytes(posVals)]))
	assert.equal(badIdent.ok, false)
	assert.match(badIdent.errors.join(), /数据标识与功能码不匹配/)
	const badSeq = parse(seal([...hex('68 10 01 02 03 04 05 06 07 AB 1F 03 00 01'), ...floatsToBytes(posVals)]))
	assert.equal(badSeq.ok, false)
	assert.match(badSeq.errors.join(), /0x00/)
	const shortAck = parse(seal(hex('68 10 01 02 03 04 05 06 07 AB 07 03 00 00 01 02 03 04')))
	assert.equal(shortAck.ok, false)
	assert.match(shortAck.errors.join(), /长度不足/)
	const longAck = parse(seal([...hex('68 10 01 02 03 04 05 06 07 AB 20 03 00 00'), ...floatsToBytes(posVals), 0x99]))
	assert.equal(longAck.ok, false)
	assert.match(longAck.errors.join(), /长度异常/)
	const longMap = byteMap(longAck)
	assert.equal(longMap[14 + 28], '多余数据')

	// 5. Fake-DOM: sk-ultrasonic 面板下可选 0x2B/0x2C 且不递增 seq，切回 cjt188 隐藏并回退 0x01
	class UiEl {
		constructor(value = '') {
			this.value = value
			this.dataset = {}
			this.style = {}
			this.options = []
			this.listeners = {}
			this.checked = true
			this.disabled = false
			this.hidden = false
			this.textContent = ''
		}
		set innerHTML(v) { if (v === '') this.options = [] }
		addEventListener(t, cb) { this.listeners[t] = cb }
		appendChild(o) { this.options.push(o) }
		querySelector(sel) {
			if (sel === 'option[value="0x01"]') return this.options.find(o => o.value === '0x01') || null
			return null
		}
		querySelectorAll(sel) {
			if (sel === 'option[data-ultra-only]') return this.options.filter(o => o.dataset.ultraOnly === '1')
			return []
		}
		click() { if (this.listeners.click) this.listeners.click() }
	}
	const els = new Map()
	const ids = [
		'cjt188-down-cmd', 'cjt188-down-addr', 'cjt188-down-addr-reset', 'cjt188-down-seq',
		'cjt188-down-preamble', 'cjt188-down-param-group', 'cjt188-down-param-label',
		'cjt188-down-param-val', 'cjt188-down-param-sel', 'cjt188-down-err', 'cjt188-down-build',
		'cjt188-down-send', 'cjt188-down-preview', 'serial-protocol-select', 'cjt188-down-title',
		'cjt188-down-card',
	]
	for (const id of ids) els.set(id, new UiEl(id === 'cjt188-down-cmd' ? '0x01' : id === 'serial-protocol-select' ? 'sk-ultrasonic' : ''))
	const cmdSel = els.get('cjt188-down-cmd')
	for (const [val, ultra] of [['0x01', false], ['0x2B', true], ['0x2C', true]]) {
		const o = new UiEl(val)
		if (ultra) o.dataset.ultraOnly = '1'
		cmdSel.appendChild(o)
	}
	const regs = {}
	const store = new Map([['cjt188DownSeq', '7']])
	const uiCtx = vm.createContext({
		window: { _activeProtocol: 'sk-ultrasonic', registerProtocol(id, def) { regs[id] = def } },
		document: { getElementById(id) { return els.get(id) || null }, createElement() { return new UiEl() } },
		localStorage: { getItem(k) { return store.has(k) ? store.get(k) : null }, setItem(k, v) { store.set(k, String(v)) } },
		Uint8Array,
		DataView,
	})
	vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/cjt188-protocol.js'), 'utf8'), uiCtx)
	regs['sk-ultrasonic'].mountPanel()
	assert.equal(cmdSel.querySelectorAll('option[data-ultra-only]').every(o => !o.hidden && !o.disabled), true)
	cmdSel.value = '0x2B'
	cmdSel.listeners.change()
	assert.equal(els.get('cjt188-down-seq').disabled, true)
	els.get('cjt188-down-build').click()
	assert.equal(els.get('cjt188-down-preview').value, 'FE FE FE 68 10 AA AA AA AA AA AA AA 2B 03 03 00 00 4F 16')
	assert.equal(els.get('cjt188-down-seq').value, '7', '0x2B 不得递增 seq')
	assert.equal(store.get('cjt188DownSeq'), '7')
	cmdSel.value = '0x2C'
	cmdSel.listeners.change()
	els.get('cjt188-down-build').click()
	assert.equal(els.get('cjt188-down-preview').value, 'FE FE FE 68 10 AA AA AA AA AA AA AA 2C 03 03 00 00 50 16')
	assert.equal(els.get('cjt188-down-seq').value, '7', '0x2C 不得递增 seq')
	els.get('serial-protocol-select').value = 'cjt188'
	regs['cjt188'].mountPanel()
	assert.equal(cmdSel.value, '0x01', '切回普通 188 时退回 0x01')
	assert.equal(els.get('cjt188-down-seq').disabled, false)
	assert.equal(cmdSel.querySelectorAll('option[data-ultra-only]').every(o => o.hidden && o.disabled), true)
}
console.log('CJ/T 188 regression checks passed')
