window.SK_TAG_NAME = {
	'1': '基础数据', '2': '核心数据', '3': '终端参数', '4': '告警数据',
	'5': '周期数据', '6': '密集数据', '7': '透传数据', '8': '图片数据',
	'9': '日结数据', '10': '信息查询码', '11': '处理结果码',
	'12': '平台回复码',
	'20': '温度周期上报', '21': '压力周期上报', '22': '环境温度周期上报',
	'23': '电导率周期上报', '24': 'pH周期上报', '25': '浊度周期上报',
	'26': '余氯周期上报', '27': '瞬时流量周期上报',
	'30': '超声波表参数', '31': '超声波表状态参数',
	'32': '摄像表参数', '33': '总线采集器参数', '34': '无磁传感器参数',
	'35': 'LoRa/LoRaWAN参数', '36': '阀控参数', '37': '蓝牙参数',
	'38': '通讯认证参数', '39': '告警参数', '40': '蜂窝搜网参数',
	'62': '渗漏噪声数据', '63': '渗漏音频数据', '64': '渗漏仪运行参数',
	'66': 'eSIM管理',
	'90': '总线采集器数据',
	'91': '设备运行信息', '92': '设备上行信息', '93': '控制指令',
	'94': '总线表周期数据', '95': '总线表周期数据', '96': '总线表周期数据',
	'97': '总线表周期数据', '98': '总线表周期数据', '99': '总线表周期数据',
	'254': '错误日志记录'
}

window.SK_MANUFACTURER = { 1: '厂商A', 2: '厂商B' }

window.SK_PROTOCOL_VERSION = { 1: '旧版本', 2: '当前版本' }

window.SK_RESULT_CODES = {
	Tag11: {
		0: '信息收到处理中', 1: '处理成功', 2: '消息有误无法解析',
		3: '超出可执行范围', 4: '操作失败'
	}
}

window.SK_PLATFORM_REPLY = {
	Tag12: { ID0: { 0: '处理失败', 1: '处理成功' } }
}

window.SK_FUNC_CODES = {
	'0x01': { name: '参数设置', reqTags: [3, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 66], ack: '0x81' },
	'0x02': { name: '终端数据上报', ack: '0x82', ackTag: 12 },
	'0x03': { name: '信息查询', reqTag: 10, ack: '0x83', ackTags: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 21, 22, 23, 24, 25, 26, 27, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 62, 63, 64, 66, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 254] },
	'0x04': { name: '数据透传', reqTag: 7, ack: '0x84', ackTag: 7 },
	'0x11': { name: '指令操作', reqTag: 93, ack: '0x91', ackTag: 93 },
	// 应答功能码: 0x81/0x91 的 TLV Value 为处理结果码(见 Tag11), 非参数原值
	'0x81': { name: '参数设置应答', resultValue: true },
	'0x82': { name: '终端数据上报应答' },
	'0x83': { name: '信息查询应答' },
	'0x84': { name: '数据透传应答' },
	'0x91': { name: '指令操作应答', resultValue: true }
}

