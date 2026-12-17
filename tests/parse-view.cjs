// Run: node tests/parse-view.cjs — synthetic data only.
// 覆盖: 日志「解析」渲染器 js/parse-view.js（转义、折叠、键值对拆分），以及 SEK / 工装 / W-MBUS 三个协议的 logView 模型
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')

const registered = {}
const window = { registerProtocol(id, impl) { registered[id] = impl } }
const ctx = { window, Uint8Array, BigInt, TextDecoder, TextEncoder, console, localStorage: { getItem() { return null }, setItem() {} }, document: { getElementById() { return null } } }
vm.createContext(ctx)
for (const f of ['parse-view', 'protocol-schema', 'protocol-crypto', 'protocol', 'gz-protocol', 'wmbus-protocol']) {
	vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/' + f + '.js'), 'utf8'), ctx)
}
const PV = window.ParseView
const J = x => JSON.parse(JSON.stringify(x))
const hex = s => Uint8Array.from(s.split(/\s+/).filter(Boolean).map(x => parseInt(x, 16)))

// ---- 渲染器: 全部文本字段转义，只有 section.html 原样插入 ----
{
	const evil = '<script>alert(1)</script>'
	const html = PV.render({
		title: evil, code: evil, dir: 'up',
		subject: { label: evil, value: evil },
		badges: [{ text: evil, kind: 'bad', title: '"><img>' }],
		meta: [[evil, evil]],
		notes: [{ text: evil, kind: 'warn' }],
		sections: [{ title: evil, groups: [{ title: evil, pairs: [[evil, evil, evil, 'bad']] }], pairs: [[evil, evil]], pre: evil, errors: [evil], html: '<b class="raw">ok</b>' }],
		errors: [evil],
	}, { tag: evil })
	assert.ok(!html.includes('<script>') && !html.includes('<img>'), html)
	assert.ok(html.includes('<b class="raw">ok</b>'), 'section.html 原样插入')
	assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'))
	assert.ok(html.includes('pv-v pv-bad'), 'kind=bad 的值标红')
}
// 未知 kind 不会拼进 class；缺省标题有兜底
assert.ok(!PV.render({ title: 'x', badges: [{ text: 'a', kind: '" onmouseover="x' }] }).includes('onmouseover'))
assert.ok(PV.render({}).includes('<span class="pv-title">帧</span>'))
assert.equal(PV.render(null), '')
assert.equal(PV.render([]), '')

// ---- 折叠: 头部作 summary，其余进 details；没有其余内容时不折叠 ----
{
	const model = { title: 'T', dir: 'down', meta: [['a', 'b']], sections: [{ pairs: [['k', 'v']] }] }
	const folded = PV.render(model, { collapsed: true })
	assert.ok(folded.startsWith('<details class="pv pv-down pv-fold"><summary class="pv-head">'), folded)
	assert.ok(folded.indexOf('</summary>') < folded.indexOf('pv-meta'))
	assert.ok(PV.render({ title: 'T' }, { collapsed: true }).startsWith('<div class="pv">'))
	assert.ok(PV.render(model).startsWith('<div class="pv pv-down">'))
	assert.ok(!PV.render(model).includes('<details'), '缺省 collapsed 选项时必须默认展开，绝不可包进 details')
	assert.ok(!PV.render(model, { dir: 'down' }).includes('<details'), '无论上下行方向，缺省 collapsed 均同等展开')
	// 多帧: 每帧各自成块
	assert.equal(PV.render([model, model]).split('class="pv pv-down"').length - 1, 2)
	// 模型没给方向时用调用方兜底
	assert.ok(PV.render({ title: 'T' }, { dir: 'up' }).includes('pv-up'))
}

// ---- 复制/导出: 单元里「标签」「值」之间是真空格，innerText 不会黏在一起 ----
assert.ok(PV.render({ title: 'T', sections: [{ pairs: [['标签', '值', 'ID9']] }] }).includes('</span> <span class="pv-v">值</span> <span class="pv-h">ID9</span></div>'))

