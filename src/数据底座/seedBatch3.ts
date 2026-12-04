/* 由原型 data-seed.js（04 / 09 / 11 段）生成，勿手改；改原型后重新生成 */
import type {
  AccessChannel,
  AccessReceipt,
  CascadeRun,
  CascadeTask,
  LandingTable,
  QualityRule,
  QualityThreshold,
} from './types'

export const SEED_CASCADE_TASKS: CascadeTask[] = [
  {
    "id": "CD-01",
    "n": "企业三检数据上行",
    "desc": "企业 SaaS 域 → 县端域 · 车辆三检",
    "biz": "车辆三检",
    "scope": "白名单企业",
    "win": "按日",
    "grain": "一行 = 一次三检实例",
    "trig": "规则触发（归档事件）",
    "on": false,
    "ver": "v3",
    "receivers": []
  },
  {
    "id": "CD-02",
    "n": "企业基础档案上行",
    "desc": "企业 SaaS 域 → 县端域 · 企业档案",
    "biz": "企业档案",
    "scope": "白名单企业",
    "win": "按日",
    "grain": "一行 = 一个企业",
    "trig": "周期触发（每日 02:00）",
    "on": false,
    "ver": "v2",
    "receivers": []
  },
  {
    "id": "CD-03",
    "n": "隐患数据上行",
    "desc": "企业 SaaS 域 → 县端域 · 隐患台账",
    "biz": "隐患台账",
    "scope": "白名单企业",
    "win": "按日",
    "grain": "一行 = 一条隐患",
    "trig": "规则触发（归档事件）",
    "on": false,
    "ver": "v1",
    "receivers": []
  },
  {
    "id": "CD-04",
    "n": "维护记录上行",
    "desc": "企业 SaaS 域 → 县端域 · 二级维护",
    "biz": "二级维护",
    "scope": "单个企业",
    "win": "按月",
    "grain": "一行 = 一次维护",
    "trig": "人工发起",
    "on": false,
    "ver": "v1",
    "receivers": []
  },
  {
    "id": "CD-05",
    "n": "安全培训数据上行",
    "desc": "企业 SaaS 域 → 县端域 · 安全培训",
    "biz": "安全培训",
    "scope": "白名单企业",
    "win": "按月",
    "grain": "一行 = 一人一月",
    "trig": "周期触发（每月 1 日）",
    "on": false,
    "ver": "v1",
    "receivers": []
  }
]

export const SEED_CASCADE_RUNS: CascadeRun[] = [
  {
    "id": "CR-2091",
    "taskId": "CD-01",
    "taskName": "企业三检数据上行",
    "at": "2026-10-08 15:20",
    "status": "已完成",
    "water": "2026-10-08 15:00",
    "fact": 12,
    "dur": "0.4s",
    "note": "本次水位内 12 条事实全部传输成功"
  },
  {
    "id": "CR-2090",
    "taskId": "CD-03",
    "taskName": "隐患数据上行",
    "at": "2026-10-08 15:18",
    "status": "已完成",
    "water": "2026-10-08 15:00",
    "fact": 3,
    "dur": "0.2s",
    "note": "—"
  },
  {
    "id": "CR-2089",
    "taskId": "CD-02",
    "taskName": "企业基础档案上行",
    "at": "2026-10-08 02:00",
    "status": "同步中",
    "water": "2026-10-08 02:00",
    "fact": 0,
    "dur": "—",
    "note": "水位推进中；目标域接收中"
  },
  {
    "id": "CR-2088",
    "taskId": "CD-04",
    "taskName": "维护记录上行",
    "at": "2026-10-01 02:00",
    "status": "失败",
    "water": "2026-09-01 02:00",
    "fact": 0,
    "dur": "—",
    "note": "第 3/7 批校验失败；断点已保留，可续传"
  },
  {
    "id": "CR-2092",
    "taskId": "CD-01",
    "taskName": "企业三检数据上行",
    "at": "2026-10-08 15:26",
    "status": "已完成",
    "water": "2026-10-08 15:00",
    "fact": 0,
    "dur": "0.1s",
    "note": "同一事实版本重复提交 → 幂等空操作，未产生重复事实"
  }
]