window.SK_TAGS = {
	'1': [
		{ id: 0, name: 'IMEI', type: 'BYTE[15]', desc: 'NB模组设备识别编码 ASCII' },
		{ id: 1, name: 'IMSI', type: 'BYTE[15]', desc: '移动用户识别码 ASCII' },
		{ id: 2, name: 'ICCID', type: 'BYTE[20]', desc: '集成电路卡识别码/SIM卡号 ASCII' },
		{ id: 3, name: '用户表号', type: 'BYTE[10]', desc: 'BCD 高位补0 可由用户指定规则' },
		{ id: 4, name: '设备唯一编码', type: 'BYTE[7]', desc: 'BCD 高位补0 公司统一定义' },
		{ id: 5, name: '固件版本信息', type: 'BYTE[16]', desc: '见固件版本定义规则 高位补0 ASCII' },
		{ id: 6, name: '终端实时时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss 必须上报', unit: 'BCD' },
		{ id: 7, name: '超声波水表主机版本', type: 'BYTE[8]', desc: 'HEX码 高位在前' },
		{ id: 8, name: '摄像表主机版本', type: 'BYTE[8]', desc: 'HEX码 高位在前' },
		{ id: 9, name: '基表号', type: 'BYTE[10]', desc: 'BCD 高位补0 分体表可不传' },
		{ id: 10, name: 'NB模组固件版本号', type: 'Char[32]', desc: 'ASCII 不足32位补0x00' },
		{ id: 11, name: '蓝牙表MAC地址', type: 'BYTE[6]', desc: 'HEX码 高位在前' },
		{ id: 12, name: '通讯模组型号', type: 'BYTE[16]', desc: '16位ASCII' },
		{ id: 13, name: '调试信息', type: 'BYTE[32]', desc: "协议预留 本工具按 MCU 异常现场解析: magic 'FL'+版本+标志(异常类型/栈帧/PSP/T位/VECTTBL) IPSR 2B 保留 2B CFSR 出错地址 PC LR SP 时间戳 各4B LE; magic/版本/长度不符按原始 hex 显示", dec: { t: 'faultRec' } },
		{ id: 14, name: '传感器ID号', type: 'BYTE[10]', desc: 'BCD 高位补0' }
	],
	'2': [
		{ id: 0, name: '冻结累计流量', type: 'BYTE[4]', desc: 'Uint32 LE 单位同Tag3-ID29基准水量无则1L 全FF异常' },
		{ id: 1, name: '冻结累计正流量', type: 'BYTE[4]', desc: 'Uint32 LE 单位同基准水量' },
		{ id: 2, name: '冻结累计逆流量', type: 'BYTE[4]', desc: 'Uint32 LE 单位同基准水量' },
		{ id: 3, name: '当前水温', type: 'BYTE[2]', desc: 'int16 LE signed 0.1℃', unit: '0.1℃', dec: { t: 'num' } },
		{ id: 4, name: '冻结采集时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 5, name: '日最高流量', type: 'BYTE[2]', desc: '单位1L/h' },
		{ id: 6, name: '日最高流量时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 7, name: '日最高水压', type: 'BYTE[2]', desc: 'kPa' },
		{ id: 8, name: '日最高水压时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 9, name: '当前实时累计流量', type: 'BYTE[4]', desc: 'Uint32 LE 单位同基准水量 时间对应Tag1-ID6 全FF异常' },
		{ id: 10, name: '通信电池电压', type: 'BYTE[2]', desc: '0.01V' },
		{ id: 11, name: '工作电流', type: 'BYTE[2]', desc: 'uA' },
		{ id: 12, name: '阀门状态', type: 'BYTE', desc: '0关 1开 2半开 3异常未知 4未检测到' },
		{ id: 13, name: '结算日累计流量', type: 'BYTE[4]', desc: 'Uint32 LE 单位同基准水量 结算日累计水量' },
		{ id: 14, name: '结算日时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 15, name: '计量电池电压', type: 'BYTE[2]', desc: '0.01V' },
		{ id: 16, name: '应用平台数据实际上报时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 17, name: '环境温度', type: 'BYTE[2]', desc: 'int16 LE signed 0.1℃' },
		{ id: 18, name: '水质电导率', type: 'BYTE[2]', desc: 'us/cm' },
		{ id: 19, name: '水质pH值', type: 'BYTE', desc: '0.1pH' },
		{ id: 20, name: '水质浑浊度', type: 'BYTE[2]', desc: '0.1NTU' },
		{ id: 21, name: '水质余氯', type: 'BYTE[2]', desc: '0.1mg/L' },
		{ id: 22, name: '应急状态', type: 'BYTE', desc: '0正常 1-3应急开阀次数' },
		{ id: 23, name: '冻结净累积流量（大口径）', type: 'BYTE[1+7]', desc: 'BYTE0状态bit0异常 BYTE1-7有符号LE 单位同基准水量' },
		{ id: 24, name: '冻结正累积流量（大口径）', type: 'BYTE[1+7]', desc: 'BYTE0状态bit0异常 BYTE1-7无符号LE 单位同基准水量' },
		{ id: 25, name: '冻结逆累积流量（大口径）', type: 'BYTE[1+7]', desc: 'BYTE0状态bit0异常 BYTE1-7无符号LE 单位同基准水量' },
		{ id: 26, name: '日最高瞬时流量（大口径）', type: 'BYTE[1+3]', desc: 'BYTE0状态bit0异常 BYTE1-3有符号LE 单位同基准水量(假设基准1L则L/h)' },
		{ id: 27, name: '当前实时净累积流量（大口径）', type: 'BYTE[1+7]', desc: 'BYTE0状态bit0异常 BYTE1-7有符号LE 单位同基准水量' },
		{ id: 28, name: '结算日净累积流量（大口径）', type: 'BYTE[1+7]', desc: 'BYTE0状态bit0异常 BYTE1-7有符号LE 单位同基准水量' },
		{ id: 29, name: '基准水量', type: 'BYTE', desc: '0=1000L 1=100L 2=10L 3=1L 4=100mL 5=10mL 6=1mL 每圈', dec: { t: 'enum', map: { 0: '1000L每圈', 1: '100L每圈', 2: '10L每圈', 3: '1L每圈', 4: '100mL每圈', 5: '10mL每圈', 6: '1mL每圈' } } },
		{ id: 30, name: '通讯电池电量', type: 'BYTE', desc: '0-100%' },
		{ id: 31, name: '计量电池电量', type: 'BYTE', desc: '0-100%' },
		{ id: 32, name: '阀门电池电量', type: 'BYTE', desc: '0-100%' },
		{ id: 33, name: '阀门电池电压', type: 'BYTE[2]', desc: '0.01V' }
	],
	'3': [
		// 过流/反流阈值: 协议为 Uint32 LE 单位 L/h（非 IEEE float；如 35 0c 00 00 = 3125）
		{ id: 0, name: '过流告警阈值', type: 'BYTE[4]', desc: 'Uint32 LE 单位L/h 可按口径自动重置', dec: { t: 'num', unit: 'L/h' } },
		{ id: 1, name: '持续过流告警时间', type: 'BYTE', desc: '分钟 默认30', dec: { t: 'num', unit: '分钟' } },
		{ id: 2, name: '反流告警阈值', type: 'BYTE[4]', desc: 'Uint32 LE 单位L/h 可按口径自动重置', dec: { t: 'num', unit: 'L/h' } },
		{ id: 3, name: '持续反流告警时间', type: 'BYTE', desc: '分钟 默认30', dec: { t: 'num', unit: '分钟' } },
		{ id: 4, name: '电压告警阈值', type: 'BYTE[2]', desc: 'Uint16 LE 0.01V', dec: { t: 'num', unit: 'V', scale: 0.01 } },
		{ id: 5, name: '即时告警ID', type: 'BYTE[2]', desc: '16位位域 bit0磁干扰 bit1机电分离 bit2过流 bit3反流 bit4水温 bit5水压 bit6厚膜采样 bit7存储 bit8防冻 bit9漏水 bit10环境温度 bit11-15保留', dec: { t: 'bits', fields: [
			{ bits: 0, name: '磁干扰', map: { 0: '无', 1: '有' } },
			{ bits: 1, name: '机电分离', map: { 0: '无', 1: '有' } },
			{ bits: 2, name: '过流', map: { 0: '无', 1: '有' } },
			{ bits: 3, name: '反流', map: { 0: '无', 1: '有' } },
			{ bits: 4, name: '水温', map: { 0: '无', 1: '有' } },
			{ bits: 5, name: '水压', map: { 0: '无', 1: '有' } },
			{ bits: 6, name: '厚膜采样', map: { 0: '无', 1: '有' } },
			{ bits: 7, name: '存储', map: { 0: '无', 1: '有' } },
			{ bits: 8, name: '防冻', map: { 0: '无', 1: '有' } },
			{ bits: 9, name: '漏水', map: { 0: '无', 1: '有' } },
			{ bits: 10, name: '环境温度', map: { 0: '无', 1: '有' } }
		] } },
		{ id: 6, name: '服务器地址端口', type: 'BYTE[32]', desc: 'ASCII ip与端口逗号分隔' },
		{ id: 7, name: 'APN信息', type: 'BYTE[32]', desc: '驻网后从模组读取 ASCII' },
		{ id: 8, name: '上报时间参数', type: 'BYTE[1+1+2]', desc: '起始DD+hh+最大上报时长(分钟,预留)', dec: { t: 'reportTime' } },
		{ id: 9, name: '上报频率（间隔）', type: 'BYTE[2]', desc: '单位分钟 0不上报 须30整数倍', dec: { t: 'num', unit: '分钟' } },
		{ id: 10, name: '上报重发次数', type: 'BYTE', desc: '默认1 0-4次' },
		{ id: 11, name: '上报重发间隔', type: 'BYTE', desc: '分钟 默认20' },
		{ id: 12, name: '数据采样间隔', type: 'BYTE[2]', desc: '分钟 1-1440 须30整数倍' },
		{ id: 13, name: '结算日参数', type: 'BYTE[1+1]', desc: '起始日1B+结算日间隔(天)1B' },
		{ id: 14, name: '密集数据采样起始时间', type: 'BYTE', desc: '小时 0-23 当天有效', dec: { t: 'num', unit: '时' } },
		{ id: 15, name: '密集数据采样间隔', type: 'BYTE', desc: '分钟 默认5 须5整数倍', dec: { t: 'num', unit: '分钟' } },
		{ id: 16, name: 'SN密钥', type: 'BYTE[16]', desc: 'ASCII' },
		{ id: 17, name: '计量底度', type: 'BYTE[4]', desc: 'Uint32 LE 单位L', dec: { t: 'num', unit: 'L' } },
		{ id: 18, name: '水表口径', type: 'BYTE', desc: '1—15口径 2—20 … 14—300；0xFF未设置', dec: { t: 'enum', map: {
			1: 'DN15', 2: 'DN20', 3: 'DN25', 4: 'DN32', 5: 'DN40', 6: 'DN50', 7: 'DN65',
			8: 'DN80', 9: 'DN100', 10: 'DN125', 11: 'DN150', 12: 'DN200', 13: 'DN250', 14: 'DN300'
		} } },
		{ id: 19, name: '用户表号', type: 'BYTE[10]', desc: 'BCD 高位补0' },
		{ id: 20, name: '水表实时时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 21, name: '维护后台服务器地址端口', type: 'BYTE[32]', desc: 'ASCII ip与端口逗号分隔' },
		{ id: 22, name: '维护后台上报频率（间隔）', type: 'BYTE[2]', desc: '单位分钟 0不上报 须1440整数倍', dec: { t: 'num', unit: '分钟' } },
		{ id: 23, name: '通信方式', type: 'BYTE', desc: 'bit7-5运营商 bit4-0协议:0UDP 1TCP 2OneNet 3OCCoap 4AEP 5MQTT 6SSL 7DTSL 8MQTT_SSL 9LwM2M 10HTTP 11BLE', dec: { t: 'bits', fields: [
			{ bits: [7, 5], name: '运营商', map: { 0: '通用', 1: '移动', 2: '电信', 3: '联通' } },
			{ bits: [4, 0], name: '协议类型', map: { 0: 'UDP直连', 1: 'TCP', 2: 'OneNet', 3: 'OCCoap', 4: 'AEP', 5: 'MQTT', 6: 'SSL', 7: 'DTSL', 8: 'MQTT_SSL', 9: 'LwM2M', 10: 'HTTP', 11: 'BLE' } }
		] } },
		{ id: 24, name: '采集方式', type: 'BYTE', desc: '0未知 1数字状态 2厚膜 3光电 4脉冲 5无磁 6超声波 7电磁式 8摄像 9总线式 10无磁摄像' },
		{ id: 25, name: '设备唯一编码', type: 'BYTE[7]', desc: 'BCD 高位补0' },
		{ id: 26, name: '基表号', type: 'BYTE[10]', desc: 'BCD 高位补0' },
		{ id: 27, name: '维护后台上报时间参数', type: 'BYTE[1+1+2]', desc: 'DD+hh+最大上报时长(分钟,预留)', dec: { t: 'reportTime' } },
		{ id: 28, name: '脉冲形式', type: 'BYTE', desc: '0未知 1单脉冲 2双脉冲 3正反单脉冲 4方向单脉冲 5HRI 8三霍尔 9双霍尔' },
		{ id: 29, name: '基准水量', type: 'BYTE', desc: '0=1000L 1=100L 2=10L 3=1L 4=100mL 5=10mL 6=1mL 每圈', dec: { t: 'enum', map: { 0: '1000L每圈', 1: '100L每圈', 2: '10L每圈', 3: '1L每圈', 4: '100mL每圈', 5: '10mL每圈', 6: '1mL每圈' } } },
		{ id: 30, name: '基表整数位数', type: 'BYTE', desc: '字轮框内数字个数' },
		{ id: 31, name: '设备启用标志', type: 'BYTE', desc: '0停止 1启用 2运输模式' },
		{ id: 32, name: '设备校时类型', type: 'BYTE', desc: '0基站校时 1服务器校时' },
		{ id: 33, name: '环境温度高低温报警阈值', type: 'BYTE[2]', desc: 'int8 低温+高温', dec: { t: 'tempThresh' } },
		{ id: 34, name: '机电分离状态配置', type: 'BYTE', desc: '0未分离 1机电分离' },
		{ id: 35, name: '计量底度（正累积）（大口径）', type: 'BYTE[1+7]', desc: 'BYTE0状态bit0异常 BYTE1-7无符号LE 单位同基准水量' },
		{ id: 36, name: '计量底度（逆累积）（大口径）', type: 'BYTE[1+7]', desc: 'BYTE0状态bit0异常 BYTE1-7无符号LE 单位同基准水量' },
		{ id: 37, name: '设备功能开关', type: 'BYTE', desc: '设备功能开关(见修订2.47)' },
		{ id: 38, name: '计量模组启用开关', type: 'BYTE', desc: '0关闭 1开启' },
		{ id: 39, name: '电池参数', type: 'uint16[2]', desc: 'uint16[0]总容量10mAH uint16[1]起始容量10mAH', dec: { t: 'battery' } },
		{ id: 40, name: '维护平台连接模式', type: 'BYTE', desc: '0 IPV4 1 IPV6' },
		{ id: 41, name: '用水量功能超时时间', type: 'BYTE[2]', desc: '秒 0x00关闭用水量功能' },
		{ id: 42, name: '用户表号', type: 'BYTE[20]', desc: 'ASCII' },
		{ id: 43, name: '基表号', type: 'BYTE[20]', desc: 'ASCII' },
		{ id: 44, name: '上报定时点', type: 'BYTE[12]', desc: '6组定时点 每组时1B+分1B' },
		{ id: 45, name: 'LCD 显示单位配置', type: 'BYTE', desc: '默认 0x00，仅影响本机 LCD 显示，不改变协议上报或内部参数单位；设备未显示的物理量维度静默保留', dec: {
			t: 'bits', showHex: true, fields: [
				{ name: 'bit3–0 流量/体积', bits: [3, 0], map: { 0: 'm³、m³/h', 1: 'US gal、US GPM', 2: 'Imp gal、Imp GPM' }, unknown: '（预留）' },
				{ name: 'bit4 温度', bits: 4, map: { 0: '℃', 1: '℉' } },
				{ name: 'bit6–5 压力', bits: [6, 5], map: { 0: 'MPa' }, unknown: '（预留）' }
			]
		} }
	],
	'30': [
		{ id: 1, name: '流量点', type: 'BYTE[28]', desc: '7个4字节流量值' },
		{ id: 2, name: '正向时差', type: 'BYTE[28]', desc: '7个4字节正向值' },
		{ id: 3, name: '反向时差', type: 'BYTE[28]', desc: '7个4字节反向值' },
		{ id: 4, name: '通道1声速比值、补偿值', type: 'BYTE[4]', desc: '声速比值2B+补偿值2B' },
		{ id: 5, name: '通道2声速比值、补偿值', type: 'BYTE[4]', desc: '声速比值2B+补偿值2B' },
		{ id: 6, name: '通道3声速比值、补偿值', type: 'BYTE[4]', desc: '声速比值2B+补偿值2B' },
		{ id: 7, name: '通道4声速比值、补偿值', type: 'BYTE[4]', desc: '声速比值2B+补偿值2B' },
		{ id: 8, name: '窗口延时时间', type: 'BYTE[2]', desc: '0.1us' },
		{ id: 9, name: '流量补偿值', type: 'BYTE[2+2+2]', desc: '高温/常温/低温 各2B' },
		{ id: 10, name: '阈值电压', type: 'BYTE[1]', desc: '范围10-250' },
		{ id: 11, name: '压力零点值', type: 'BYTE[2]', desc: 'kPa' },
		{ id: 12, name: '压力零点值', type: 'BYTE[2]', desc: 'kPa' },
		{ id: 13, name: '压力启用状态', type: 'BYTE[1]', desc: '1启动 0未启用' },
		{ id: 14, name: '通道初始时间', type: 'BYTE[2+2+2+2]', desc: '通道1-4初始时间各2B' },
		{ id: 15, name: '始动静态阈值', type: 'BYTE[2]', desc: '10ps' },
		{ id: 16, name: '始动流速阈值', type: 'BYTE[2]', desc: 'L/h' },
		{ id: 17, name: '显示方式', type: 'BYTE[1]', desc: '00净=正-反 01净=正+反 02净=正' },
		{ id: 18, name: '显示范围', type: 'BYTE[1]', desc: '00电子式带正负 01机械式倒流减至全9' },
		{ id: 19, name: '管道正流系数', type: 'BYTE[4*7]', desc: 'float×7 小到大流量 全0表示读取失败', dec: { t: 'float32Array', count: 7, zeroLabel: '读取失败(全0)' } },
		{ id: 20, name: '管道反流系数', type: 'BYTE[4*7]', desc: 'float×7 小到大流量 全0表示读取失败', dec: { t: 'float32Array', count: 7, zeroLabel: '读取失败(全0)' } },
		{ id: 21, name: '超声管道号', type: 'BYTE[7]', desc: 'BCD 小端 高位补0' },
		{ id: 22, name: '检定流量值', type: 'BYTE[8]', desc: 'int64 LE signed 单位mL', dec: { t: 'int64le', unit: 'mL' } }
	],
	'31': [
		{ id: 1, name: '水温阈值范围', type: 'BYTE[2+2]', desc: '2字节上限+2字节下限' },
		{ id: 2, name: '水压阈值范围', type: 'BYTE[2+2]', desc: '2字节上限+2字节下限' },
		{ id: 3, name: '管道结构/声道', type: 'BYTE', desc: 'bit7-4管道结构(0铜管立柱/1铜管支架/2铜管阀控/3不锈钢阀控/4不锈钢支架/5不锈钢防冻/6塑管/7大口径球墨/8大口径不锈钢) bit3-0声道(1单/2双/4四)' },
		{ id: 4, name: '管道状态', type: 'BYTE', desc: '0满管 1空管 2半满管' },
		{ id: 5, name: '声速', type: 'BYTE[2+2]', desc: '2字节声速1+2字节声速2' },
		{ id: 6, name: '换能器故障', type: 'BYTE', desc: 'bit0-7换能器1-8:0正常1故障' },
		{ id: 7, name: '温度传感器故障', type: 'BYTE', desc: 'bit0水温 bit1环境温度' },
		{ id: 8, name: '压力传感器故障', type: 'BYTE', desc: 'bit0压力' },
		{ id: 9, name: '当天用水状态', type: 'BYTE', desc: '0未用水 1正常用水 2异常用水' },
		{ id: 10, name: '峰值电压', type: 'BYTE[16]', desc: '4通道正反峰值各2B(mV)' },
		{ id: 11, name: '通道声速', type: 'BYTE[8]', desc: '4通道声速各2B' },
		{ id: 12, name: '水表复位次数', type: 'BYTE[2]' },
		{ id: 13, name: '水表声速错误次数', type: 'BYTE[2]' },
		{ id: 14, name: '水表报错次数', type: 'BYTE[2]' },
		{ id: 15, name: '窗口延时时间', type: 'BYTE[2]', desc: '0.1us' },
		{ id: 16, name: '流量补偿值', type: 'BYTE[6]', desc: '高温2B+常温2B+低温2B' },
		{ id: 17, name: '阈值电压', type: 'BYTE[1]' },
		{ id: 18, name: '压力零点值', type: 'BYTE[2]', desc: 'kPa' },
		{ id: 19, name: '压力启用状态', type: 'BYTE[1]', desc: '1启动 0未启用' },
		{ id: 20, name: '通道初始时间', type: 'BYTE[8]', desc: '4通道初始时间各2B' },
		{ id: 21, name: '始动静态阈值', type: 'BYTE[2]', desc: '10ps' },
		{ id: 22, name: '始动流速阈值', type: 'BYTE[2]', desc: 'L/h' },
		{ id: 23, name: '正向最大流速', type: 'BYTE[4]', desc: 'L/h' },
		{ id: 24, name: '反向最大流速', type: 'BYTE[4]', desc: 'L/h' },
		{ id: 25, name: '主板电流状态', type: 'BYTE[1]', desc: 'bit7-4参考电流自检 bit3-0实际电流检测' },
		{ id: 26, name: '主板电流值', type: 'BYTE[4]', desc: 'uA' },
		{ id: 27, name: '管网渗漏情况', type: 'BYTE', desc: '0x00不漏 0x01渗漏' },
		{ id: 28, name: '渗漏特征值', type: 'BYTE', desc: '0-100' }
	],
	'32': [
		{ id: 1, name: '坐标', type: 'BYTE[18]', desc: 'Y X1-X8(16bit LE) 字轮坐标 Y0-480 X120-660' },
		{ id: 2, name: '字轮宽', type: 'BYTE[2]', desc: '0-25 字轮图片宽度' },
		{ id: 3, name: '字轮高', type: 'BYTE[2]', desc: '0-36 字轮图片高度' },
		{ id: 4, name: '字轮半高', type: 'BYTE[2]', desc: '0-36 半字时高度' },
		{ id: 5, name: '模板半高', type: 'BYTE[2]', desc: '0-36 模板半字高度' },
		{ id: 6, name: '字轮数', type: 'BYTE[1]', desc: '0-8 字轮个数 默认5' },
		{ id: 7, name: '二值化系数', type: 'BYTE[1]', desc: '0-100 默认20' },
		{ id: 8, name: '代码段', type: 'BYTE[1]', desc: '0-16 字轮模板类型' },
		{ id: 9, name: '灰度图片坐标', type: 'BYTE[2]', desc: '0-480 相对Y坐标' },
		{ id: 10, name: '图像格式', type: 'BYTE[1]', desc: 'bit3-0:0二值1半灰度2全灰度 bit7需识别 bit6需旋转90°' },
		{ id: 11, name: '图像品质', type: 'BYTE[1]', desc: '0-100 压缩系数 越大越清晰' },
		{ id: 12, name: '数据校验功能', type: 'BYTE[1]', desc: '预留' },
		{ id: 13, name: '数据差值', type: 'BYTE[2]', desc: '16位有符号 -32768~32767L' },
		{ id: 14, name: '图像色彩', type: 'BYTE[1]', desc: '预留' },
		{ id: 15, name: '相对坐标X', type: 'BYTE[2]', desc: '0-1600 灰度图片相对X' },
		{ id: 16, name: '闪光灯强度', type: 'BYTE[1]', desc: '0左边 1右边 2全开' },
		{ id: 17, name: '图片上传间隔', type: 'BYTE[2]', desc: '分钟 0不上报 须1440整数倍' },
		{ id: 18, name: '图片旋转角度', type: 'BYTE', desc: '度' }
	],
	'33': [
		{ id: 0, name: '总线表组', type: 'BYTE', desc: '默认为0' },
		{ id: 1, name: '总线表地址1', type: 'BYTE[7]', desc: 'BCD 小端 0或全FF删除该地址' },
		{ id: 2, name: '总线表地址2', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 3, name: '总线表地址3', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 4, name: '总线表地址4', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 5, name: '总线表地址5', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 6, name: '总线表地址6', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 7, name: '总线表地址7', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 8, name: '总线表地址8', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 9, name: '总线表地址9', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 10, name: '总线表地址10', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 11, name: '总线表地址11', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 12, name: '总线表地址12', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 13, name: '总线表地址13', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 14, name: '总线表地址14', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 15, name: '总线表地址15', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 16, name: '总线表地址16', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 17, name: '总线表地址17', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 18, name: '总线表地址18', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 19, name: '总线表地址19', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 20, name: '总线表地址20', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 21, name: '抄表日期(旧)', type: 'BYTE[32]', desc: 'BYTE[N]=1表示日期N需抄表 N=1-31' },
		{ id: 22, name: '抄表定时点', type: 'BYTE', desc: '0-23 时' },
		{ id: 23, name: '启动延时', type: 'BYTE', desc: '0-10秒' },
		{ id: 24, name: '抄表时长', type: 'BYTE', desc: '0-20秒' },
		{ id: 25, name: '总线表集抄', type: 'BYTE', desc: '0停止 1开始集抄' },
		{ id: 26, name: '批量操作总线表底度', type: 'BYTE[n]', desc: '分包:总包数+当前包+表数n+n*(序号1B+底度4B L)' },
		{ id: 27, name: '抄表日期', type: 'BYTE[4]', desc: 'bit0保留 bit1-31表示1-31号需抄表' },
		{ id: 28, name: '批量操作总线表地址', type: 'BYTE[n]', desc: '分包:总包数+当前包+表数n+n*(序号1B+地址7B BCD小端)' },
		{ id: 29, name: '采集机周期数据上报方式', type: 'BYTE', desc: '默认0x90=tag90 0x94=tag94' },
		{ id: 30, name: '485总线协议ID', type: 'BYTE', desc: '0-255' },
		{ id: 31, name: '485串口参数', type: 'BYTE', desc: 'bit6数据位 bit5停止位 bit4-3校验 bit2-0波特率' },
		{ id: 32, name: '数据类型上报开关', type: 'BYTE[4]', desc: '32bit位域 bit0-13对应各类数据' }
	],
	'34': [
		{ id: 1, name: '无磁传感器信号值（只读）', type: 'BYTE[2]', desc: 'BYTE1第一路 BYTE2第二路信号值', dec: { t: 'magSignal' } },
		{ id: 2, name: '计量过滤模式', type: 'BYTE', desc: '0常规 1开猫16ms滤波 2开猫32ms滤波 3开猫不计量' },
		{ id: 3, name: 'SENSOR参数', type: 'BYTES[6]', desc: 'EC200/EC1000: BADJ1 BADJ2 采样周期(HIGH SAMPLE) 预留 测量时长(CHC TIM)2B', dec: { t: 'sensorParam' } },
		{ id: 4, name: '模组型号（只读）', type: 'BYTE', desc: '0其他 1NV40 2JY20 3MS17' },
		{ id: 5, name: '采样距离', type: 'BYTE', desc: 'mm' },
		{ id: 6, name: '采样频率', type: 'BYTE', desc: 'ms' }
	],
	'35': [
		{ id: 1, name: '网络频率', type: 'BYTE[3]', desc: 'KHz 高字节在前 如485.000MHz=07 66 88' },
		{ id: 2, name: '设备逻辑地址', type: 'BYTE[4]', desc: '4字节 设备无线通信逻辑地址' },
		{ id: 3, name: '网络ID', type: 'BYTE[2]', desc: '2字节 高字节在前' },
		{ id: 4, name: '参数配置', type: 'BYTE[8]', desc: 'BYTE0:bit7第三方抄表 bit2低压关阀 bit1-0除锈周期 BYTE6-7通信开关时间点BCD' }
	],
	'36': [
		{ id: 1, name: '阀门自检日', type: 'BYTE', desc: '天 0-31 默认15' },
		{ id: 2, name: '关阀高频上报频率', type: 'BYTE', desc: '小时 1-24 默认2' },
		{ id: 3, name: '关阀高频上报周期', type: 'BYTE', desc: '天 1-30 默认3 原则不超过7' },
		{ id: 4, name: '应急开阀周期', type: 'BYTE', desc: '小时 1-72 默认24' },
		{ id: 5, name: '应急开阀次数', type: 'BYTE', desc: '次 1-3 默认1' },
		{ id: 6, name: '应急开阀功能', type: 'BYTE', desc: '1使能 0不使能 默认1' },
		{ id: 7, name: '低电压关阀功能', type: 'BYTE', desc: '1使能 0不使能 默认0' },
		{ id: 8, name: '低电压关阀周期', type: 'BYTE', desc: '天 1-45 默认30' },
		{ id: 9, name: '长时间磁/光干扰关阀功能', type: 'BYTE', desc: '1使能 0不使能 默认1' },
		{ id: 10, name: '长时间磁/光干扰关阀周期', type: 'BYTE', desc: '天 1-15 默认7' },
		{ id: 11, name: '关阀高频上报起止时间', type: 'BYTE[2]', desc: '整点 byte1起 默认6 byte2止 默认18', dec: { t: 'range', labels: ['阀控高频待机起始时间', '阀控高频待机结束时间'] } },
		{ id: 12, name: '开度调整时间参数', type: 'BYTE[16]', desc: 'byte0频率天 +4时段(起hh起mm开阀度0-100)' },
		{ id: 13, name: '阀控功能开关', type: 'BYTE', desc: '1开启 0关闭 默认1' },
		{ id: 14, name: '应急开阀限定用水量', type: 'BYTE[2]', desc: '10L' },
		{ id: 15, name: '表端截止用水读数', type: 'BYTE[8]', desc: '单位L 实时流量大于该值表端自动关阀' }
	],
	'37': [
		{ id: 0, name: '蓝牙表名称', type: 'char[16]', desc: 'ASCII 不足补0（M95等新固件为只读8位UID广播名）' },
		{ id: 1, name: '蓝牙表广播功能', type: 'BYTE[1]', desc: '0关闭 1开启' },
		{ id: 2, name: '蓝牙检索功能', type: 'BYTE[1]', desc: '0默认检索指定ID 其他预留' },
		{ id: 3, name: '蓝牙检索MAC地址', type: 'BYTE[6]', desc: '作为主机时检索的蓝牙MAC' },
		{ id: 4, name: '蓝牙分体阀表号', type: 'BYTE[10]', desc: 'BCD 高位补0' }
	],
	'38': [
		{ id: 0, name: '加密方式', type: 'BYTE', desc: '0不加密 1AES128 2AES256' },
		{ id: 1, name: '密钥Key', type: 'BYTE[32]', desc: 'AES128取前16字节 后16补0x00 全0则用Tag3-ID16' },
		{ id: 2, name: '填充方式', type: 'BYTE', desc: '0不填充' },
		{ id: 3, name: '密码工作模式', type: 'BYTE', desc: '0 ECB' },
		{ id: 4, name: '用户账号', type: 'char[32]', desc: '不足补0' },
		{ id: 5, name: '用户密码', type: 'char[32]', desc: '不足补0' },
		{ id: 6, name: '动态密钥加密功能', type: 'BYTE', desc: '0不使能 1使能' }
	],
	'39': [
		{ id: 1, name: '突发大用水告警参数', type: 'BYTE[8]', desc: '使能1B+正流持续时间2B(M)+正流阈值4B(L)+连续判断阈值1B(L)' },
		{ id: 2, name: '分时段低流量告警参数', type: 'BYTE[33]', desc: '使能1B+4分段(起止各2B m+分段流量4B L)' },
		{ id: 3, name: '持续小流量告警参数', type: 'BYTE[4]', desc: '持续时间2B(min)+流量阈值2B(L)' },
		{ id: 4, name: '逆流阶段预警阈值参数', type: 'BYTE[1+4+4+4]', desc: '使能1B(0关1开默认1)+一级逆流预警阈值4B(L,默认10)+二级逆流预警阈值4B(L,默认50)+三级逆流预警阈值4B(L,默认100)' }
	],
	'40': [
		{ id: 1, name: '锁定运营商', type: 'BYTE[6]', desc: 'ASCII MCC+MNC，尾部补0；全0自动选网', dec: { t: 'cellularOperator', zero: '自动选网' } },
		{ id: 2, name: '锁定频段', type: 'BYTE[8]', desc: '最多8个频段号，尾部补0；全0自动搜网', dec: { t: 'cellularBands', zero: '全频段自动搜网' } },
		{ id: 3, name: '锁定频点', type: 'BYTE[4]', desc: 'EARFCN uint32 LE，1~262143；全0自动选频', dec: { t: 'cellularEarfcn', zero: '自动选频' } },
		{ id: 4, name: '当前驻网运营商', type: 'BYTE[6]', desc: '只读，最近成功驻网的 MCC+MNC，ASCII 尾部补0', dec: { t: 'cellularOperator', zero: '未知' } },
		{ id: 5, name: '当前驻网频段', type: 'BYTE', desc: '只读，0表示未知或未驻网', dec: { t: 'cellularBands', zero: '未知或未驻网' } },
		{ id: 6, name: '当前驻网频点', type: 'BYTE[4]', desc: '只读，EARFCN uint32 LE，0表示未知', dec: { t: 'cellularEarfcn', zero: '未知' } },
		{ id: 7, name: '搜网状态与诊断信息', type: 'BYTE[6]', desc: '只读，锁频状态1B(0未锁频/1锁频生效中/2锁频失败已自动回退)+PDP协议族1B(0未知/1仅IPv4/2仅IPv6/3双栈)+最近搜网耗时2B(uint16 LE,0.1s)+RSRQ 1B(int8 dB,0x7F未知)+TxPower 1B(int8 dBm,0x7F未知)', dec: { t: 'cellularDiag' } }
	],
	'4': [
		{ id: 0, name: '通讯电池低电压报警', type: 'BYTE[1+7]', desc: 'BYTE1报警/0 BYTE2-8时间YYYYMMDDhhmmss' },
		{ id: 1, name: '磁干扰报警', type: 'BYTE[1+7]', desc: 'BYTE1报警/0 BYTE2-8时间' },
		{ id: 2, name: '机电分离报警', type: 'BYTE[1+7]', desc: 'BYTE1报警/0 BYTE2-8时间' },
		{ id: 3, name: '过流报警', type: 'BYTE[1+7+2]', desc: 'BYTE1报警/0 BYTE2-8时间 BYTE9-10最大流量L/h; 过流开始时间+最大流量见附' },
		{ id: 4, name: '反流报警', type: 'BYTE[1+7+2]', desc: 'BYTE1报警/0 BYTE2-8时间 BYTE9-10反流流量L/h' },
		{ id: 5, name: '水温报警', type: 'BYTE[1+7+2]', desc: 'BYTE1报警/0 BYTE2-8时间 BYTE9-10水温int16 LE 0.1℃' },
		{ id: 6, name: '水压报警', type: 'BYTE[1+7+2]', desc: 'BYTE1报警/0 BYTE2-8时间 BYTE9-10水压1KPa' },
		{ id: 7, name: '存储报警', type: 'BYTE[1+1+7]', desc: 'BYTE1报警/0 BYTE2(bit7-4对象1数据2参数 bit3-0介质1内FLASH/2内EEPROM/3外EEPROM/4外FLASH) BYTE3-9时间' },
		{ id: 8, name: '阀门告警', type: 'BYTE[1+7]', desc: 'BYTE1报警/0 BYTE2-8时间' },
		{ id: 9, name: '厚膜采样报警', type: 'BYTE[1+1+7]', desc: 'BYTE1报警/0 BYTE2(9红线/1黑线/2黄线/3绿线) BYTE3-9时间' },
		{ id: 10, name: '总线采样报警', type: 'BYTE[4+7]', desc: '32位int BIT0短路报警 BIT1-20对应表抄表失败 BYTE4-10时间' },
		{ id: 11, name: '防冻报警', type: 'BYTE[1+7]', desc: 'BYTE1报警 BYTE2-8时间' },
		{ id: 12, name: '漏水报警', type: 'BYTE[1+7]', desc: 'BYTE1报警 BYTE2-8时间' },
		{ id: 13, name: '环境温度报警', type: 'BYTE[1+7+2]', desc: 'BYTE1报警 BYTE2-8时间 BYTE9-10环境温度int16 LE 1℃' },
		{ id: 14, name: '总采表端告警', type: 'BYTE[1+n*(2+7+7)]', desc: 'BYTE1异常表数n 每块: 状态2B+表地址7B+时间7B' },
		{ id: 16, name: '总采总线短路报警', type: 'BYTE[1+7]', desc: 'BYTE1报警 BYTE2-8时间' },
		{ id: 17, name: '断电报警', type: 'BYTE[1+7]', desc: 'BYTE1报警 BYTE2-8时间' },
		{ id: 18, name: '传感器异常报警', type: 'BYTE[1+1+7]', desc: 'BYTE1报警 BYTE2异常次数 BYTE3-9时间' },
		{ id: 19, name: '远传模块低电压告警', type: 'BYTE[1+7]', desc: 'BYTE1报警 BYTE2-8时间YYYYMMDDhhmmss' },
		{ id: 20, name: '数据采集异常告警', type: 'BYTE[1+7]', desc: 'BYTE1报警 BYTE2-8时间YYYYMMDDhhmmss' },
		{ id: 21, name: '峰值电压告警', type: 'BYTE[1+1+7]', desc: 'BYTE1报警 BYTE2(bit3通道4 bit2通道3 bit1通道2 bit0通道1异常) BYTE3-8时间' },
		{ id: 22, name: '超声水表传感器异常报警', type: 'BYTE[1+1+7]', desc: 'BYTE1报警 BYTE2(bit3压力 bit2水温 bit1环境温度 bit0水质异常) BYTE3-8时间' },
		{ id: 23, name: '超声水表声速比值异常报警', type: 'BYTE[1+1+7]', desc: 'BYTE1报警 BYTE2(bit3通道4 bit2通道3 bit2通道2 bit0通道1异常) BYTE3-8时间' },
		{ id: 24, name: '电流异常告警', type: 'BYTE[1+1+7]', desc: 'BYTE1报警 BYTE2(bit1自检电流 bit0测试电流异常) BYTE3-8时间' },
		{ id: 25, name: '计量电池低电压告警', type: 'BYTE[1+7]', desc: 'BYTE1报警 BYTE2-8时间' },
		{ id: 26, name: '空管告警', type: 'BYTE[1+7]', desc: 'BYTE1报警 BYTE2-8时间' },
		{ id: 31, name: '突发大用水告警', type: 'BYTE[1+7+2]', desc: 'BYTE1报警 BYTE2-8时间 BYTE9-10用水流量' },
		{ id: 32, name: '分时段低流量告警', type: 'BYTE[1+7+1]', desc: 'BYTE1报警 BYTE2-8时间 BYTE9分段1-4' },
		{ id: 33, name: '持续小流量告警', type: 'BYTE[1+7+2]', desc: 'BYTE1报警 BYTE2-8时间 BYTE9-10用水流量' },
		{ id: 34, name: '逆流阶段告警', type: 'BYTE[1+7+1]', desc: 'BYTE1报警 BYTE2-8时间 BYTE9等级1-3' }
	],
	'5': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '数据记录间隔', type: 'BYTE[2]', desc: '默认30分钟' },
		{ id: 2, name: '记录个数', type: 'BYTE', desc: '记录个数' },
		{ id: 3, name: '记录值', type: 'BYTE[2]', desc: 'Int16 LE signed 周期累积流量 单位同基准水量' },
		{ id: 4, name: '记录值', type: 'BYTE[4]', desc: 'Uint32 LE 周期点总累积流量 单位同基准水量' },
		{ id: 5, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 0.1℃' },
		{ id: 6, name: '记录值', type: 'BYTE[2]', desc: 'kPa' },
		{ id: 7, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 环境温度0.1℃' },
		{ id: 8, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 电导率us/cm' },
		{ id: 9, name: '记录值', type: 'BYTE[2]', desc: '0.1pH' },
		{ id: 10, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 浊度0.1NTU' },
		{ id: 11, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 余氯0.1mg/L' },
		{ id: 12, name: '记录值', type: 'BYTE[4]', desc: 'int32 LE signed 瞬时流量L/h' },
		{ id: 13, name: '记录值', type: 'BYTE[4]', desc: 'int32 LE signed 周期流量(大口径) 单位同基准水量' },
		{ id: 14, name: '记录值', type: 'BYTE[1+7]', desc: 'BYTE0状态bit0未抄到 BYTE1-7有符号LE 总累积(大口径) 单位同基准水量' },
		{ id: 15, name: '记录值', type: 'BYTE[1+7]', desc: 'BYTE0状态bit0未抄到 BYTE1-7无符号LE 正累积(大口径) 单位同基准水量' },
		{ id: 16, name: '记录值', type: 'BYTE[1+7]', desc: 'BYTE0状态bit0未抄到 BYTE1-7无符号LE 逆累积(大口径) 单位同基准水量' },
		{ id: 17, name: '记录值', type: 'BYTE[1+3]', desc: 'BYTE0状态bit0未抄到 BYTE1-3有符号LE 瞬时流量(大口径)' },
		{ id: 18, name: '起始时间', type: 'BYTE[7]+BYTE[8]', desc: '周期历史数据(外贸): BCD起始时间+UTC时间戳8B+数据格式+起始值8B+记录个数2B+增量值' },
		{ id: 19, name: '记录值', type: 'BYTE[20]', desc: '用水量: 起始hhmmss3B+持续s2B+起始累计7B+用水量4B+最小瞬时2B+最大瞬时2B' },
		{ id: 20, name: '正逆累计历史', type: 'BYTE[n]', desc: '正逆双累计周期历史: BCD起始时间7B+UTC时间戳8B+间隔2B+数据格式1B(bit7-5当量)+起始正累计8B+起始逆累计8B+后续点数2B+N条变长记录(状态1B+正/逆数据)', dec: { t: 'period20' } }
	],
	'6': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss 可设置' },
		{ id: 1, name: '数据记录间隔', type: 'BYTE', desc: '固定5分钟' },
		{ id: 2, name: '记录个数', type: 'BYTE', desc: '记录个数' },
		{ id: 3, name: '记录值', type: 'BYTE[4]', desc: 'Uint16正累计2B+Uint16逆累计2B 固定间隔5min 单位同基准水量' },
		{ id: 4, name: '记录值', type: 'BYTE[4]', desc: 'Uint32 LE 密集时间点总累积流量 单位同基准水量 ID3与ID4二选一' }
	],
	'7': [
		{ id: 0, name: '透传数据', type: 'BYTE[n]', desc: 'N字节 设备收到后透传所有字节' }
	],
	'8': [
		{ id: 0, name: '采集时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '识别数据', type: 'BYTE[4+8]', desc: '本地识别结果4B+置信度8B(不解析)' },
		{ id: 2, name: '二值压缩图片', type: 'BYTE[1+1+2+n]', desc: '总包数1B+当前包序号1B(从0)+包长2B+包数据 每字轮二值图115B' },
		{ id: 3, name: '灰度图片', type: 'BYTE[1+1+2+n]', desc: '总包数1B+包序号1B+包长2B+包数据 JPEG起FFD8终FFD9' },
		{ id: 5, name: '单个字轮图片', type: 'BYTE[1+115]', desc: '字轮位置1B+二值化数据115B' }
	],
	'9': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss 第一个日结点时间' },
		{ id: 1, name: '记录个数', type: 'BYTE[1]', desc: '日结数据记录个数' },
		{ id: 2, name: '记录值', type: 'BYTE[4]', desc: 'Uint32 LE 日结点总累计流量 单位同基准水量' }
	],
	// Tag20-27: 历史周期上报(已整合进Tag5, 旧固件仍可能上报)
	'20': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '数据记录间隔', type: 'BYTE[2]', desc: '默认30分钟' },
		{ id: 2, name: '记录个数', type: 'BYTE', desc: '记录个数' },
		{ id: 3, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 0.1℃ 周期平均温度' }
	],
	'21': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '数据记录间隔', type: 'BYTE[2]', desc: '默认30分钟' },
		{ id: 2, name: '记录个数', type: 'BYTE', desc: '记录个数' },
		{ id: 3, name: '记录值', type: 'BYTE[2]', desc: 'kPa 周期平均压力' }
	],
	'22': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '数据记录间隔', type: 'BYTE[2]', desc: '默认30分钟' },
		{ id: 2, name: '记录个数', type: 'BYTE', desc: '记录个数' },
		{ id: 3, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 0.1℃ 周期平均环境温度' }
	],
	'23': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '数据记录间隔', type: 'BYTE[2]', desc: '默认30分钟' },
		{ id: 2, name: '记录个数', type: 'BYTE', desc: '记录个数' },
		{ id: 3, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed us/cm 周期平均电导率' }
	],
	'24': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '数据记录间隔', type: 'BYTE[2]', desc: '默认30分钟' },
		{ id: 2, name: '记录个数', type: 'BYTE', desc: '记录个数' },
		{ id: 3, name: '记录值', type: 'BYTE[2]', desc: '0.1pH 周期平均pH' }
	],
	'25': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '数据记录间隔', type: 'BYTE[2]', desc: '默认30分钟' },
		{ id: 2, name: '记录个数', type: 'BYTE', desc: '记录个数' },
		{ id: 3, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 0.1NTU 周期平均浊度' }
	],
	'26': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '数据记录间隔', type: 'BYTE[2]', desc: '默认30分钟' },
		{ id: 2, name: '记录个数', type: 'BYTE', desc: '记录个数' },
		{ id: 3, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 0.1mg/L 周期平均余氯' }
	],
	'27': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '数据记录间隔', type: 'BYTE[2]', desc: '默认30分钟' },
		{ id: 2, name: '记录个数', type: 'BYTE', desc: '记录个数' },
		{ id: 3, name: '记录值', type: 'BYTE[4]', desc: 'int32 LE signed L/h 周期瞬时流量' }
	],
	'62': [
		{ id: 0, name: '采集时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '噪声数据（分体）', type: 'BYTE[32]', desc: '传感器原始数据 分体式' },
		{ id: 2, name: '噪声数据（一体）', type: 'BYTE[110]', desc: '传感器原始数据 一体式 终端只读不处理' }
	],
	'63': [
		{ id: 0, name: '采集时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '音频文件（分体）', type: 'BYTE[1+1+2+n]', desc: '总包数1B+包序号1B+包长2B+包数据', dec: { t: 'imgPack' } },
		{ id: 2, name: '音频文件（一体）', type: 'BYTE[1+1+2+n]', desc: '总包数1B+包序号1B+包长2B+包数据', dec: { t: 'imgPack' } },
		{ id: 3, name: '当前声音分贝值', type: 'BYTE', desc: '当前声音分贝' },
		{ id: 4, name: '音频文件(自制)', type: 'BYTE[1+1+2+1+n]', desc: '总包数1B+包序号1B+包长2B+音源类型1B(0-2)+包数据', dec: { t: 'imgPack' } }
	],
	'64': [
		{ id: 0, name: '探头地址', type: 'BYTE[4]', desc: '传感器ID' },
		{ id: 1, name: '音频采集时间', type: 'BYTE', desc: '整时点 0-23' },
		{ id: 2, name: '采集持续时间', type: 'BYTE', desc: '分钟 默认120 最小5 最大240' },
		{ id: 3, name: 'AMP', type: 'BYTE', desc: '增益高低 0低 1高' },
		{ id: 4, name: '增益开关', type: 'BYTE', desc: '0关闭 1开启' },
		{ id: 5, name: '湿度报警阈值', type: 'BYTE', desc: '0-100% 大于该值报警' },
		{ id: 6, name: '压力报警阈值', type: 'BYTE[2]', desc: '小于该值报警' },
		{ id: 7, name: '噪声上传使能', type: 'BYTE', desc: '0x00不需要上报' },
		{ id: 8, name: '音频上传使能', type: 'BYTE', desc: '0x00不需要上报' },
		{ id: 9, name: '经纬度', type: 'BYTE[32]', desc: 'ASCII 坐标系 经度|纬度' },
		{ id: 10, name: '湿度', type: 'BYTE', desc: '0-100%' },
		{ id: 11, name: '温度', type: 'BYTE', desc: 'int8 -40~85℃' },
		{ id: 12, name: '压力', type: 'BYTE[2]', desc: '0.01kPa' },
		{ id: 13, name: '传感器错误标志', type: 'BYTE', desc: 'bit0传感器不能通讯 bit1噪声失败 bit2音频失败 bit3音频不完整 bit4参数错误' },
		{ id: 14, name: '传感器版本号', type: 'BYTE[16]', desc: '版本' },
		{ id: 15, name: '传感器电池电压', type: 'BYTE[2]', desc: '0.01V' },
		{ id: 16, name: '最后一次读取噪声数据', type: 'BYTE[8]', desc: '时间7B+状态1B' },
		{ id: 17, name: '最后一次读取音频数据', type: 'BYTE[8]', desc: '时间7B+状态1B' },
		{ id: 18, name: '内部校准数据', type: 'BYTE', desc: '最大255 一般10左右' },
		{ id: 19, name: '传感器内部时间', type: 'BYTE[8]', desc: '年月日时分秒星期+更新标志' },
		{ id: 20, name: '传感器TuDoTime', type: 'BYTE[8]', desc: '两组模式 起止时分/持续时间/模式' },
		{ id: 21, name: '当前噪声值（分贝）', type: 'BYTE', desc: '最大99' },
		{ id: 22, name: '增益倍数', type: 'BYTE', desc: '0-14' },
		{ id: 23, name: '参考频点', type: 'BYTE[2]', desc: 'uint16 单位10kHz eg9020→90.2MHz' },
		{ id: 24, name: '参考频点增益', type: 'BYTE', desc: '0-15' },
		{ id: 25, name: '参考频点信号值', type: 'BYTE', desc: '0-64 只读 需>50' },
		{ id: 26, name: '上报音源选择', type: 'BYTE', desc: '0正常 1参照 2相干音频' },
		{ id: 27, name: '参考音频时长', type: 'BYTE', desc: '0-3秒' },
		{ id: 28, name: '录制音频时长', type: 'BYTE', desc: '2-10秒' },
		{ id: 29, name: 'GNSS上报使能', type: 'BYTE', desc: '0关闭 1开启' },
		{ id: 30, name: '最后一次读取GNSS数据', type: 'BYTE[8]', desc: '时间7B+状态1B 0定位失败 1成功' },
		{ id: 31, name: '加速度计（陀螺仪）', type: 'BYTE[2]', desc: 'BYTE0俯仰角 BYTE1横滚角' },
		{ id: 200, name: '调试预留', type: 'BYTE[16]', desc: '平台不解析 设备调试' }
	],
	'90': [
		{ id: 0, name: '总线表个数', type: 'BYTE', desc: '1-20 也可至64' },
		{ id: 1, name: '抄表时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 2, name: '总线表列表', type: 'BYTE[n]', desc: 'N组:地址7B BCD小端+读数4B+状态2B+单位1B', dec: { t: 'busMeters', rec: 14 } },
		{ id: 3, name: '总线表列表(温压)', type: 'BYTE[n]', desc: 'N组:地址7B+读数4B+状态2B+单位1B+温度2B+压力2B', dec: { t: 'busMeters', rec: 18 } },
		{ id: 4, name: '总线表列表(水质)', type: 'BYTE[n]', desc: 'N组:地址7B+读数4B+状态2B+单位1B+温度2B+压力2B+环境温度2B+电导率2B+浊度2B+余氯2B', dec: { t: 'busMeters', rec: 26 } }
	],
	'91': [
		{ id: 0, name: 'MCU复位信息', type: 'BYTE[2+2+2]', desc: '累计复位2B+看门狗复位2B+低电压复位2B', dec: { t: 'resetInfo' } },
		{ id: 1, name: 'RTC超差记录', type: 'BYTE[1+7]', desc: '超差总次数1B+最近一次时间7B' },
		{ id: 2, name: '存储异常记录', type: 'BYTE[1+1+1+7]', desc: '异常总次数1B+修复失败次数1B(bit7-4参数bit3-0数据)+介质1B+时间7B', dec: { t: 'storageErr' } },
		{ id: 3, name: '阀门异常记录', type: 'BYTE[1+1+7]', desc: '异常次数1B+异常原因1B+时间7B' },
		{ id: 4, name: '模组异常记录', type: 'BYTE[2+2+2+2+2]', desc: 'AT不通2B+SIM异2B+驻网失败2B+后台交互失败2B+保留2B' },
		{ id: 5, name: '计量值更新记录', type: 'BYTE[1+7]', desc: 'BYTE1修改类型0底度/1基准水量 BYTE2-8时间' },
		{ id: 6, name: '复位记录', type: 'BYTE[1+4]', desc: 'BYTE1复位类型(0上电/看门狗/低压/hardfault/软指令) BYTE2-5 UTC时间戳低位在前', dec: { t: 'resetRec', map: { 0: '上电复位', 1: '看门狗复位', 2: '低压复位', 3: 'hardfault复位', 4: '软指令复位' } } }
	],
	'92': [
		{ id: 0, name: '终端上报成功次数', type: 'BYTE[2]' },
		{ id: 1, name: '终端上报失败次数', type: 'BYTE[2]' },
		{ id: 2, name: '模组当月活跃工作时长', type: 'BYTE[4]', desc: '秒' },
		{ id: 3, name: '模组上月活跃工作时长', type: 'BYTE[4]', desc: '秒' },
		{ id: 4, name: '本月上报标记', type: 'BYTE[4]', desc: '31bit位域 bit0保留 bit1-31对应1-31号 0成功/未上报置1' },
		{ id: 5, name: '上月上报标记', type: 'BYTE[4]', desc: '31bit位域 bit0保留 bit1-31对应1-31号' },
		{ id: 6, name: '接收信号强度CSQ', type: 'BYTE' },
		{ id: 7, name: '参考接收信号能量RSRP', type: 'BYTE[2]', desc: 'int16 LE signed' },
		{ id: 8, name: '信噪比SNR', type: 'BYTE[2]', desc: 'int16 LE signed' },
		{ id: 9, name: '信号覆盖等级', type: 'BYTE', desc: '0/1/2' },
		{ id: 10, name: '网络小区ID', type: 'BYTE[2]' },
		{ id: 11, name: '基站物理ID', type: 'BYTE[4]', desc: '基站唯一编码' },
		{ id: 12, name: '上行异常记录', type: 'BYTE[10]', desc: '时间6BCD+CSQ1B+环节1B(1AT失败/2无SIM/8驻网失败/11接入失败/13断网/99上报无应答)+预留2B', dec: { t: 'upErr' } },
		{ id: 13, name: '主站连接状态', type: 'BYTE', desc: 'bit7-6辅助注册 bit5-4辅助通信 bit3-2业务注册 bit1-0业务通信(0无/1成功/2失败/3保留)', dec: { t: 'bits', fields: [
			{ bits: [7, 6], name: '辅助主站注册状态', map: { 0: '无注册要求', 1: '注册成功', 2: '注册失败', 3: '保留' } },
			{ bits: [5, 4], name: '辅助主站通信状态', map: { 0: '无通信要求', 1: '通信成功', 2: '通信失败', 3: '保留' } },
			{ bits: [3, 2], name: '业务主站注册状态', map: { 0: '无注册要求', 1: '注册成功', 2: '注册失败', 3: '保留' } },
			{ bits: [1, 0], name: '业务主站通信状态', map: { 0: '无通信要求', 1: '通信成功', 2: '通信失败', 3: '保留' } }
		] } },
		{ id: 14, name: '信号强度RSSI', type: 'BYTE[2]', desc: 'int16 LE signed LoRa/LoRaWAN' }
	],
	'93': [
		{ id: 0, name: '开猫（上报）', type: 'BYTE', desc: '1业务数据(核心+告警) 2设备信息(基础+参数+运行+上行) 3全部 注:周期数据不上报', dec: { t: 'enum', map: { 1: '业务数据', 2: '设备信息', 3: '全部' } } },
		{ id: 1, name: '复位', type: 'BYTE', desc: '延时时间 秒 默认2' },
		{ id: 2, name: '初始化', type: 'BYTE', desc: '0数据初始化 1参数初始化 2恢复出厂 3信息初始化', dec: { t: 'enum', map: { 0: '数据初始化', 1: '参数初始化', 2: '恢复出厂', 3: '信息初始化' } } },
		{ id: 3, name: '阀门控制', type: 'BYTE', desc: '0关阀 1开阀 3除锈 4开关到位检测' },
		{ id: 4, name: '启动模组FOTA', type: 'BYTE', desc: '预留' },
		{ id: 5, name: '总线表底度设置', type: 'BYTE[1+(7+4)*n]', desc: '表数量1B+每表:地址7B高字节在前+底度4B(单位L)' },
		{ id: 6, name: '摄像表自动定位', type: 'BYTE[1]', desc: '1自动定位 应答:1+数据4B+置信度8B+坐标18B' },
		{ id: 7, name: '注册', type: 'BYTE', desc: '1业务平台 2维护平台 3both' },
		{ id: 8, name: '传感器校准', type: 'BYTE', desc: '1-N号传感器 255号' },
		{ id: 9, name: '摄像表抄实时数据', type: 'BYTE[1]', desc: '1读摄像 应答:1+数据4B+置信度8B' },
		{ id: 10, name: '总线表阀门控制', type: 'BYTE[1+(7+1)*n]', desc: '表数量1B+每表:地址7B BCD小端+阀门动作1B(0关1开3除锈)' },
		{ id: 11, name: '摄像校准无磁', type: 'BYTE' },
		{ id: 12, name: '休眠', type: 'BYTE', desc: '1整机休眠' },
		{ id: 13, name: '渗漏仪传感器唤醒', type: 'BYTE', desc: '1' },
		{ id: 14, name: '渗漏仪传感器休眠', type: 'BYTE', desc: '1' },
		{ id: 15, name: '渗漏仪器传感器噪声校准参数复位', type: 'BYTE', desc: '0xFF' },
		{ id: 16, name: '渗漏仪传感器立刻采样音频(5S)', type: 'BYTE', desc: '1' },
		{ id: 17, name: '阀门开阀度控制', type: 'BYTE', desc: '0-100' },
		{ id: 18, name: '阀门开关阀超时校准', type: 'BYTE', desc: '预留' },
		{ id: 19, name: '屏幕轮显', type: 'BYTE', desc: '预留' }
	],
	'10': [
		{ id: 0, name: '指定ID数据', type: 'BYTE[32]', desc: '2字节一组共16组 每组tag+id 不满补0xFF' },
		{ id: 1, name: '基础数据', type: 'NULL', desc: '响应返回tag1' },
		{ id: 2, name: '核心数据', type: 'NULL', desc: '响应返回tag2' },
		{ id: 3, name: '终端参数', type: 'NULL', desc: '响应返回tag3' },
		{ id: 4, name: '告警数据', type: 'NULL', desc: '响应返回tag4' },
		{ id: 5, name: '历史数据', type: 'BYTE[7]', desc: 'YYYYMMDDhhmmss 含核心/周期/告警/可选密集' },
		{ id: 6, name: '图片数据', type: 'BYTE', desc: '1二值压缩 2标准图片 3识别数据+二值压缩 响应tag8' },
		{ id: 7, name: '设备运行信息', type: 'NULL', desc: '响应返回tag91' },
		{ id: 8, name: '设备上行信息', type: 'NULL', desc: '响应返回tag92' },
		{ id: 9, name: '日结数据查询', type: 'BYTE[3+1]', desc: '起始日期3B+数据个数1B 响应tag9' },
		{ id: 10, name: '摄像表传感器参数', type: 'NULL', desc: '响应返回tag32' },
		{ id: 11, name: '总线采集器参数', type: 'NULL', desc: '响应返回tag33' },
		{ id: 12, name: '总线采集器数据', type: 'BYTE', desc: '0~64 0全表 1-64对应表 响应tag90' },
		{ id: 13, name: '无磁传感器参数', type: 'NULL', desc: '响应返回tag34(原34/13)' },
		{ id: 14, name: 'LoraWan参数', type: 'NULL', desc: '响应返回待定' },
		{ id: 15, name: '阀控参数', type: 'NULL', desc: '响应返回tag36' },
		{ id: 16, name: '总线采集器底度批量读取', type: 'BYTE', desc: '当前第几包(索引0起) 响应tag33 ID26' },
		{ id: 17, name: '总线采集器地址批量读取', type: 'BYTE', desc: '当前第几包(索引0起) 响应tag33 ID28' },
		{ id: 18, name: '蓝牙表参数', type: 'NULL', desc: '响应返回tag37' },
		{ id: 19, name: '渗漏仪器运行参数', type: 'NULL', desc: '响应返回tag64' },
		{ id: 20, name: '渗漏仪器噪声数据', type: 'NULL', desc: '响应返回tag62' },
		{ id: 21, name: '渗漏仪器音频数据', type: 'BYTE[4]', desc: 'BYTE0分体/一体 BYTE1日期/最新 BYTE2-3包序号 响应tag63' },
		{ id: 22, name: '通信认证参数', type: 'NULL', desc: '响应返回tag38' },
		{ id: 23, name: '错误日志数据', type: 'BYTE[6+1]', desc: '起始时间6BCD+读取条数 响应tag254' },
		{ id: 24, name: '历史冻结数据', type: 'BYTE[1]', desc: 'byte1=0往前30日 1=31-60日 按TAG5间隔1440分钟' },
		{ id: 30, name: '超声波表参数', type: 'NULL', desc: '响应返回tag30' },
		{ id: 31, name: '超声波表状态参数', type: 'NULL', desc: '响应返回tag31' },
		{ id: 34, name: '无磁传感器参数', type: 'NULL', desc: '响应返回tag34' },
		{ id: 35, name: 'Lora参数', type: 'NULL', desc: '响应返回tag35' },
		{ id: 40, name: '蜂窝搜网参数', type: 'NULL', desc: '响应返回tag40' },
		{ id: 66, name: 'eSIM信息', type: 'NULL', desc: '响应返回tag66 (ID0/ID1/ID2/ID3)' }
	],
	'66': [
		{ id: 0, name: 'EID', type: 'BYTE[16]', desc: '32位数字BCD 高位在前 全0x00表示未就绪', dec: { t: 'esimEid' } },
		{ id: 1, name: 'Profile列表', type: 'BYTE[1+22*n]', desc: '数量n(1B,0-8)+n*(20B ASCII ICCID+2B状态位域LE: bit0启禁用 bit2-1类型0运营1预置2测试3保留 bit3有待发通知 bit8禁删 bit9禁停 bit10客户隐藏 bit11保底种子卡)', dec: { t: 'esimProfiles' } },
		{ id: 2, name: '事务与缓存状态', type: 'BYTE[14]', desc: 'state(1B)+runtimeFlags(1B:bit0刷新中 bit1缓存就绪 bit2续传保活)+lastOp(1B)+failStage(1B)+moduleErrCode(2B LE)+opTime(7B BCD)+cacheAgeSec(1B)', dec: { t: 'esimStatus' } },
		{ id: 3, name: '待发通知摘要', type: 'BYTE[14]', desc: 'totalCount(1B,0xFF未读)+deleteCount(1B)+otherCount(1B)+headEvent(1B:0无1安装2启用3禁用4删除)+headIccidBcd(10B压缩BCD)', dec: { t: 'esimNtfSummary' } },
		{ id: 4, name: 'Profile下载触发', type: 'BYTE[n]', desc: 'mode(1B:0内网1近端XFER代理2预留)+acLen(1B)+AC(ASCII,脱敏)+ccLen(1B)+CC(ASCII,脱敏)', dec: { t: 'esimDownload' } },
		{ id: 5, name: '单卡管理触发', type: 'BYTE[21]', desc: 'op(1B:1启用切卡2禁用3删除)+20B ASCII ICCID', dec: { t: 'esimManage' } },
		{ id: 6, name: '通知队列操作触发', type: 'BYTE[1]', desc: 'op(1B:1同步待发通知2强清本地死通知)', dec: { t: 'esimNtfManage' } },
		{ id: 7, name: '卡管控策略配置', type: 'BYTE[22]', desc: 'op(1B:0设置1清空全部)+20B ASCII ICCID+policyMask(1B:bit0禁删 bit1禁停 bit2客户隐藏 bit3保底)', dec: { t: 'esimPolicy' } }
	],
	'11': [
		{ id: 0, name: '信息收到处理中', type: 'BYTE', desc: '结果码0' },
		{ id: 1, name: '处理成功', type: 'BYTE', desc: '结果码1' },
		{ id: 2, name: '消息有误无法解析', type: 'BYTE', desc: '结果码2' },
		{ id: 3, name: '超出可执行范围', type: 'BYTE', desc: '结果码3' },
		{ id: 4, name: '操作失败', type: 'BYTE', desc: '结果码4' }
	],
	'12': [
		{ id: 0, name: '处理结果', type: 'BYTE', desc: '0处理失败 1处理成功' }
	],
	// Tag94~99 总线表周期数据(功能相同, 多表分Tag)
	'94': [
		{ id: 0, name: '起始时间', type: 'BYTE[7]', desc: 'BCD YYYYMMDDhhmmss' },
		{ id: 1, name: '总线表地址', type: 'BYTE[7]', desc: 'BCD 小端' },
		{ id: 2, name: '总线表电压', type: 'BYTE[2]', desc: '不存在则不传' },
		{ id: 3, name: '总线表单位', type: 'BYTE', desc: '0=1000L 1=100L 2=10L 3=1L 适用ID6/7' },
		{ id: 4, name: '数据记录间隔', type: 'BYTE[2]', desc: '默认30分钟' },
		{ id: 5, name: '记录个数', type: 'BYTE', desc: '记录个数' },
		{ id: 6, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 周期累积流量' },
		{ id: 7, name: '记录值', type: 'BYTE[4]', desc: 'int32 LE signed 周期点总累积 全FF异常' },
		{ id: 8, name: '记录值', type: 'BYTE[2]', desc: '总线表状态 见附表' },
		{ id: 9, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 0.1℃ 温度' },
		{ id: 10, name: '记录值', type: 'BYTE[2]', desc: 'kPa 压力' },
		{ id: 11, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 0.1℃ 环境温度' },
		{ id: 12, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed us/cm 电导率' },
		{ id: 13, name: '记录值', type: 'BYTE[2]', desc: '0.1pH 周期平均PH' },
		{ id: 14, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 0.1NTU 浊度' },
		{ id: 15, name: '记录值', type: 'BYTE[2]', desc: 'int16 LE signed 0.1mg/L 余氯' },
		{ id: 16, name: '记录值', type: 'BYTE[4]', desc: 'int32 LE signed L/h 最大瞬时流量' },
		{ id: 17, name: '记录值', type: 'BYTE[4]', desc: 'int32 LE signed 周期累积流量(大口径) 单位同基准水量' },
		{ id: 18, name: '记录值', type: 'BYTE[1+7]', desc: '总累积大口径 BYTE0状态bit0未抄到 BYTE1-7有符号LE 单位同基准水量' },
		{ id: 19, name: '记录值', type: 'BYTE[1+7]', desc: '正累积大口径 BYTE0状态 bit0未抄到 BYTE1-7无符号LE 单位同基准水量' },
		{ id: 20, name: '记录值', type: 'BYTE[1+7]', desc: '逆累积大口径 BYTE0状态 bit0未抄到 BYTE1-7无符号LE 单位同基准水量' },
		{ id: 21, name: '记录值', type: 'BYTE[1+3]', desc: '最大瞬时大口径 BYTE0状态 BYTE1-3有符号' },
		{ id: 22, name: '总线表电池电量', type: 'BYTE', desc: '0-100%' }
	],
	'254': [
		{ id: 0, name: '错误记录总条数N', type: 'BYTE[2]', desc: '低字节在前' },
		{ id: 1, name: '错误记录日志', type: 'BYTE[32]*N', desc: '每条32B: ID(2B低位在前)+时间(6B BCD年月日时分秒)+错误代码(2B BCD见异常代码表)+自定义22B; ID范围0-65535; 红外最多4条/平台14条' }
	]
}

// 解析页分组(仅 skFormatFrame 渲染用, 不影响解码/取长): 组内按帧内出现顺序排列,
// 未入组的 ID 落到「其它」桶。目前只声明了 Tag2, 未声明分组的 Tag 保持原单桶渲染。
window.SK_TAG_GROUPS = {
	'2': [
		{ title: '小口径流量', ids: [0, 1, 2, 5, 9, 13] },
		{ title: '大口径流量', ids: [23, 24, 25, 26, 27, 28] },
		{ title: '水质', ids: [3, 17, 18, 19, 20, 21] },
		{ title: '电池/阀控', ids: [10, 11, 12, 15, 22, 30, 31, 32, 33] },
		{ title: '时间/基准', ids: [4, 6, 8, 14, 16, 29] }
	]
}

// Tag95-99 与 Tag94 字段相同（独立拷贝，避免共享引用）
;(function () {
	const base = window.SK_TAGS['94']
	for (let t = 95; t <= 99; t++) {
		window.SK_TAGS[String(t)] = base.map(function (d) {
			const o = { id: d.id, name: d.name, type: d.type, desc: d.desc }
			if (d.dec) o.dec = d.dec
			if (d.unit) o.unit = d.unit
			return o
		})
	}
})()