// ---- 多帧渲染与格式化上下文契约 ----
{
	// 1. 多帧独立容器：每个帧有独立的 .pv 容器，各帧标题与正文严格封装在各自容器内
	const twoFrames = PV.render([
		{ title: 'Frame1', sections: [{ title: 'Sec1' }] },
		{ title: 'Frame2', sections: [{ title: 'Sec2' }] },
	])
	assert.equal((twoFrames.match(/<div class="pv">/g) || []).length, 2, '两帧必须渲染为两个独立的 .pv 容器')

	// 2. 样式契约：style.css 绝不能将 .pv 或 .log-body 设为 display: contents
	// 否则 Chrome 会将字节 span 作为 flex 项导致 innerText 导出每字节换行，以及 order 导致多帧标题与正文错位
	const styleCss = fs.readFileSync(path.join(__dirname, '../css/style.css'), 'utf8')
	assert.ok(!/\.pv\s*\{[^}]*display:\s*contents/i.test(styleCss), 'style.css 中绝不可对 .pv 使用 display: contents')
	assert.ok(!/\.log-body\s*\{[^}]*display:\s*contents/i.test(styleCss), 'style.css 中绝不可对 .log-body 使用 display: contents')

	// 3. 样式契约：ANSI 模式下必须维持深底亮字，浅色主题的深黑字规则必须用 :not(.ansi) 隔离
	assert.ok(/\.ansi\s+\.pv-title\s*\{[^}]*color:\s*#f5f5f7/i.test(styleCss), 'style.css 中 .ansi .pv-title 必须强制使用亮色 #f5f5f7')
	assert.ok(/\.ansi\s+\.pv-v\s*\{[^}]*color:\s*#f5f5f7/i.test(styleCss), 'style.css 中 .ansi .pv-v 必须强制使用亮色 #f5f5f7')
	assert.ok(/:not\(\.ansi\)\s+\.pv-title/i.test(styleCss), 'style.css 中使用 var(--text-primary) 的 pv-title 必须限定 :not(.ansi)')
	assert.ok(/\.ansi[^{]*\.log-body\s*\{[^}]*color:\s*var\(--bb-plate-fg/i.test(styleCss), 'style.css 中 .ansi 的 log-body 必须恢复 var(--bb-plate-fg) 亮色基色供子元素继承')
}
// ---- linesToPairs ----
{
	const r = PV.linesToPairs('devType = 1 METER  DRN = 12345\nreason = 1（台架惯例 1=读表 2=参数）\ntxOk=1  rxOk=2\n阀门状态=开 电量状态=正常\n基准时间=2026-01-01 08:00:00  采样间隔=60分钟\n（无载荷）\n\n')
	assert.deepEqual(J(r.pairs), [
		['devType', '1 METER'], ['DRN', '12345'],
		['reason', '1', '台架惯例 1=读表 2=参数'],
		['txOk', '1'], ['rxOk', '2'],
		['阀门状态', '开'], ['电量状态', '正常'],
		['基准时间', '2026-01-01 08:00:00'], ['采样间隔', '60分钟'],
	])
	assert.deepEqual(J(r.notes), ['（无载荷）'])
	assert.deepEqual(J(PV.linesToPairs('k = a = b').pairs), [['k', 'a = b']])
	assert.deepEqual(J(PV.linesToPairs(null)), { pairs: [], notes: [] })
}

// ---- SEK ----
const sekUp = (fc, tlv, ctrl) => {
	const head = [0xA9, 0x9A, 0x05, 0x00, 0x02, 0x01, 0x10, 0x00, 0x12, 0x34, 0x56, 0x78, 0x90, 0x12, 0x9C, 0xFF, 0x0A, 0x00, 0x00, 0x1A, fc, ctrl || 0]
	const data = [tlv.length & 255, tlv.length >> 8].concat(tlv)
	const f = head.concat([data.length & 255, data.length >> 8]).concat(data)
	const c = window.skCrc16(Uint8Array.from(f))
	return f.concat([c & 255, c >> 8, 0x16])
}
const tag = (t, items) => { let p = []; items.forEach(it => { p = p.concat(it) }); return [t, p.length & 255, p.length >> 8].concat(p) }
{
	const frame = sekUp(0x02, tag(2, [[0, 0x39, 0x30, 0, 0], [3, 0xE8, 0x00], [10, 0x5E, 0x01]]))
	const m = J(window.skLogView(window.skParseFrame(frame)))
	assert.equal(m.title, '终端数据上报')
	assert.equal(m.code, '0x02')
	assert.equal(m.dir, 'up')
	assert.equal(m.subject.label, '设备')
	assert.ok(/^\d{14}$/.test(m.subject.value))
	assert.ok(m.badges.some(b => b.text === 'CRC ✓' && b.kind === 'ok'))
	assert.ok(m.meta.some(x => x[0] === 'RSRP'))
	assert.ok(!m.meta.some(x => ['功能码', '控制码', '数据域字节数', '设备唯一编码'].includes(x[0])))
	assert.ok(m.sections[0].title.startsWith('Tag2'))
	const pairs = m.sections[0].groups.flatMap(g => g.pairs)
	assert.ok(pairs.some(p => p[2] === 'ID0'), 'hint 为 ID')
	// CRC 损坏: 仍出模型，徽标变红
	const bad = frame.slice()
	bad[bad.length - 3] ^= 0xff
	assert.ok(J(window.skLogView(window.skParseFrame(bad))).badges.some(b => b.kind === 'bad'))
	// 应答结果码: 成功绿、失败红
	const ack = (code) => J(window.skLogView(window.skParseFrame(sekUp(0x81, tag(3, [[9, code]])))))
	assert.equal(ack(1).sections[0].pairs[0][3], 'ok')
	assert.equal(ack(4).sections[0].pairs[0][3], 'bad')
	// 下行帧没有设备编码
	const down = window.skBuildDownFrame({ funcCode: 0x03, tlv: [{ tag: 10, items: [{ id: 2 }] }] })
	const dm = J(window.skLogView(window.skParseFrame(down)))
	assert.equal(dm.dir, 'down')
	assert.equal(dm.title, '信息查询 · 核心数据')
	// 标题后缀: 指令列出具体项, 0x83 列出返回的 Tag, 超过 3 项折叠, 上报帧不加
	const cmd = window.skBuildDownFrame({ funcCode: 0x11, tlv: [{ tag: 93, items: [{ id: 13, value: [1] }] }] })
	assert.ok(J(window.skLogView(window.skParseFrame(cmd))).title.startsWith('指令操作 · '))
	assert.equal(J(window.skLogView(window.skParseFrame(sekUp(0x83, tag(2, [[10, 0x5E, 0x01]]))))).title, '信息查询应答 · 核心数据')
	const many = window.skBuildDownFrame({ funcCode: 0x03, tlv: [{ tag: 10, items: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }] }] })
	assert.equal(J(window.skLogView(window.skParseFrame(many))).title, '信息查询 · 基础数据、核心数据、终端参数 等4项')
	assert.equal(dm.subject, undefined)
	// 不是 SEK 帧
	for (const junk of [[], [1, 2, 3], hex('00 11 22 33 44 55 66 77 88 99 AA BB CC DD EE FF 00 11 22 33'), [...frame.slice(1)]]) {
		assert.equal(window.skLogView(window.skParseFrame(junk)), null)
	}
	// 同一份模型渲染后没有未转义的设备字符串
	assert.ok(PV.render(m).includes('pv-grid'))
}

{
	const cases = [
		[0x00, 'm³、m³/h', '℃', 'MPa'],
		[0x11, 'US gal、US GPM', '℉', 'MPa'],
		[0x02, 'Imp gal、Imp GPM', '℃', 'MPa'],
		[0x12, 'Imp gal、Imp GPM', '℉', 'MPa'],
		[0x72, 'Imp gal、Imp GPM', '℉', '3（预留）'],
		[0x03, '3（预留）', '℃', 'MPa'],
		[0x04, '4（预留）', '℃', 'MPa'],
		[0x20, 'm³、m³/h', '℃', '1（预留）'],
		[0x40, 'm³、m³/h', '℃', '2（预留）'],
		[0x80, 'm³、m³/h', '℃', 'MPa'],
		[0xFF, '15（预留）', '℉', '3（预留）'],
	]
	for (const [value, flow, temperature, pressure] of cases) {
		const parsed = window.skParseFrame(sekUp(0x83, tag(3, [[45, value], [40, 1]])))
		assert.ok(parsed.ok)
		assert.deepEqual(J(parsed.tlv[0].items.map(item => item.id)), [45, 40])
		const item = parsed.tlv[0].items[0]
		assert.deepEqual(J(item.raw), [value])
		const label = '0x' + value.toString(16).toUpperCase().padStart(2, '0')
		const decoded = `${label} · bit3–0 流量/体积:${flow} bit4 温度:${temperature} bit6–5 压力:${pressure}`
		assert.equal(item.decoded, decoded)
		const view = PV.render(window.skLogView(parsed))
		const detail = window.skFormatFrame(parsed)
		const map = window.skByteMap(parsed)
		assert.equal(map[29].grp, map[30].grp)
		assert.notEqual(map[30].grp, map[31].grp)
		for (const text of [view, detail, map[30].tip]) assert.ok(text.includes(decoded), text)
	}
	const ack = window.skParseFrame(sekUp(0x81, tag(3, [[45, 3]])))
	assert.equal(ack.tlv[0].items[0].resultCode, 3)
	assert.match(PV.render(window.skLogView(ack)), /pv-bad">无效参数（结果码 3）/)
	assert.match(window.skFormatFrame(ack), /无效参数（结果码 3）/)
	assert.match(window.skByteMap(ack)[30].tip, /无效参数（结果码 3）/)
}

// ---- Tag30 ID19/ID20 管道正/反流校准系数（7 个 IEEE-754 小端 float） ----
{
	const floatsToBytes = (arr) => {
		const out = new Uint8Array(arr.length * 4)
		const dv = new DataView(out.buffer)
		arr.forEach((v, i) => dv.setFloat32(i * 4, v, true))
		return Array.from(out)
	}
	const posVals = [0.021, 0.011, 0.012, 0.022, 0.023, 0.024, 0.025]
	const negVals = [0.024, 0.025, 0.023, 0.011, 0.005, -0.002, -0.009]
	const frame = sekUp(0x83, tag(30, [[19, ...floatsToBytes(posVals)], [20, ...floatsToBytes(negVals)]]))
	const parsed = window.skParseFrame(frame)
	assert.equal(parsed.ok, true)
	assert.deepEqual(J(parsed.tlv[0].items.map(it => it.id)), [19, 20])
	const [it19, it20] = parsed.tlv[0].items
	assert.equal(it19.decoded, '[0.021, 0.011, 0.012, 0.022, 0.023, 0.024, 0.025]')
	assert.equal(it20.decoded, '[0.024, 0.025, 0.023, 0.011, 0.005, -0.002, -0.009]')
	const viewHtml = PV.render(window.skLogView(parsed))
	const detailHtml = window.skFormatFrame(parsed)
	for (const html of [viewHtml, detailHtml]) {
		assert.ok(html.includes(it19.decoded), html)
		assert.ok(html.includes(it20.decoded), html)
	}
	const map = window.skByteMap(parsed)
	const id19Off = 29
	const id20Off = 29 + 29
	assert.equal(map[id19Off].grp, map[id19Off + 28].grp)
	assert.notEqual(map[id19Off + 28].grp, map[id20Off].grp)
	assert.equal(map[id20Off].grp, map[id20Off + 28].grp)
	assert.ok(map[id19Off + 1].tip.includes(it19.decoded))
	assert.ok(map[id20Off + 1].tip.includes(it20.decoded))

	// 全 0 表示读取失败
	const zeroFrame = sekUp(0x83, tag(30, [[19, ...Array(28).fill(0)], [20, ...Array(28).fill(0)]]))
	const zeroParsed = window.skParseFrame(zeroFrame)
	assert.equal(zeroParsed.ok, true)
	assert.equal(zeroParsed.tlv[0].items[0].decoded, '读取失败(全0)')
	assert.equal(zeroParsed.tlv[0].items[1].decoded, '读取失败(全0)')

	// 截断（不足 28 字节）标为 partial 且附带不完整提示
	const shortFrame = sekUp(0x83, tag(30, [[19, 0x01, 0x02, 0x03, 0x04]]))
	const shortParsed = window.skParseFrame(shortFrame)
	assert.equal(shortParsed.tlv[0].items[0].partial, true)
	assert.match(shortParsed.tlv[0].items[0].decoded, /不完整/)
}

// ---- Tag30 ID21/ID22 超声管道号（7B LE BCD）与检定流量值（8B int64 LE mL） ----
{
	const i64ToBytes = (v) => {
		let u = v < 0n ? (1n << 64n) + v : v
		const out = []
		for (let i = 0; i < 8; i++) {
			out.push(Number(u & 0xffn))
			u >>= 8n
		}
		return out
	}
	const pipeBytes = [0x12, 0x34, 0x56, 0x78, 0x90, 0x01, 0x26]
	const frame = sekUp(0x83, tag(30, [[21, ...pipeBytes], [22, ...i64ToBytes(0x12345678n)]]))
	const parsed = window.skParseFrame(frame)
	assert.equal(parsed.ok, true)
	assert.deepEqual(J(parsed.tlv[0].items.map(it => it.id)), [21, 22])
	const [it21, it22] = parsed.tlv[0].items
	assert.equal(it21.decoded, '26019078563412')
	assert.equal(it22.decoded, '305419896 mL')
	const viewHtml = PV.render(window.skLogView(parsed))
	const detailHtml = window.skFormatFrame(parsed)
	for (const html of [viewHtml, detailHtml]) {
		assert.ok(html.includes('26019078563412'), html)
		assert.ok(html.includes('305419896 mL'), html)
	}
	const map = window.skByteMap(parsed)
	const id21Off = 29
	const id22Off = 29 + 8
	assert.equal(map[id21Off].grp, map[id21Off + 7].grp)
	assert.notEqual(map[id21Off + 7].grp, map[id22Off].grp)
	assert.equal(map[id22Off].grp, map[id22Off + 8].grp)
	assert.ok(map[id21Off + 1].tip.includes('26019078563412'))
	assert.ok(map[id22Off + 1].tip.includes('305419896 mL'))

	const emptyPipe = sekUp(0x83, tag(30, [[21, ...Array(7).fill(0)]]))
	assert.equal(window.skParseFrame(emptyPipe).tlv[0].items[0].decoded, '(空)')

	const edgeCases = [
		[0x80000001n, '2147483649 mL'],
		[-5000n, '-5000 mL'],
		[9223372036854775807n, '9223372036854775807 mL'],
		[-9223372036854775808n, '-9223372036854775808 mL'],
		[0n, '0 mL'],
	]
	for (const [val, expected] of edgeCases) {
		const f = sekUp(0x83, tag(30, [[22, ...i64ToBytes(val)]]))
		const p = window.skParseFrame(f)
		assert.equal(p.ok, true)
		assert.equal(p.tlv[0].items[0].decoded, expected)
	}

	const shortPipe = window.skParseFrame(sekUp(0x83, tag(30, [[21, 0x12, 0x34, 0x56]])))
	assert.equal(shortPipe.tlv[0].items[0].partial, true)
	assert.equal((shortPipe.tlv[0].items[0].decoded.match(/\(不完整\)/g) || []).length, 1)

	const shortFlow = window.skParseFrame(sekUp(0x83, tag(30, [[22, 0x01, 0x02, 0x03, 0x04]])))
	assert.equal(shortFlow.tlv[0].items[0].partial, true)
	assert.equal((shortFlow.tlv[0].items[0].decoded.match(/\(不完整\)/g) || []).length, 1)
}

// ---- 工装 gz ----
{
	const gz = window.gzBuildDownFrame({ cmd: 0x05 }).frame
	const m = J(window.gzLogView(window.gzParseFrame(gz)))
	assert.ok(m.title && m.code)
	assert.ok(m.badges.some(b => b.text === 'XOR ✓'))
	const bad = Array.from(gz)
	bad[bad.length - 1] ^= 0xff
	assert.ok(J(window.gzLogView(window.gzParseFrame(bad))).badges.some(b => b.text === 'XOR ✗' && b.kind === 'bad'))
	for (const junk of [[], [1, 2], hex('00 11 22 33 44')]) assert.equal(window.gzLogView(window.gzParseFrame(junk)), null)
}

// ---- 工装 gz: 0x30 应答按大端解析（状态字与电压） ----
// 固件按大端下发（FlowLogic 2fe64af 恢复产测大端字节序）：电压 01 6E = 366 → 3.66 V，
// 状态字 FF 7F FF DB = 0xFF7FFFDB，失败位为 阀控(bit2) / 磁开关(bit5) / 超声总线(bit23)。
// 按小端读会得 281.61 V 与只命中 MBUS模块(bit15)，失败品被当成通过。
{
	const frame = hex('A5 3A 30 88 01 02 03 04 05 06 07 38 39 38 36 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30' +
		' 38 36 30 30 30 30 30 30 30 30 30 30 30 30 30 14 01 6E F6 FF FF FF FF FF FF 7F FF DB 65')
	const r = window.gzParseFrame(frame)
	assert.ok(r && r.xorOk, '合成帧 XOR 应通过')
	const m = J(window.gzLogView(r))
	const pairs = m.sections.flatMap(s => s.pairs || [])
	assert.equal(pairs.find(p => p[0] === '供电')[1], '3.66 V')
	const html = m.sections.map(s => s.html || '').join('')
	const bad = Array.from(html.matchAll(/gz-flag bad" title="([^"]+)/g), x => x[1]).sort()
	assert.deepEqual(bad, ['磁开关', '超声总线', '阀控'].sort())
	assert.ok(!html.includes('gz-flag bad" title="MBUS模块'), 'MBUS模块应判通过')
	assert.ok(m.badges.some(b => b.text === '3/24 异常'), '失败项数为 3')
}

// ---- W-MBUS ----
{
	const down = window.wmbusBuildDownFrame({ addr: '01 02 03 04 05 06 07 08', keyId: 0, mcnt: 7, cmd: 0x10 })
	const m = J(window.wmbusLogView(window.wmbusParseFrame(down)))
	assert.equal(m.dir, 'down')
	assert.equal(m.code, '0x10')
	assert.equal(m.subject.value, '0102030405060708')
	assert.ok(m.badges.some(b => b.text === 'CMAC ✓' && b.kind === 'ok'))
	assert.ok(m.meta.some(x => x[0] === 'MCNT' && x[1] === 7))
	// CMAC 失败: 解密内容不可信，不给标题里的命令名，也不渲染内容
	const tampered = Array.from(down)
	tampered[tampered.length - 1] ^= 1
	const bm = J(window.wmbusLogView(window.wmbusParseFrame(tampered)))
	assert.ok(bm.badges.some(b => b.text === 'CMAC ✗' && b.kind === 'bad'))
	assert.equal(bm.code, '')
	assert.equal(bm.sections.length, 0)
	for (const junk of [[], [1, 2, 3], new Uint8Array(40)]) assert.equal(window.wmbusLogView(window.wmbusParseFrame(junk)), null)
	// 写角色密钥: 解密出的密钥在日志里脱敏
	// 0x88 写表端时间: 4 字节 LE 时间戳按设备口径(UTC 字段)显示
	const timeFrame = window.wmbusBuildDownFrame({ addr: '01 02 03 04 05 06 07 08', keyId: 2, mcnt: 9, cmd: 0x88, payloadHex: 'C0 61 56 69' })
	const tr = window.wmbusParseFrame(timeFrame)
	assert.equal(tr.fields['命令CMD'].value, '0x88')
	assert.match(tr.fields['命令CMD'].name, /写表端时间/)
	assert.match(tr.decoded, /2026-01-01 12:00:00/)
	assert.match(tr.decoded, /1767268800/)
	const keyFrame = window.wmbusBuildDownFrame({ addr: '01 02 03 04 05 06 07 08', keyId: 0, mcnt: 8, cmd: 0x83, payloadHex: '01 ' + 'AB '.repeat(16) })
	const km = window.wmbusLogView(window.wmbusParseFrame(keyFrame))
	assert.ok(JSON.stringify(km).includes('已脱敏'))
	assert.ok(!JSON.stringify(km).toLowerCase().includes('abababab'))
}

assert.equal(typeof registered.gz.logView, 'function')
assert.equal(typeof registered.wmbus.logView, 'function')
console.log('parse view checks passed')