export const SEED_ACCESS_CHANNELS: AccessChannel[] = [
  {
    "id": "CH-01",
    "n": "主防服务商 A",
    "mode": "协议接入",
    "proto": "JT/T 809",
    "version": "年版 / 扩展待配置",
    "identity": "",
    "tbl": "gw_jt809_position",
    "vendor": "主防服务商 A",
    "scope": "车辆定位 / 报警事件",
    "evidence": "",
    "start": "",
    "end": "",
    "authState": "待复核",
    "state": "待复核",
    "ranges": []
  },
  {
    "id": "CH-02",
    "n": "监控服务商 B",
    "mode": "协议接入",
    "proto": "JT/T 808",
    "version": "年版 / 扩展待配置",
    "identity": "",
    "tbl": "gw_jt808_terminal",
    "vendor": "监控服务商 B",
    "scope": "终端注册 / 心跳",
    "evidence": "",
    "start": "",
    "end": "",
    "authState": "待复核",
    "state": "待复核",
    "ranges": []
  },
  {
    "id": "CH-03",
    "n": "视频服务商 C",
    "mode": "协议接入",
    "proto": "JT/T 1078",
    "version": "年版 / 扩展待配置",
    "identity": "",
    "tbl": "gw_jt1078_media",
    "vendor": "视频服务商 C",
    "scope": "音视频流",
    "evidence": "",
    "start": "",
    "end": "",
    "authState": "待复核",
    "state": "待复核",
    "ranges": []
  },
  {
    "id": "CH-04",
    "n": "培训服务商 D",
    "mode": "授权接入",
    "proto": "OAuth 2.0",
    "version": "年版 / 扩展待配置",
    "identity": "",
    "tbl": "gw_oauth_training",
    "vendor": "培训服务商 D",
    "scope": "培训数据接收与受理",
    "evidence": "",
    "start": "",
    "end": "",
    "authState": "待复核",
    "state": "待复核",
    "ranges": []
  }
]

export const SEED_ACCESS_RECEIPTS: AccessReceipt[] = [
  {
    "id": "RCV-20261015-0031",
    "ch": "主防服务商 A",
    "proto": "JT/T 809",
    "n": 1284,
    "at": "2026-10-15 08:30",
    "tbl": "gw_jt809_position",
    "st": "已落库",
    "water": "2026-10-15 08:30",
    "note": "签名报文校验通过；按协议结构原样存储"
  },
  {
    "id": "RCV-20261015-0029",
    "ch": "培训服务商 D",
    "proto": "OAuth 2.0",
    "n": 326,
    "at": "2026-10-15 08:20",
    "tbl": "gw_oauth_training",
    "st": "待受理",
    "water": "2026-10-15 08:20",
    "note": "已落库但未业务受理；待受理 ≠ 已受理"
  },
  {
    "id": "RCV-20261014-0088",
    "ch": "视频服务商 C",
    "proto": "JT/T 1078",
    "n": 0,
    "at": "2026-10-14 22:10",
    "tbl": "—",
    "st": "认证失败",
    "water": "—",
    "note": "凭据待复核；不输出密码内容"
  }
]

export const SEED_LANDING_TABLES: LandingTable[] = [
  {
    "tbl": "gw_jt809_position",
    "src": "主防服务商 A",
    "rows": "1,284 / 日",
    "used": "车辆标准数据集 · 在线状态",
    "st": "已接入",
    "ds": "DS-VEH-01"
  },
  {
    "tbl": "gw_jt808_terminal",
    "src": "监控服务商 B",
    "rows": "326 / 日",
    "used": "车辆标准数据集 · 终端注册",
    "st": "已接入",
    "ds": "DS-VEH-01"
  },
  {
    "tbl": "gw_oauth_training",
    "src": "培训服务商 D",
    "rows": "326 / 日",
    "used": "（待登记数据集）",
    "st": "未接入",
    "ds": "—"
  },
  {
    "tbl": "gw_jt1078_media",
    "src": "视频服务商 C",
    "rows": "—",
    "used": "（待接入）",
    "st": "阻塞",
    "ds": "—"
  }
]

