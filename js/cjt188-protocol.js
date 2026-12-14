// CJ/T 188 (188协议) 解析 + 下行构造
// 帧: 68 10 [表号7B] [控制码1B] [数据长度1B] [数据标识2B] [序号1B] [数据N B] [校验和1B] 16
// 控制码: bit0-5=功能码 bit6=通讯状态 bit7=方向(0=下行请求 1=上行应答)
// 校验和 = 帧头(68)起到校验和前所有字节按字节求和取低8位; 应答帧比请求帧多3字节 FE FE FE 前导(不参与校验)
// 本工具扮演平台/主机角色: 构造读/写/阀控请求下发给设备, 解析设备应答。
// 依据: 设备端 188 协议固件源码 (未随本仓库分发)
// cmd=0x09(读密钥版本) 设备端未实现应答分支, 本模块不支持。
;(function () {
	'use strict'
	const W = window

	function toBytesHex(s) {
		let str = String(s || '').trim().replace(/\s+/g, '')
		if (str.length % 2 !== 0) str = '0' + str
		if (!/^[0-9a-fA-F]*$/.test(str)) return new Uint8Array(0)
		const a = new Uint8Array(str.length / 2)
		for (let i = 0; i < a.length; i++) a[i] = parseInt(str.substr(i * 2, 2), 16)
		return a
	}
	function hexByte(b) { return '0x' + ((b & 0xff) < 16 ? '0' : '') + (b & 0xff).toString(16).toUpperCase() }
	function hexbytes(b) {
		let s = ''
		for (let i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16).toUpperCase()
		return s
	}
	function hexBytesSpaced(b) {
		const out = []
		for (let i = 0; i < b.length; i++) out.push(((b[i] < 16 ? '0' : '') + b[i].toString(16).toUpperCase()))
		return out.join(' ')
	}
	function escHtml(s) {
		return String(s)
			.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;').replace(/'/g, '&#39;')
	}
	// BCD 大端: 每字节高4位+低4位各一位十进制数字, 数组顺序即字符串顺序(与地址/表号字段一致)
	function bcdDecodeBE(b) {
		let s = ''
		for (let i = 0; i < b.length; i++) s += ((b[i] >> 4) & 0xf).toString(10) + (b[i] & 0xf).toString(10)
		return s
	}
	// 小端 BCD 数组 -> 十进制整数(4字节以内, 用于流量/底度字段); 数组从低位字节开始
	function bcdLeToInt(b) {
		let s = ''
		for (let i = b.length - 1; i >= 0; i--) s += ((b[i] >> 4) & 0xf).toString(10) + (b[i] & 0xf).toString(10)
		return parseInt(s.replace(/^0+(?=\d)/, ''), 10) || 0
	}
	function intToBcdLe(v, len) {
		let digits = String(Math.max(0, Math.trunc(v)) || 0)
		while (digits.length < len * 2) digits = '0' + digits
		digits = digits.slice(-len * 2)
		const out = new Uint8Array(len)
		for (let i = 0; i < len; i++) {
			const hi = parseInt(digits[digits.length - 2 - i * 2], 10)
			const lo = parseInt(digits[digits.length - 1 - i * 2], 10)
			out[i] = (hi << 4) | lo
		}
		return out
	}
	function degreeM3To10L(value) {
		const input = String(value == null ? '' : value).trim()
		const match = input.match(/^(\d+)(?:\.(\d*))?$/)
		if (!match) throw new Error('底度需为0至999999.99的非负十进制数，最多两位小数(精度0.01m³，即10L)')
		let fraction = match[2] || ''
		fraction = fraction.replace(/0+$/, '')
		if (fraction.length > 2) throw new Error('底度最多两位小数，精度为0.01m³(10L)')
		const whole = match[1].replace(/^0+(?=\d)/, '')
		if (whole.length > 6) {
			throw new Error('底度范围为0至999999.99m³，最多两位小数(精度0.01m³，即10L)')
		}
		const scaled = Number(whole) * 100 + Number((fraction + '00').slice(0, 2))
		if (!Number.isSafeInteger(scaled) || scaled > 99999999) {
			throw new Error('底度范围为0至999999.99m³，最多两位小数(精度0.01m³，即10L)')
		}
		return scaled
	}

	const HEADER = [0x68, 0x10]
	const END_BYTE = 0x16
	const ADDR_SIZE = 7
	const PREAMBLE = [0xfe, 0xfe, 0xfe]
	const BROADCAST_ADDR = 'AA AA AA AA AA AA AA'

	const CMD_TABLE = {
		0x01: { name: '读数据' },
		0x03: { name: '读表号' },
		0x04: { name: '阀控' },
		0x15: { name: '写表号' },
		0x16: { name: '写底度' },
		0x2b: { name: '读正向校准系数' },
		0x2c: { name: '读反向校准系数' },
	}
	// 数据标识: 请求/应答共用同一对, 部分设备固件接受两种字节序
	const IDENT = {
		0x01: [0x90, 0x1f],
		0x03: [0x0a, 0x81],
		0x04: [0xa0, 0x17],
		0x15: [0xa0, 0x18],
		0x16: [0xa0, 0x16],
		0x2b: [0x03, 0x00],
		0x2c: [0x03, 0x00],
	}
	// CJ/T 188-2004 表8: 写标准时间与阀控共用 CTR_3=04H, 靠数据标识 A015 区分
	const IDENT_TIME = [0xa0, 0x15]
	function isCalibReadCmd(cmd) {
		return cmd === 0x2b || cmd === 0x2c
	}
	function isTimeIdent(id0, id1) {
		return (id0 === IDENT_TIME[0] && id1 === IDENT_TIME[1]) || (id0 === IDENT_TIME[1] && id1 === IDENT_TIME[0])
	}
	function identMatches(cmd, id0, id1) {
		if (cmd === 0x01 && id0 === 0x1e && id1 === 0x90) return true
		if (cmd === 0x04 && isTimeIdent(id0, id1)) return true
		if (isCalibReadCmd(cmd)) return id0 === 0x03 && id1 === 0x00
		const p = IDENT[cmd]
		if (!p) return false
		return (id0 === p[0] && id1 === p[1]) || (id0 === p[1] && id1 === p[0])
	}
	const VALVE_OP = { 0x55: '开阀', 0x99: '关阀', 0x77: '除锈' }
	const VALVE_STATE = { 0: '开', 1: '关', 3: '异常/未知' }

	function decodeStatus2(b) {
		// 线序: byte0=厂内预留(factoryReserved1) byte1=打包位: bit0-1阀门状态 bit2电量状态
		if (!b || b.length < 2) return '(数据不足)'
		const packed = b[1]
		const valve = packed & 0x3
		const battery = (packed >> 2) & 0x1
		return '阀门状态=' + (VALVE_STATE[valve] || ('未知(' + valve + ')')) + ' 电量状态=' + (battery ? '低电' : '正常')
	}

	function isBroadcastAddr(addr) {
		for (let i = 0; i < addr.length; i++) if (addr[i] !== 0xaa) return false
		return true
	}
	// CJ/T 188 地址域 A0~A6 低字节在前, 表号按 A6→A0 读出(如 02 41 26 02 02 04 90 → 90040202264102)
	function addrToMeterNo(addr) {
		return bcdDecodeBE(Array.from(addr).reverse())
	}
	// 下发时按表号填写(与解析显示一致), 组帧时倒成地址域的低字节在前; 全 A(可带空格) = 广播
	function meterNoToAddr(str, label) {
		const s = String(str == null ? '' : str).replace(/\s+/g, '')
		if (/^[Aa]{14}$/.test(s)) return new Uint8Array(ADDR_SIZE).fill(0xaa)
		if (!/^\d{14}$/.test(s)) throw new Error(label + '需为 14 位数字(如 90040202264102), 全 A = 广播')
		const out = new Uint8Array(ADDR_SIZE)
		for (let i = 0; i < ADDR_SIZE; i++) out[ADDR_SIZE - 1 - i] = parseInt(s.substr(i * 2, 2), 16)
		return out
	}
	function describeAddr(addr) {
		return hexbytes(addr) + (isBroadcastAddr(addr) ? ' (广播,全部通配)' : ' (表号=' + addrToMeterNo(addr) + ')')
	}

	// 实时时间 YYYYMMDDhhmmss 7字节BCD; 按标准 6.4.2 多字节数据低字节先传: ss mm hh DD MM YY(低) YY(高)
	function timeToBcdLe(d) {
		const digits = String(d.getFullYear()).padStart(4, '0')
			+ [d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()].map(v => String(v).padStart(2, '0')).join('')
		const out = new Uint8Array(7)
		for (let i = 0; i < 7; i++) out[6 - i] = parseInt(digits.substr(i * 2, 2), 16)
		return out
	}
	function bcdLeToTimeStr(b) {
		const s = bcdDecodeBE(Array.from(b).reverse())
		return s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8) + ' ' + s.slice(8, 10) + ':' + s.slice(10, 12) + ':' + s.slice(12, 14)
	}
	// 空串 = 本机当前时间; 否则接受 "YYYY-MM-DD hh:mm:ss" / "YYYYMMDDhhmmss"
	function parseTimeInput(v) {
		const str = String(v || '').trim()
		if (!str) return new Date()
		const m = /^(\d{4})\D?(\d{2})\D?(\d{2})\D*(\d{2})\D?(\d{2})\D?(\d{2})$/.exec(str)
		if (!m) throw new Error('时间格式需为 YYYY-MM-DD hh:mm:ss (留空=本机当前时间)')
		const d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6])
		if (d.getFullYear() !== +m[1] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[3] || d.getHours() !== +m[4] || d.getMinutes() !== +m[5] || d.getSeconds() !== +m[6]) {
			throw new Error('时间不合法: ' + str)
		}
		return d
	}

	function checksum(bytes, len) {
		let s = 0
		for (let i = 0; i < len; i++) s = (s + bytes[i]) & 0xff
		return s
	}

	// ===== 请求内容构造 (dataLen = 2标识 + 1序号 + content.length) =====
	function buildContent(cmd, seq, opt) {
		switch (cmd) {
			case 0x01: // 读数据: 无请求参数
			case 0x03: // 读表号: 无请求参数
			case 0x2b: // 读正向校准系数: 数据域固定 03 00 00, 无附加参数
			case 0x2c: // 读反向校准系数: 数据域固定 03 00 00, 无附加参数
				return new Uint8Array(0)
			case 0x04: { // 阀控: 1字节操作码; 写标准时间: 7字节实时时间
				if (opt.time) return timeToBcdLe(opt.time)
				const op = (opt.valveOp != null ? opt.valveOp : 0x55) & 0xff
				if (!VALVE_OP[op]) throw new Error('阀控操作码非法(需 0x55/0x99/0x77)')
				return new Uint8Array([op])
			}
			case 0x15: { // 写表号: 新表号7字节
				const addr = meterNoToAddr(opt.newAddr, '新表号')
				if (isBroadcastAddr(addr)) throw new Error('新表号不能是广播地址')
				return addr
			}
			case 0x16: { // 写底度: 4字节小端BCD, 帧上单位为10L(见设备固件 comToLittleEndianBCDArrayToUnsignedInt(...)×10); 面板按 m³ 输入,这里转换
				return intToBcdLe(degreeM3To10L(opt.degreeM3), 4)
			}
			default:
				throw new Error('不支持的功能码 ' + hexByte(cmd))
		}
	}

	// ===== 下行构造 =====
	W.cjt188BuildDownFrame = function (opt) {
		opt = opt || {}
		const cmd = (typeof opt.cmd === 'string') ? parseInt(opt.cmd, 16) : opt.cmd
		if (!CMD_TABLE[cmd]) throw new Error('不支持的功能码 ' + opt.cmd)
		const addr = meterNoToAddr(opt.addr, '表号')
		const seq = isCalibReadCmd(cmd) ? 0 : ((opt.seq != null ? opt.seq : 0) & 0xff)
		const commuStatus = opt.commuStatus ? 1 : 0
		const content = buildContent(cmd, seq, opt)
		const ident = cmd === 0x01 && opt.extendedRead ? [0x1e, 0x90] : (cmd === 0x04 && opt.time) ? IDENT_TIME : IDENT[cmd]
		const dataLen = 2 + 1 + content.length

		const frame = new Uint8Array(13 + dataLen)
		frame.set(HEADER, 0)
		frame.set(addr, 2)
		frame[9] = (cmd & 0x3f) | ((commuStatus & 1) << 6) // dataFrom=0(下行请求)
		frame[10] = dataLen
		frame[11] = ident[0]
		frame[12] = ident[1]
		frame[13] = seq
		frame.set(content, 14)
		const cs = checksum(frame, 14 + content.length)
		frame[14 + content.length] = cs
		frame[15 + content.length] = END_BYTE
		if (!opt.preamble) return frame
		// 前导码 FE FE FE 在帧头之前, 不参与校验和
		const withPre = new Uint8Array(PREAMBLE.length + frame.length)
		withPre.set(PREAMBLE, 0)
		withPre.set(frame, PREAMBLE.length)
		return withPre
	}

	W.skUltrasonicBuildDownFrame = function (opt) {
		return W.cjt188BuildDownFrame(Object.assign({}, opt, { extendedRead: true }))
	}

	// 下发帧时间更新：若是包含时间的 188 下行帧 (写标准时间)，将时间更新为当前最新时间并重算校验和 CS
	W.cjt188UpdateFrameTime = function (bytes, now) {
		if (!bytes || bytes.length < 23) return false
		let p = 0
		while (p < bytes.length && bytes[p] === 0xFE) p++
		if (p >= bytes.length || bytes[p] !== 0x68) return false
		if (bytes.length !== p + 23) return false
		if ((bytes[p + 9] & 0x3f) !== 0x04) return false
		if (bytes[p + 10] !== 0x0A) return false
		const id0 = bytes[p + 11], id1 = bytes[p + 12]
		if (!isTimeIdent(id0, id1)) return false
		if (bytes[p + 22] !== END_BYTE) return false

		const timeBytes = timeToBcdLe(now || new Date())
		for (let i = 0; i < 7; i++) {
			bytes[p + 14 + i] = timeBytes[i]
		}
		const cs = checksum(bytes.subarray(p), 21)
		bytes[p + 21] = cs
		return true
	}

	function fmtFloat32(v) {
		if (!Number.isFinite(v)) return String(v)
		if (v === 0) return '0'
		const r = Math.round(v * 1e6) / 1e6
		return r !== 0 ? String(r) : String(Number(v.toPrecision(6)))
	}
	function decodeCalibFloats(content, label, errors) {
		if (content.length < 28) {
			errors.push(label + '应答内容长度不足(需28字节，实际' + content.length + '字节)')
			return ''
		}
		if (content.length > 28) {
			errors.push(label + '应答内容长度异常(需28字节，实际' + content.length + '字节)')
		}
		let allZero = true
		for (let i = 0; i < 28; i++) {
			if (content[i] !== 0) { allZero = false; break }
		}
		if (allZero) return label + ' = 读取失败 (全0)'
		const view = new DataView(content.buffer, content.byteOffset, 28)
		const vals = []
		for (let i = 0; i < 7; i++) vals.push(fmtFloat32(view.getFloat32(i * 4, true)))
		return label + ' = [' + vals.join(', ') + '] (小流量→大流量)'
	}

	// 901E: TLV; 累计量为小端 uint32 m³ + uint16 L + 单位码。
	function decodeExtended(content, errors) {
		const names = ['软件版本', '正向累计流量', '反向累计流量', '瞬时流量', '水温', '环境温度', '压力', '电池电压', '状态', '净累计流量', '净流量方向']
		const lengths = [8, 7, 7, 5, 2, 2, 2, 2, 3, 7, 3]
		const lines = []
		if (!content.length) errors.push('拓展读数据应答内容为空')
		for (let pos = 0; pos < content.length;) {
			if (pos + 2 > content.length) { errors.push('拓展字段头长度不足'); break }
			const tag = content[pos++], len = content[pos++]
			const name = names[tag] || ('未知字段 ' + hexByte(tag))
			if (pos + len > content.length) { errors.push(name + '内容长度不足'); break }
			const data = content.subarray(pos, pos + len)
			pos += len
			if (lengths[tag] !== undefined && len !== lengths[tag]) {
				errors.push(name + '长度错误(需' + lengths[tag] + '字节)')
				continue
			}
			const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
			let value = hexBytesSpaced(data)
			if (tag === 0) {
				// ASCII 版本串后 8 位: 协议末位 + 上行方式 + 日期(YYMMDD); 旧固件发的是前 8 位, 只显示原串
				const ascii = String.fromCharCode.apply(null, Array.from(data, c => c >= 0x20 && c < 0x7f ? c : 0x2e))
				const m = /^(.)([A-Za-z])(\d{6})$/.exec(ascii)
				value = '"' + ascii + '"' + (m ? ' (协议末位=' + m[1] + ' 上行=' + m[2] + ' 日期=' + m[3] + ')' : '') + ' [' + value + ']'
			} else if (tag === 1 || tag === 2 || tag === 9) {
				const m3 = view.getUint32(0, true), liters = view.getUint16(4, true)
				if (liters > 999) errors.push(name + '余量升超出0–999')
				if (data[6] !== 0x29) errors.push(name + '单位标识不支持: ' + hexByte(data[6]))
				value = m3 + '.' + String(liters).padStart(3, '0') + ' m³'
			} else if (tag === 3) {
				value = view.getInt32(0, true) + ' (单位标识=' + hexByte(data[4]) + ')'
			} else if (tag === 4 || tag === 5) {
				value = (view.getInt16(0, true) / 10).toFixed(1) + ' °C'
			} else if (tag === 6) {
				value = String(view.getUint16(0, true)) + ' (原始值)'
			} else if (tag === 7) {
				value = (view.getUint16(0, true) / 100).toFixed(2) + ' V'
			} else if (tag === 8) {
				value += ' (低电=' + !!(data[2] & 0x40) + ' 空管=' + !!(data[2] & 0x10)
					+ ' 计量异常=' + !!(data[2] & 0x08) + ' 电池拆卸=' + !!(data[2] & 0x04) + ')'
			} else if (tag === 10) {
				value = data[0] === 0 ? '正向' : data[0] === 1 ? '反向' : '未知(' + data[0] + ')'
			}
			lines.push(name + ' = ' + value)
		}
		return lines.join('\n')
	}

	// ===== 查找帧 (跳过应答帧可能带的 FE FE FE 前导) =====
	W.cjt188FindFrame = function (bytes, opt) {
		const b = (bytes instanceof Uint8Array) ? bytes : new Uint8Array(bytes || [])
		const empty = { found: false, offset: 0, length: b.length, frame: b, prefix: 0, suffix: 0 }
		for (let i = 0; i + 11 <= b.length; i++) {
			if (b[i] !== HEADER[0] || b[i + 1] !== HEADER[1]) continue
			const dataLen = b[i + 10]
			if (dataLen < 3) continue
			const total = 13 + dataLen
			if (i + total > b.length) continue
			if (b[i + total - 1] !== END_BYTE) continue
			if (checksum(b.subarray(i), total - 2) !== b[i + total - 2]) continue
			const frame = new Uint8Array(b.subarray(i, i + total))
			return { found: true, offset: i, length: total, frame, prefix: i, suffix: b.length - i - total }
		}
		return empty
	}

	// ===== 解析 =====
	W.cjt188ParseFrame = function (bytes, opt) {
		const raw = (bytes instanceof Uint8Array) ? bytes : new Uint8Array(bytes || [])
		let frameOffset = 0
		while (raw[frameOffset] === 0xfe) frameOffset++
		const b = raw.subarray(frameOffset)
		const result = { raw: Array.from(raw), frameOffset, ok: false, errors: [], fields: {} }
		const errors = result.errors
		if (b.length < 2) { errors.push('长度不足,缺少帧头 68 10'); return result }
		if (b[0] !== HEADER[0] || b[1] !== HEADER[1]) {
			errors.push('帧头不匹配(需 68 10,实际 ' + hexBytesSpaced(b.subarray(0, 2)) + ')')
			if (b.length >= 16 && b[0] === 0x68 && b[9] === 0x95 && b[10] === 3 &&
				b[11] === 0xa0 && b[12] === 0x18 && b[15] === END_BYTE && checksum(b, 14) === b[14]) {
				errors.push('疑似写表号应答地址偏移错误：0x10 被表号覆盖，请检查设备固件；此报文不能作为有效帧')
			}
			return result
		}
		if (b.length < 11) { errors.push('长度不足,缺少数据长度字段'); return result }
		const dataLen = b[10]
		if (dataLen < 3) { errors.push('数据长度不足,至少需3字节(数据标识2字节+序号1字节)'); return result }
		const total = 13 + dataLen
		if (b.length < total) { errors.push('长度不足,需 ' + total + ' 字节,实际 ' + b.length); return result }
		if (b[total - 1] !== END_BYTE) errors.push('帧尾非 0x16')
		const csCalc = checksum(b, total - 2)
		const csGot = b[total - 2]
		result.csOk = csCalc === csGot
		result.endOk = b[total - 1] === END_BYTE
		if (csCalc !== csGot) errors.push('校验和不符,计算=' + hexByte(csCalc) + ' 实际=' + hexByte(csGot))

		const addr = b.subarray(2, 9)
		const ctrl = b[9]
		const cmd = ctrl & 0x3f
		const commuStatus = (ctrl >> 6) & 1
		const dataFrom = (ctrl >> 7) & 1
		const id0 = b[11], id1 = b[12]
		const seq = b[13]
		const content = b.subarray(14, 14 + Math.max(0, dataLen - 3))
		const cmdDef = CMD_TABLE[cmd]
		const isTime = cmd === 0x04 && isTimeIdent(id0, id1)
		if (cmdDef && !identMatches(cmd, id0, id1)) errors.push('数据标识与功能码不匹配')

		result.dir = dataFrom ? 'up' : 'down'
		result.ctrl = ctrl
		result.dataLen = dataLen
		result.fields = {
			方向: dataFrom ? '↑ 应答(设备→平台)' : '↓ 请求(平台→设备)',
			表号: describeAddr(addr),
			功能码: { value: hexByte(cmd), name: isTime ? '写标准时间' : cmdDef ? cmdDef.name : '未知' },
			通讯状态: commuStatus,
			数据标识: hexByte(id0) + ' ' + hexByte(id1),
			序号: seq,
		}

		if (cmdDef) {
			switch (cmd) {
				case 0x01:
					if (id0 === 0x1e && id1 === 0x90) {
						result.decoded = dataFrom ? decodeExtended(content, errors) : '(拓展读数据请求 901E, 无参数)'
					} else if (dataFrom && content.length >= 19) {
						const f1 = bcdLeToInt(content.subarray(0, 4)), u1 = content[4]
						const f2 = bcdLeToInt(content.subarray(5, 9)), u2 = content[9]
						const status = content.subarray(17, 19)
						result.decoded = '当前累计流量 BCD值=' + f1 + ' 单位标识=' + hexByte(u1)
							+ '\n日结算流量 BCD值=' + f2 + ' 单位标识=' + hexByte(u2)
							+ '\n(单位标识→实际数值的换算需按现场协议约定, 本工具只还原 BCD 原始值)'
							+ '\n' + decodeStatus2(status)
					} else if (!dataFrom) {
						result.decoded = '(读数据请求, 无参数)'
					} else {
						errors.push('读数据应答内容长度不足(需≥19字节)')
					}
					break
				case 0x03:
					result.decoded = dataFrom ? '表号即上方地址字段' : '(读表号请求, 无参数)'
					break
				case 0x04:
					if (isTime) {
						if (dataFrom) result.decoded = '(写标准时间应答, 无数据内容)'
						else if (content.length >= 7) result.decoded = '实时时间 = ' + bcdLeToTimeStr(content.subarray(0, 7))
						else errors.push('写标准时间请求内容长度不足(需7字节)')
					} else if (!dataFrom && content.length >= 1) {
						result.decoded = '阀控操作 = ' + (VALVE_OP[content[0]] || ('未知(' + hexByte(content[0]) + ')'))
					} else if (dataFrom && content.length >= 2) {
						result.decoded = decodeStatus2(content)
					} else {
						result.decoded = dataFrom ? '(应答内容长度不足)' : '(请求内容长度不足)'
					}
					break
				case 0x15:
					result.decoded = !dataFrom
						? (content.length >= ADDR_SIZE ? '新表号 = ' + describeAddr(content.subarray(0, ADDR_SIZE)) : '(内容长度不足)')
						: '写入后表号即上方地址字段'
					break
				case 0x16:
					if (!dataFrom) {
						if (content.length >= 4) {
							const literL = bcdLeToInt(content.subarray(0, 4)) * 10
							result.decoded = '底度 = ' + literL + ' L (' + (literL / 1000).toFixed(3) + ' m³)'
						} else {
							result.decoded = '(内容长度不足)'
						}
					} else {
						result.decoded = '(写底度应答, 无数据内容)'
					}
					break
				case 0x2b:
				case 0x2c: {
					const label = cmd === 0x2b ? '正向校准系数' : '反向校准系数'
					if (seq !== 0) errors.push('数据域前缀第3字节非 0x00 (实际 ' + hexByte(seq) + ')')
					if (!dataFrom) {
						if (content.length > 0) errors.push('读' + label + '请求应无附加数据')
						result.decoded = '(读' + label + '请求 ' + hexByte(cmd).slice(2) + ' 03, 无参数)'
					} else {
						result.decoded = decodeCalibFloats(content, label, errors)
					}
					break
				}
			}
		}

		result.ok = errors.length === 0
		return result
	}

	W.cjt188FormatFrame = function (r) {
		let h = '<div class="sk-parse">'
		h += '<div class="sk-parse-bar">' + (r.ok ? '✓' : '✗') + '</div>'
		const f = r.fields || {}
		const cells = []
		for (const k in f) {
			const v = f[k]
			const val = (v != null && typeof v === 'object' && v.name !== undefined) ? (v.value + ' (' + escHtml(v.name) + ')') : escHtml(String(v))
			cells.push({ name: k, value: val })
		}
		if (cells.length) {
			const COLS = 3
			h += '<table class="sk-parse-grid"><tbody>'
			for (let i = 0; i < cells.length; i += COLS) {
				h += '<tr>'
				for (let j = 0; j < COLS; j++) h += '<td class="sk-parse-hdr">' + (cells[i + j] ? escHtml(cells[i + j].name) : '') + '</td>'
				h += '</tr><tr>'
				for (let j = 0; j < COLS; j++) h += '<td>' + (cells[i + j] ? cells[i + j].value : '') + '</td>'
				h += '</tr>'
			}
			h += '</tbody></table>'
		}
		if (r.decoded) {
			h += '<div class="sk-parse-tlvs"><details class="sk-parse-tag" open><summary>数据域解析</summary>' +
				'<div class="sk-parse-items"><pre style="white-space:pre-wrap;margin:0;">' + escHtml(r.decoded) + '</pre></div></details></div>'
		}
		if (r.errors && r.errors.length) {
			h += '<div class="sk-parse-errors">'
			for (const e of r.errors) h += '<div>' + escHtml(e) + '</div>'
			h += '</div>'
		}
		h += '</div>'
		return h
	}

	// 日志「解析」格式的视图模型（渲染与转义见 js/parse-view.js）；不是 188 帧返回 null
	W.cjt188LogView = function (r) {
		const PV = W.ParseView
		const f = r && r.fields
		if (!f || !f.功能码) return null
		const up = r.dir === 'up'
		const ext = f.功能码.value === '0x01' && f.数据标识 === '0x1E 0x90'
		const m = {
			title: ext ? '拓展读数据' : f.功能码.name,
			code: f.功能码.value,
			dir: r.dir,
			subject: { label: '表号', value: f.表号.replace(/^.+ \(表号=(\d+)\)$/, '$1') },
			badges: [{ text: up ? '应答' : '请求', kind: 'info' }],
			meta: [['数据标识', f.数据标识], ['序号', f.序号], ['控制码', hexByte(r.ctrl)], ['数据长度', r.dataLen]],
			notes: [],
			sections: [],
			errors: [],
		}
		if (up && f.通讯状态) m.badges.push({ text: '异常应答', kind: 'bad', title: '控制码 bit6 = 1（从站异常应答）' })
		if (r.csOk && r.endOk) m.badges.push({ text: '校验 ✓', kind: 'ok', title: '校验和与帧尾正确' })
		else m.badges.push({ text: r.csOk ? '帧尾✗' : '校验✗', kind: 'bad', title: r.csOk ? '帧尾不是 0x16' : '校验和不符' })
		if (r.decoded) {
			const text = r.decoded.replace(/^(.+?) BCD值=(\S+) 单位标识=(\S+)$/gm, '$1 = BCD $2（单位标识 $3）')
			const parsed = PV.linesToPairs(text)
			if (parsed.pairs.length) m.sections.push({ title: '数据域', pairs: parsed.pairs })
			parsed.notes.forEach(t => m.notes.push({ text: t.replace(/^\((.*)\)$/, '$1'), kind: 'info' }))
		}
		m.errors = (r.errors || []).slice()
		return m
	}

	W.cjt188ByteMap = function (r) {
		const bytes = (r.raw instanceof Uint8Array) ? r.raw : Uint8Array.from(r.raw || [])
		const offset = r.frameOffset || 0
		const raw = bytes.subarray(offset)
		const n = raw.length
		const map = new Array(bytes.length).fill('')
		for (let i = 0; i < offset; i++) map[i] = '前导 = FE (不参与校验)'
		if (n < 13 || raw[0] !== HEADER[0] || raw[1] !== HEADER[1] || raw[10] < 3) return map
		const dataLen = raw[10]
		const set = (off, len, tip) => { for (let k = 0; k < len; k++) if (off + k < n) map[offset + off + k] = tip }
		set(0, 2, '帧头 = 68 10')
		set(2, ADDR_SIZE, '表号 = ' + describeAddr(raw.subarray(2, 9)))
		set(9, 1, '控制码 = ' + hexByte(raw[9]) + ' (功能码=' + hexByte(raw[9] & 0x3f) + ', 方向=' + ((raw[9] >> 7) & 1 ? '应答' : '请求') + ')')
		set(10, 1, '数据长度 = ' + dataLen)
		set(11, 2, '数据标识 = ' + hexByte(raw[11]) + ' ' + hexByte(raw[12]))
		set(13, 1, '序号 = ' + raw[13])
		const contentLen = Math.max(0, dataLen - 3)
		const cmd = raw[9] & 0x3f
		const dataFrom = (raw[9] >> 7) & 1
		if (contentLen > 0) {
			if (isCalibReadCmd(cmd) && dataFrom && contentLen >= 28 && 14 + 28 <= n) {
				const label = cmd === 0x2b ? '正向校准系数' : '反向校准系数'
				const view = new DataView(raw.buffer, raw.byteOffset + 14, 28)
				for (let i = 0; i < 7; i++) {
					set(14 + i * 4, 4, label + '[' + (i + 1) + '] = ' + fmtFloat32(view.getFloat32(i * 4, true)))
				}
				if (contentLen > 28) set(14 + 28, contentLen - 28, '多余数据')
			} else {
				set(14, contentLen, '数据内容')
			}
		}
		const total = 13 + dataLen
		if (total - 2 < n) set(total - 2, 1, '校验和')
		if (total - 1 < n) set(total - 1, 1, '帧尾 = 16')
		return map
	}

	// ===== 协议注册 =====
	function mountCjt188Panel(protoId) {
		const isUltra = protoId === 'sk-ultrasonic'
		const title = document.getElementById('cjt188-down-title')
		if (title) title.textContent = isUltra ? '188协议（超声）下行下发' : '188协议下行下发'
		const cmdSel = document.getElementById('cjt188-down-cmd')
		const readOption = cmdSel ? cmdSel.querySelector('option[value="0x01"]') : null
		if (readOption) readOption.textContent = isUltra ? '0x01 拓展读流量 (901E)' : '0x01 读数据'
		if (cmdSel && typeof cmdSel.querySelectorAll === 'function') {
			const ultraOpts = cmdSel.querySelectorAll('option[data-ultra-only]')
			for (let i = 0; i < ultraOpts.length; i++) {
				ultraOpts[i].hidden = !isUltra
				ultraOpts[i].disabled = !isUltra
			}
		}
		if (cmdSel && !isUltra && /^0x2[bc]$/i.test(cmdSel.value || '')) {
			cmdSel.value = '0x01'
		}
		if (cmdSel && typeof cmdSel._cjt188Sync === 'function') cmdSel._cjt188Sync()
		const preview = document.getElementById('cjt188-down-preview')
		if (preview) preview.value = ''
		const card = document.getElementById('cjt188-down-card')
		if (card) card.style.display = ''
	}
	function unmountCjt188Panel() {
		const card = document.getElementById('cjt188-down-card')
		if (card) card.style.display = 'none'
	}
	function tryRegister() {
		if (typeof W.registerProtocol !== 'function') { setTimeout(tryRegister, 50); return }
		W.registerProtocol('cjt188', {
			name: '188协议',
			builtin: true,
			source: 'builtin',
			description: 'CJ/T 188 户用计量仪表通信协议',
			parseFrame: W.cjt188ParseFrame,
			formatFrame: W.cjt188FormatFrame,
			logView: W.cjt188LogView,
			findFrame: W.cjt188FindFrame,
			byteMap: W.cjt188ByteMap,
			buildDownFrame: W.cjt188BuildDownFrame,
			updateFrameTime: W.cjt188UpdateFrameTime,
			presets: [],
			mountPanel: function () { mountCjt188Panel('cjt188') },
			unmountPanel: unmountCjt188Panel,
		})
		W.registerProtocol('sk-ultrasonic', {
			name: '188协议（超声）',
			builtin: true,
			source: 'builtin',
			description: 'CJ/T 188 超声拓展协议（901E 流量读取 / 东剑校准系数）',
			parseFrame: W.cjt188ParseFrame,
			formatFrame: W.cjt188FormatFrame,
			logView: W.cjt188LogView,
			findFrame: W.cjt188FindFrame,
			byteMap: W.cjt188ByteMap,
			buildDownFrame: W.skUltrasonicBuildDownFrame,
			updateFrameTime: W.cjt188UpdateFrameTime,
			presets: [],
			mountPanel: function () { mountCjt188Panel('sk-ultrasonic') },
			unmountPanel: unmountCjt188Panel,
		})
		const sel = document.getElementById('serial-protocol-select')
		if (sel && ['cjt188', 'sk-ultrasonic'].includes(W._activeProtocol)) sel.value = W._activeProtocol
		initDownUi()
	}

	// ===== 下行下发面板 =====
	function initDownUi() {
		const cmdSel = document.getElementById('cjt188-down-cmd')
		if (!cmdSel || cmdSel.dataset.cjt188Init) return
		cmdSel.dataset.cjt188Init = '1'

		const addrEl = document.getElementById('cjt188-down-addr')
		const addrResetBtn = document.getElementById('cjt188-down-addr-reset')
		const seqEl = document.getElementById('cjt188-down-seq')
		const preambleEl = document.getElementById('cjt188-down-preamble')
		const paramGroup = document.getElementById('cjt188-down-param-group')
		const paramLabel = document.getElementById('cjt188-down-param-label')
		const paramVal = document.getElementById('cjt188-down-param-val')
		const paramSel = document.getElementById('cjt188-down-param-sel')
		const errEl = document.getElementById('cjt188-down-err')
		const buildBtn = document.getElementById('cjt188-down-build')
		const sendBtn = document.getElementById('cjt188-down-send')
		const preview = document.getElementById('cjt188-down-preview')

		// 旧版按帧字节顺序存空格分隔 HEX, 转成表号显示; 新版存 14 位表号, 不会再匹配这个格式
		let savedAddr = localStorage.getItem('cjt188DownAddr') || BROADCAST_ADDR
		if (/^([0-9A-Fa-f]{2} ){6}[0-9A-Fa-f]{2}$/.test(savedAddr) && !/^[Aa\s]+$/.test(savedAddr)) {
			const legacy = savedAddr.split(' ').reverse().join('')
			savedAddr = /^\d{14}$/.test(legacy) ? legacy : BROADCAST_ADDR
		}
		addrEl.value = savedAddr
		seqEl.value = localStorage.getItem('cjt188DownSeq') || '1'
		if (preambleEl) {
			preambleEl.checked = localStorage.getItem('cjt188DownPreamble') !== '0'
			preambleEl.addEventListener('change', () => localStorage.setItem('cjt188DownPreamble', preambleEl.checked ? '1' : '0'))
		}

		if (addrResetBtn) {
			addrResetBtn.addEventListener('click', () => {
				addrEl.value = BROADCAST_ADDR
				localStorage.setItem('cjt188DownAddr', BROADCAST_ADDR)
			})
		}

		function showErr(msg) { if (errEl) errEl.textContent = msg || '' }

		function onCmdChange() {
			const cmd = parseInt(cmdSel.value, 16)
			if (seqEl) seqEl.disabled = isCalibReadCmd(cmd)
			paramVal.style.display = 'none'
			paramSel.style.display = 'none'
			paramGroup.style.display = ''
			if (cmdSel.value === 'time') {
				paramLabel.textContent = '时间'
				paramVal.style.display = ''
				paramVal.placeholder = '留空=本机当前时间, 或 2026-01-01 12:00:00'
				paramVal.value = ''
				return
			}
			switch (cmd) {
				case 0x04:
					paramLabel.textContent = '阀控操作'
					paramSel.style.display = ''
					paramSel.innerHTML = ''
					for (const k in VALVE_OP) {
						const o = document.createElement('option')
						o.value = hexByte(k)
						o.textContent = hexByte(k) + ' ' + VALVE_OP[k]
						paramSel.appendChild(o)
					}
					break
				case 0x15:
					paramLabel.textContent = '新表号(14位数字)'
					paramVal.style.display = ''
					paramVal.placeholder = '如 90040202264102'
					paramVal.value = ''
					break
				case 0x16:
					paramLabel.textContent = '底度(m³)'
					paramVal.style.display = ''
					paramVal.placeholder = '精度0.01m³(10L)，如 12.34'
					paramVal.value = '0'
					break
				default:
					paramGroup.style.display = 'none'
			}
		}
		cmdSel._cjt188Sync = onCmdChange
		cmdSel.addEventListener('change', onCmdChange)
		onCmdChange()

		function buildFrame() {
			showErr('')
			try {
				const isTime = cmdSel.value === 'time'
				const cmd = isTime ? 0x04 : parseInt(cmdSel.value, 16)
				const opt = {
					addr: addrEl.value,
					cmd,
					seq: parseInt(seqEl.value, 10) || 0,
					preamble: preambleEl ? preambleEl.checked : true,
				}
				if (isTime) opt.time = parseTimeInput(paramVal.value)
				if (cmd === 0x04 && !isTime) opt.valveOp = parseInt(paramSel.value, 16)
				if (cmd === 0x15) opt.newAddr = paramVal.value
				if (cmd === 0x16) opt.degreeM3 = paramVal.value
				const ultrasonic = document.getElementById('serial-protocol-select').value === 'sk-ultrasonic'
				const frame = ultrasonic ? W.skUltrasonicBuildDownFrame(opt) : W.cjt188BuildDownFrame(opt)
				const addrNorm = addrEl.value.replace(/\s+/g, '')
				localStorage.setItem('cjt188DownAddr', /^[Aa]{14}$/.test(addrNorm) ? BROADCAST_ADDR : addrNorm)
				if (!isCalibReadCmd(cmd)) {
					const nextSeq = ((opt.seq + 1) & 0xff)
					seqEl.value = String(nextSeq)
					localStorage.setItem('cjt188DownSeq', String(nextSeq))
				}
				return frame
			} catch (e) {
				showErr(e.message)
				return null
			}
		}

		buildBtn.addEventListener('click', () => {
			const frame = buildFrame()
			if (frame && preview) preview.value = hexBytesSpaced(frame)
		})
		sendBtn.addEventListener('click', () => {
			const frame = buildFrame()
			if (!frame) return
			if (preview) preview.value = hexBytesSpaced(frame)
			const globalPreview = document.getElementById('serial-protocol-down-preview')
			if (globalPreview) globalPreview.value = hexBytesSpaced(frame)
			const sendEl = document.getElementById('serial-protocol-send')
			if (sendEl) sendEl.click()
		})
	}

	tryRegister()
})()