export const SEED_QUALITY_RULES: QualityRule[] = [
  {
    "id": "QR-std_vehicle-1",
    "tableId": "std_vehicle",
    "field": "plate",
    "rule": "空值率 ≤ 2%",
    "dim": "完整性",
    "hit": "1.8%",
    "deduct": 0,
    "weight": 5,
    "st": "通过"
  },
  {
    "id": "QR-std_vehicle-2",
    "tableId": "std_vehicle",
    "field": "plate",
    "rule": "车牌格式（省市简称+字母+5~6 位）",
    "dim": "合规性",
    "hit": "23 条不合规",
    "deduct": 6,
    "weight": 10,
    "st": "扣分"
  },
  {
    "id": "QR-std_vehicle-3",
    "tableId": "std_vehicle",
    "field": "vin",
    "rule": "VIN 长度 = 17",
    "dim": "合规性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 8,
    "st": "通过"
  },
  {
    "id": "QR-std_vehicle-4",
    "tableId": "std_vehicle",
    "field": "vehicle_id",
    "rule": "主键唯一",
    "dim": "唯一性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 15,
    "st": "通过"
  },
  {
    "id": "QR-std_vehicle-5",
    "tableId": "std_vehicle",
    "field": "gross_mass",
    "rule": "非空 且 > 0",
    "dim": "完整性",
    "hit": "2 条为空",
    "deduct": 2,
    "weight": 6,
    "st": "扣分"
  },
  {
    "id": "QR-std_vehicle-6",
    "tableId": "std_vehicle",
    "field": "owner_enterprise",
    "rule": "引用完整性（须存在于企业表）",
    "dim": "一致性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 10,
    "st": "通过"
  },
  {
    "id": "QR-std_vehicle-7",
    "tableId": "std_vehicle",
    "field": "—",
    "rule": "水位延迟 ≤ 1 小时",
    "dim": "及时性",
    "hit": "12s",
    "deduct": 0,
    "weight": 8,
    "st": "通过"
  },
  {
    "id": "QR-std_vehicle-8",
    "tableId": "std_vehicle",
    "field": "status",
    "rule": "枚举 ∈ {有效, 停用}",
    "dim": "合规性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 6,
    "st": "通过"
  },
  {
    "id": "QR-std_enterprise-1",
    "tableId": "std_enterprise",
    "field": "credit_code",
    "rule": "GB32100 校验位",
    "dim": "合规性",
    "hit": "7 条不通过",
    "deduct": 12,
    "weight": 20,
    "st": "扣分"
  },
  {
    "id": "QR-std_enterprise-2",
    "tableId": "std_enterprise",
    "field": "credit_code",
    "rule": "空值率 ≤ 1%",
    "dim": "完整性",
    "hit": "3 条为空",
    "deduct": 6,
    "weight": 12,
    "st": "扣分"
  },
  {
    "id": "QR-std_enterprise-3",
    "tableId": "std_enterprise",
    "field": "ent_name",
    "rule": "非空",
    "dim": "完整性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 10,
    "st": "通过"
  },
  {
    "id": "QR-std_enterprise-4",
    "tableId": "std_enterprise",
    "field": "enterprise_id",
    "rule": "主键唯一",
    "dim": "唯一性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 15,
    "st": "通过"
  },
  {
    "id": "QR-std_enterprise-5",
    "tableId": "std_enterprise",
    "field": "industry",
    "rule": "枚举 ∈ 已登记行业",
    "dim": "合规性",
    "hit": "4 条未登记",
    "deduct": 4,
    "weight": 6,
    "st": "扣分"
  },
  {
    "id": "QR-std_person-1",
    "tableId": "std_person",
    "field": "id_card",
    "rule": "GB11643 校验位",
    "dim": "合规性",
    "hit": "18 条不通过",
    "deduct": 12,
    "weight": 20,
    "st": "扣分"
  },
  {
    "id": "QR-std_person-2",
    "tableId": "std_person",
    "field": "phone",
    "rule": "空值率 ≤ 5%",
    "dim": "完整性",
    "hit": "21%",
    "deduct": 12,
    "weight": 12,
    "st": "扣分"
  },
  {
    "id": "QR-std_person-3",
    "tableId": "std_person",
    "field": "post",
    "rule": "枚举 ∈ 已登记岗位",
    "dim": "合规性",
    "hit": "6 条未登记",
    "deduct": 4,
    "weight": 6,
    "st": "扣分"
  },
  {
    "id": "QR-std_person-4",
    "tableId": "std_person",
    "field": "—",
    "rule": "水位延迟 ≤ 1 小时",
    "dim": "及时性",
    "hit": "4h20m",
    "deduct": 6,
    "weight": 8,
    "st": "扣分"
  },
  {
    "id": "QR-std_gw_event-1",
    "tableId": "std_gw_event",
    "field": "lat/lon",
    "rule": "坐标在合法范围",
    "dim": "合规性",
    "hit": "128 条越界",
    "deduct": 8,
    "weight": 12,
    "st": "扣分"
  },
  {
    "id": "QR-std_gw_event-2",
    "tableId": "std_gw_event",
    "field": "event_ts",
    "rule": "时间不晚于接收时间",
    "dim": "合规性",
    "hit": "41 条迟到",
    "deduct": 5,
    "weight": 8,
    "st": "扣分"
  },
  {
    "id": "QR-std_gw_event-3",
    "tableId": "std_gw_event",
    "field": "biz_key",
    "rule": "同键同时间戳去重",
    "dim": "合规性",
    "hit": "0 条重复",
    "deduct": 0,
    "weight": 12,
    "st": "通过"
  },
  {
    "id": "QR-std_cert-1",
    "tableId": "std_cert",
    "field": "cert_no",
    "rule": "证件号非空",
    "dim": "完整性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 12,
    "st": "通过"
  },
  {
    "id": "QR-std_cert-2",
    "tableId": "std_cert",
    "field": "expire_date",
    "rule": "有效期已过期须置状态",
    "dim": "合规性",
    "hit": "36 条过期未置",
    "deduct": 8,
    "weight": 12,
    "st": "扣分"
  },
  {
    "id": "QR-std_cert-3",
    "tableId": "std_cert",
    "field": "cert_type",
    "rule": "枚举 ∈ 已登记证件类型",
    "dim": "合规性",
    "hit": "12 条未登记",
    "deduct": 4,
    "weight": 8,
    "st": "扣分"
  },
  {
    "id": "QR-std_hazard-1",
    "tableId": "std_hazard",
    "field": "hazard_id",
    "rule": "主键唯一",
    "dim": "唯一性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 15,
    "st": "通过"
  },
  {
    "id": "QR-std_hazard-2",
    "tableId": "std_hazard",
    "field": "state",
    "rule": "状态 ∈ 待整改/整改中/已闭环",
    "dim": "合规性",
    "hit": "5 条越界",
    "deduct": 5,
    "weight": 8,
    "st": "扣分"
  },
  {
    "id": "QR-std_hazard-3",
    "tableId": "std_hazard",
    "field": "deadline",
    "rule": "超期未闭环须有标记",
    "dim": "合规性",
    "hit": "4 条未标记",
    "deduct": 4,
    "weight": 8,
    "st": "扣分"
  },
  {
    "id": "QR-raw_yzw_car-1",
    "tableId": "raw_yzw_car",
    "field": "car_id",
    "rule": "主键非空",
    "dim": "唯一性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 15,
    "st": "通过"
  },
  {
    "id": "QR-raw_yzw_car-2",
    "tableId": "raw_yzw_car",
    "field": "—",
    "rule": "批次完整性（来源条数 vs 落库条数）",
    "dim": "合规性",
    "hit": "差 0 条",
    "deduct": 0,
    "weight": 12,
    "st": "通过"
  },
  {
    "id": "QR-raw_yzw_car-3",
    "tableId": "raw_yzw_car",
    "field": "—",
    "rule": "时效可达（延迟 ≤ 1 小时）",
    "dim": "及时性",
    "hit": "10s",
    "deduct": 0,
    "weight": 8,
    "st": "通过"
  },
  {
    "id": "QR-raw_yzw_car-4",
    "tableId": "raw_yzw_car",
    "field": "—",
    "rule": "可追溯（批次/位点齐备）",
    "dim": "合规性",
    "hit": "齐备",
    "deduct": 0,
    "weight": 8,
    "st": "通过"
  },
  {
    "id": "QR-raw_yzw_car-5",
    "tableId": "raw_yzw_car",
    "field": "update_time",
    "rule": "来源时间不晚于接收时间",
    "dim": "合规性",
    "hit": "4 条迟到",
    "deduct": 5,
    "weight": 8,
    "st": "扣分"
  },
  {
    "id": "QR-raw_yzw_emp-1",
    "tableId": "raw_yzw_emp",
    "field": "emp_id",
    "rule": "主键非空",
    "dim": "唯一性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 15,
    "st": "通过"
  },
  {
    "id": "QR-raw_yzw_emp-2",
    "tableId": "raw_yzw_emp",
    "field": "—",
    "rule": "时效可达（延迟 ≤ 1 小时）",
    "dim": "及时性",
    "hit": "延迟 6h（未达标）",
    "deduct": 16,
    "weight": 16,
    "st": "扣分"
  },
  {
    "id": "QR-raw_yzw_emp-3",
    "tableId": "raw_yzw_emp",
    "field": "—",
    "rule": "批次完整性",
    "dim": "合规性",
    "hit": "差 12 条",
    "deduct": 12,
    "weight": 12,
    "st": "扣分"
  },
  {
    "id": "QR-raw_ent_hazard-1",
    "tableId": "raw_ent_hazard",
    "field": "hz_id",
    "rule": "主键非空",
    "dim": "唯一性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 15,
    "st": "通过"
  },
  {
    "id": "QR-raw_ent_hazard-2",
    "tableId": "raw_ent_hazard",
    "field": "—",
    "rule": "批次完整性",
    "dim": "合规性",
    "hit": "差 4 条",
    "deduct": 4,
    "weight": 12,
    "st": "扣分"
  },
  {
    "id": "QR-raw_ent_hazard-3",
    "tableId": "raw_ent_hazard",
    "field": "—",
    "rule": "时效可达",
    "dim": "合规性",
    "hit": "1m",
    "deduct": 0,
    "weight": 12,
    "st": "通过"
  },
  {
    "id": "QR-raw_ent_hazard-4",
    "tableId": "raw_ent_hazard",
    "field": "update_time",
    "rule": "来源时间不晚于接收时间",
    "dim": "合规性",
    "hit": "9 条迟到",
    "deduct": 9,
    "weight": 9,
    "st": "扣分"
  },
  {
    "id": "QR-raw_zf_online-1",
    "tableId": "raw_zf_online",
    "field": "dev_id",
    "rule": "终端号非空",
    "dim": "完整性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 15,
    "st": "通过"
  },
  {
    "id": "QR-raw_zf_online-2",
    "tableId": "raw_zf_online",
    "field": "—",
    "rule": "时效可达（实时接入）",
    "dim": "合规性",
    "hit": "3s",
    "deduct": 0,
    "weight": 12,
    "st": "通过"
  },
  {
    "id": "QR-raw_zf_online-3",
    "tableId": "raw_zf_online",
    "field": "hb_time",
    "rule": "同键同时间戳去重",
    "dim": "合规性",
    "hit": "186 条重复",
    "deduct": 10,
    "weight": 10,
    "st": "扣分"
  },
  {
    "id": "QR-raw_zf_online-4",
    "tableId": "raw_zf_online",
    "field": "—",
    "rule": "未知车辆隔离（不归默认企业）",
    "dim": "合规性",
    "hit": "5 条已隔离",
    "deduct": 5,
    "weight": 8,
    "st": "扣分"
  },
  {
    "id": "QR-std_vehicle_archive-1",
    "tableId": "std_vehicle_archive",
    "field": "vehicle_id + cert_type",
    "rule": "分析粒度唯一（不可重复膨胀）",
    "dim": "唯一性",
    "hit": "21 条重复",
    "deduct": 10,
    "weight": 12,
    "st": "扣分"
  },
  {
    "id": "QR-std_vehicle_archive-2",
    "tableId": "std_vehicle_archive",
    "field": "—",
    "rule": "分母来源已配置",
    "dim": "合规性",
    "hit": "证件类分母缺配置",
    "deduct": 10,
    "weight": 10,
    "st": "扣分"
  },
  {
    "id": "QR-std_ent_profile-1",
    "tableId": "std_ent_profile",
    "field": "enterprise_id",
    "rule": "分析粒度唯一",
    "dim": "唯一性",
    "hit": "0 条",
    "deduct": 0,
    "weight": 12,
    "st": "通过"
  },
  {
    "id": "QR-std_ent_profile-2",
    "tableId": "std_ent_profile",
    "field": "—",
    "rule": "指标口径引用已发布版本",
    "dim": "一致性",
    "hit": "2 项引用草稿口径",
    "deduct": 12,
    "weight": 12,
    "st": "扣分"
  },
  {
    "id": "QR-std_ent_profile-3",
    "tableId": "std_ent_profile",
    "field": "score",
    "rule": "评分 ∈ [0,100] 且非空",
    "dim": "完整性",
    "hit": "9 条为空",
    "deduct": 12,
    "weight": 12,
    "st": "扣分"
  }
]

export const SEED_QUALITY_THRESHOLD: QualityThreshold = {
  "green": 90,
  "yellow": 80
}

export const QUALITY_DIMS = ['完整性', '唯一性', '合规性', '及时性', '一致性']
