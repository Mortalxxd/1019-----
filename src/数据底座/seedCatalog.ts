/* 由原型 data-seed.js（05 / 07 / 08）生成，勿手改；改原型后重新生成 */

import type {
  ApiService,
  DatasetGroup,
  DatasetRelease,
  DatasetTable,
  DataGrant,
  MetricDef,
  OntologyObject,
  OntologyRelation,
  OntologyTerm,
  QueryCombo,
} from './types'

export const SEED_DATASET_GROUPS: DatasetGroup[] = [
  {
    "id": "DS-ODS-YZW",
    "n": "原始·省运政接入",
    "layer": "原始数据集",
    "split": "按来源系统",
    "dom": "省运政平台",
    "src": "省运政平台",
    "st": "已发布",
    "ver": "v1",
    "mode": "抽取投影",
    "asof": "2026-10-15 07:50",
    "vis": "有权限的用户可见",
    "owner": "平台通用",
    "desc": "省运政平台接入的原始落库。只做采集与隔离、不做业务改写；按来源系统切分，便于回答「这批数据从哪来、原样长什么样」。只要求完整性、可追溯与时效可达。"
  },
  {
    "id": "DS-ODS-ENT",
    "n": "原始·企业业务库",
    "layer": "原始数据集",
    "split": "按来源系统",
    "dom": "企业业务库",
    "src": "企业业务库",
    "st": "已发布",
    "ver": "v1",
    "mode": "抽取投影",
    "asof": "2026-10-15 07:30",
    "vis": "有权限的用户可见",
    "owner": "平台通用",
    "desc": "企业业务库接入的原始落库。按来源系统切分；原值保留，清洗在数据集成中进行。"
  },
  {
    "id": "DS-ODS-ZF",
    "n": "原始·主防接入",
    "layer": "原始数据集",
    "split": "按来源系统",
    "dom": "主防平台",
    "src": "主防平台",
    "st": "已发布",
    "ver": "v1",
    "mode": "抽取投影",
    "asof": "2026-10-15 08:40",
    "vis": "有权限的用户可见",
    "owner": "平台通用",
    "desc": "主防平台接入的原始落库。按来源系统切分；协议原始值保留，映射在主防设备台账中维护。"
  },
  {
    "id": "DS-DWD-VEH",
    "n": "标准·车辆域",
    "layer": "标准数据集",
    "split": "按业务主题域",
    "dom": "车辆",
    "src": "省运政平台 + 企业业务库",
    "st": "已发布",
    "ver": "v7",
    "mode": "抽取投影",
    "asof": "2026-10-15 08:00",
    "vis": "全量用户可见",
    "owner": "平台通用",
    "desc": "车辆主题数据，包含车辆主表、车辆证件与技术档案。"
  },
  {
    "id": "DS-DWD-ENT",
    "n": "标准·企业域",
    "layer": "标准数据集",
    "split": "按业务主题域",
    "dom": "企业",
    "src": "企业业务库",
    "st": "已发布",
    "ver": "v3",
    "mode": "抽取投影",
    "asof": "2026-10-15 07:30",
    "vis": "有权限的用户可见",
    "owner": "平台通用",
    "desc": "企业主题数据，包含企业主表与安全画像。"
  },
  {
    "id": "DS-DWD-PER",
    "n": "标准·人员域",
    "layer": "标准数据集",
    "split": "按业务主题域",
    "dom": "人员",
    "src": "企业业务库",
    "st": "已发布",
    "ver": "v2",
    "mode": "抽取投影",
    "asof": "2026-10-15 07:30",
    "vis": "有权限的用户可见",
    "owner": "平台通用",
    "desc": "驾驶员、从业人员及其资格证照。"
  },
  {
    "id": "DS-DWD-HAZ",
    "n": "标准·安全域",
    "layer": "标准数据集",
    "split": "按业务主题域",
    "dom": "安全",
    "src": "企业业务库",
    "st": "草稿",
    "ver": "v2",
    "mode": "抽取投影",
    "asof": "2026-10-15 07:30",
    "vis": "有权限的用户可见",
    "owner": "租户专属",
    "desc": "安全隐患主题域。状态机为 待整改→整改中→已闭环，超期未整改进入提醒。"
  },
  {
    "id": "DS-ADS-DERIVED",
    "n": "分析·派生视图",
    "layer": "分析结果",
    "split": "按分析主题",
    "dom": "综合分析",
    "src": "车辆 / 企业 / 证件",
    "st": "草稿",
    "ver": "v1",
    "mode": "受控直查",
    "asof": "2026-10-15 00:00",
    "vis": "有权限的用户可见",
    "owner": "租户专属",
    "desc": "由标准层汇总派生的分析视图。受控直查，不落物理表；口径见指标库。"
  }
]

export const SEED_DATASET_TABLES: DatasetTable[] = [
  {
    "id": "DS-VEH-01",
    "ds": "DS-DWD-VEH",
    "n": "车辆",
    "cls": "标准层",
    "gran": "一行＝一台车（vehicle_id）",
    "mode": "抽取投影",
    "src": "省运政平台 + 企业业务库",
    "ver": "v7",
    "st": "已发布",
    "asof": "2026-10-15 08:00",
    "key": "vehicle_id",
    "owner": "平台通用",
    "enterprise": "",
    "qc": "4 项（非空/唯一/格式/有效期）",
    "tbl": "std_vehicle",
    "freq": "每 15 分钟增量",
    "rows": "1,286 行",
    "size": "12.4 MB",
    "refN": 6,
    "vis": "全量用户可见",
    "desc": "全量车辆主数据。一行＝一台车，以 vehicle_id 为稳定键；换牌保留历史，不换键；跨来源同车按（车牌+颜色）归并。",
    "authority": "来源系统",
    "dataWatermark": "2026-10-15 08:00",
    "fields": [
      {
        "name": "vehicle_id",
        "cn": "车辆唯一标识",
        "type": "VARCHAR",
        "len": 64,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "域内稳定键；换牌不换键，历史按版本追溯",
        "sens": "—",
        "ai": true,
        "ex": "V-0001",
        "role": "标识",
        "agg": ""
      },
      {
        "name": "plate",
        "cn": "号牌号码",
        "type": "VARCHAR",
        "len": 16,
        "pk": false,
        "nil": false,
        "def": "",
        "desc": "省份简称+字母+5~6位；去空格且大写",
        "sens": "—",
        "ai": true,
        "ex": "川A12345",
        "role": "标识",
        "agg": ""
      },
      {
        "name": "plate_color",
        "cn": "号牌颜色",
        "type": "VARCHAR",
        "len": 8,
        "pk": false,
        "nil": false,
        "def": "",
        "desc": "枚举：蓝色/黄色/绿色/白色/黑色；不是车身颜色",
        "sens": "—",
        "ai": true,
        "ex": "蓝色",
        "role": "",
        "agg": ""
      },
      {
        "name": "vin",
        "cn": "车架号（VIN）",
        "type": "VARCHAR",
        "len": 17,
        "pk": false,
        "nil": false,
        "def": "",
        "desc": "长度固定 17 位；仅允许大写字母与数字",
        "sens": "—",
        "ai": true,
        "ex": "LSVAA123456789001",
        "role": "",
        "agg": ""
      },
      {
        "name": "vehicle_type",
        "cn": "车辆类型",
        "type": "VARCHAR",
        "len": 16,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "货车/客车/危货/教练车等",
        "sens": "—",
        "ai": true,
        "ex": "货车",
        "role": "",
        "agg": ""
      },
      {
        "name": "usage",
        "cn": "使用性质",
        "type": "VARCHAR",
        "len": 16,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "营运/非营运",
        "sens": "—",
        "ai": true,
        "ex": "营运",
        "role": "",
        "agg": ""
      },
      {
        "name": "owner_enterprise",
        "cn": "所属企业",
        "type": "VARCHAR",
        "len": 64,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "关联企业标准表的 enterprise_id",
        "sens": "—",
        "ai": true,
        "ex": "ENT:9151...",
        "role": "",
        "agg": ""
      },
      {
        "name": "gross_mass",
        "cn": "总质量（千克）",
        "type": "INT",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "单位：千克；源若为吨须先换算",
        "sens": "—",
        "ai": true,
        "ex": "18000",
        "role": "度量",
        "agg": "求和"
      },
      {
        "name": "reg_date",
        "cn": "注册登记日期",
        "type": "DATE",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "ISO 日期；时区固定东八区",
        "sens": "—",
        "ai": true,
        "ex": "2021-03-01",
        "role": "",
        "agg": ""
      },
      {
        "name": "status",
        "cn": "车辆状态",
        "type": "VARCHAR",
        "len": 8,
        "pk": false,
        "nil": false,
        "def": "有效",
        "desc": "枚举：有效/停用；字典 DICT-STATUS-v1",
        "sens": "—",
        "ai": true,
        "ex": "有效",
        "role": "",
        "agg": ""
      },
      {
        "name": "cert_count",
        "cn": "有效证件数",
        "type": "INT",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "0",
        "desc": "该车当前有效的证件张数",
        "sens": "—",
        "ai": true,
        "ex": "2",
        "role": "度量",
        "agg": "求和"
      },
      {
        "name": "last_seen",
        "cn": "最后同步时间",
        "type": "DATETIME",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "取该行最近一次成功入库的时间",
        "sens": "低",
        "ai": false,
        "ex": "2026-10-15 08:00",
        "role": "",
        "agg": ""
      }
    ],
    "sample": [
      {
        "vehicle_id": "C1",
        "plate": "川A00001",
        "plate_color": "蓝",
        "vin": "TESTVIN0000000001",
        "owner_enterprise": "E1",
        "gross_mass": 10000,
        "status": "正常",
        "source_revision": 1,
        "cert_count": 2
      },
      {
        "vehicle_id": "C3",
        "plate": "川B00003",
        "plate_color": "黄",
        "vin": null,
        "owner_enterprise": "E2",
        "gross_mass": 30000,
        "status": "停用",
        "source_revision": 1,
        "cert_count": 0
      },
      {
        "vehicle_id": "C4",
        "plate": null,
        "plate_color": "蓝",
        "vin": null,
        "owner_enterprise": "E2",
        "gross_mass": null,
        "status": "正常",
        "source_revision": 1,
        "cert_count": 0
      },
      {
        "vehicle_id": "C2",
        "plate": "川A00002",
        "plate_color": "蓝",
        "vin": "TESTVIN0000000002",
        "owner_enterprise": "E1",
        "gross_mass": 22000,
        "status": "正常",
        "source_revision": 2,
        "cert_count": 1
      }
    ]
  },
  {
    "id": "DS-ENT-01",
    "ds": "DS-DWD-ENT",
    "n": "企业",
    "cls": "标准层",
    "gran": "一行＝一个企业（enterprise_id）",
    "mode": "受控直查",
    "src": "企业业务库",
    "ver": "v3",
    "st": "已发布",
    "asof": "2026-10-15 07:30",
    "key": "enterprise_id",
    "owner": "平台通用",
    "enterprise": "",
    "qc": "3 项（非空/唯一/校验位）",
    "tbl": "std_enterprise",
    "freq": "每日 02:00 全量",
    "rows": "412 行",
    "size": "3.8 MB",
    "refN": 5,
    "vis": "有权限的用户可见",
    "desc": "企业经营主体主数据。一行＝一个企业，信用代码经校验位核验；同名不同码不合并。",
    "authority": "来源系统",
    "dataWatermark": "2026-10-15 07:30",
    "fields": [
      {
        "name": "enterprise_id",
        "cn": "企业唯一标识",
        "type": "VARCHAR",
        "len": 64,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "由经核验的统一社会信用代码派生",
        "sens": "—",
        "ai": true,
        "ex": "ENT:9151...",
        "role": "",
        "agg": ""
      },
      {
        "name": "ent_name",
        "cn": "企业名称",
        "type": "VARCHAR",
        "len": 128,
        "pk": false,
        "nil": false,
        "def": "",
        "desc": "工商登记全称",
        "sens": "—",
        "ai": true,
        "ex": "G县蜀通运输有限公司",
        "role": "",
        "agg": ""
      },
      {
        "name": "credit_code",
        "cn": "统一社会信用代码",
        "type": "VARCHAR",
        "len": 18,
        "pk": false,
        "nil": false,
        "def": "",
        "desc": "GB 32100 校验位必须通过",
        "sens": "中",
        "ai": true,
        "ex": "91510623567890123E",
        "role": "",
        "agg": ""
      },
      {
        "name": "industry",
        "cn": "所属行业",
        "type": "VARCHAR",
        "len": 32,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "道路货物运输/道路旅客运输…",
        "sens": "—",
        "ai": true,
        "ex": "道路货物运输",
        "role": "",
        "agg": ""
      },
      {
        "name": "legal_person",
        "cn": "法定代表人",
        "type": "VARCHAR",
        "len": 32,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "—",
        "sens": "中",
        "ai": false,
        "ex": "陈志强",
        "role": "",
        "agg": ""
      }
    ],
    "sample": [
      {
        "enterprise_id": "E1",
        "ent_name": "评审甲运输",
        "credit_code": "TEST-E1",
        "county_code": "G",
        "source_revision": 1
      },
      {
        "enterprise_id": "E2",
        "ent_name": "评审乙运输",
        "credit_code": "TEST-E2",
        "county_code": "H",
        "source_revision": 1
      }
    ]
  },
  {
    "id": "DS-PER-01",
    "ds": "DS-DWD-PER",
    "n": "人员",
    "cls": "标准层",
    "gran": "一行＝一个业务人员（person_id）",
    "mode": "抽取投影",
    "src": "企业业务库",
    "ver": "v2",
    "st": "已发布",
    "asof": "2026-10-15 07:30",
    "key": "person_id",
    "owner": "平台通用",
    "enterprise": "",
    "qc": "3 项（非空/校验位/岗位枚举）",
    "tbl": "std_person",
    "freq": "每日 02:00 全量",
    "rows": "2,380 行",
    "size": "6.1 MB",
    "refN": 3,
    "vis": "有权限的用户可见",
    "desc": "业务人员档案。一行＝一个人；业务人员不等于登录账号（账号归统一身份）。身份证仅存掩码供展示。",
    "authority": "来源系统",
    "dataWatermark": "2026-10-15 07:30",
    "fields": [
      {
        "name": "person_id",
        "cn": "人员唯一标识",
        "type": "VARCHAR",
        "len": 64,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "业务人员唯一标识；不等于登录账号",
        "sens": "—",
        "ai": true,
        "ex": "P-0001",
        "role": "",
        "agg": ""
      },
      {
        "name": "person_name",
        "cn": "姓名",
        "type": "VARCHAR",
        "len": 32,
        "pk": false,
        "nil": false,
        "def": "",
        "desc": "业务姓名；与登录账号分开维护",
        "sens": "中",
        "ai": true,
        "ex": "张伟",
        "role": "",
        "agg": ""
      },
      {
        "name": "id_card",
        "cn": "身份证号",
        "type": "VARCHAR",
        "len": 18,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "GB 11643 校验位必须通过；仅存掩码供展示",
        "sens": "高",
        "ai": false,
        "ex": "5106**********1234",
        "role": "",
        "agg": ""
      },
      {
        "name": "owner_enterprise",
        "cn": "任职企业",
        "type": "VARCHAR",
        "len": 64,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "关联企业标准表；一人多企业时按任职关系展开",
        "sens": "—",
        "ai": true,
        "ex": "ENT:9151...",
        "role": "",
        "agg": ""
      },
      {
        "name": "post",
        "cn": "岗位",
        "type": "VARCHAR",
        "len": 32,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "枚举 ∈ 已登记岗位",
        "sens": "—",
        "ai": true,
        "ex": "安全科长",
        "role": "",
        "agg": ""
      }
    ],
    "sample": [
      {
        "person_id": "P1",
        "name": "测试驾驶员甲",
        "person_name": "测试驾驶员甲",
        "enterprise_id": "E1",
        "post": "驾驶员",
        "phone": "138****0001",
        "source_revision": 1
      },
      {
        "person_id": "P2",
        "name": "测试驾驶员乙",
        "person_name": "测试驾驶员乙",
        "enterprise_id": "E2",
        "post": "驾驶员",
        "phone": "138****0002",
        "source_revision": 1
      }
    ]
  },
  {
    "id": "DS-CERT-01",
    "ds": "DS-DWD-VEH",
    "n": "证件/证照",
    "cls": "标准层",
    "gran": "一行＝一张证（certificate_id + 版本）",
    "mode": "抽取投影",
    "src": "省运政平台",
    "ver": "v5",
    "st": "已发布",
    "asof": "2026-10-15 08:00",
    "key": "certificate_id",
    "owner": "租户专属",
    "enterprise": "G 县运管所",
    "qc": "5 项（含有效期三型）",
    "tbl": "std_cert",
    "freq": "每 30 分钟增量",
    "rows": "2,486 行",
    "size": "8.2 MB",
    "refN": 4,
    "vis": "有权限的用户可见",
    "desc": "车辆与企业证件台账。一行＝一张证；有效期为三型（有效/即将到期/已过期），到期前 7 日进入预警。",
    "authority": "来源系统",
    "dataWatermark": "2026-10-15 08:00",
    "fields": [
      {
        "name": "certificate_id",
        "cn": "证件唯一标识",
        "type": "VARCHAR",
        "len": 64,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "证件主键",
        "sens": "—",
        "ai": true,
        "ex": "CERT-1",
        "role": "",
        "agg": ""
      },
      {
        "name": "vehicle_id",
        "cn": "关联车辆",
        "type": "VARCHAR",
        "len": 64,
        "pk": false,
        "nil": false,
        "def": "",
        "desc": "关联车辆标准表；一车多证",
        "sens": "—",
        "ai": true,
        "ex": "V-0001",
        "role": "",
        "agg": ""
      },
      {
        "name": "cert_type",
        "cn": "证件类型",
        "type": "VARCHAR",
        "len": 32,
        "pk": false,
        "nil": false,
        "def": "",
        "desc": "道路运输证/行驶证/从业资格证…",
        "sens": "—",
        "ai": true,
        "ex": "道路运输证",
        "role": "",
        "agg": ""
      },
      {
        "name": "expire_date",
        "cn": "有效期至",
        "type": "DATE",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "到期前 7 日进入预警",
        "sens": "—",
        "ai": true,
        "ex": "2026-12-31",
        "role": "",
        "agg": ""
      },
      {
        "name": "state",
        "cn": "证件状态",
        "type": "VARCHAR",
        "len": 12,
        "pk": false,
        "nil": false,
        "def": "有效",
        "desc": "有效/即将到期/已过期",
        "sens": "—",
        "ai": true,
        "ex": "有效",
        "role": "",
        "agg": ""
      }
    ],
    "sample": [
      {
        "certificate_id": "Z1",
        "vehicle_id": "C1",
        "cert_type": "运输证",
        "state": "有效",
        "enterprise_id": "E1",
        "source_revision": 1
      },
      {
        "certificate_id": "Z2",
        "vehicle_id": "C1",
        "cert_type": "保险",
        "state": "有效",
        "enterprise_id": "E1",
        "source_revision": 1
      },
      {
        "certificate_id": "Z3",
        "vehicle_id": "C2",
        "cert_type": "运输证",
        "state": "有效",
        "enterprise_id": "E1",
        "source_revision": 1
      }
    ]
  },
  {
    "id": "DS-HAZ-01",
    "ds": "DS-DWD-HAZ",
    "n": "隐患",
    "cls": "标准层",
    "gran": "一行＝一条隐患（hazard_id）",
    "mode": "抽取投影",
    "src": "企业业务库",
    "ver": "v2",
    "st": "草稿",
    "asof": "2026-10-15 07:30",
    "key": "hazard_id",
    "owner": "租户专属",
    "enterprise": "甲企业",
    "qc": "3 项（非空/状态机/期限）",
    "tbl": "std_hazard",
    "freq": "每 30 分钟增量",
    "rows": "146 行",
    "size": "0.6 MB",
    "refN": 2,
    "vis": "有权限的用户可见",
    "desc": "安全隐患台账。一行＝一条隐患；状态机为 待整改→整改中→已闭环，超期未整改进入提醒。",
    "authority": "来源系统",
    "dataWatermark": "2026-10-15 07:30",
    "fields": [
      {
        "name": "hazard_id",
        "cn": "隐患唯一标识",
        "type": "VARCHAR",
        "len": 64,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "隐患主键",
        "sens": "—",
        "ai": true,
        "ex": "HZ-01",
        "role": "",
        "agg": ""
      },
      {
        "name": "vehicle_id",
        "cn": "关联车辆",
        "type": "VARCHAR",
        "len": 64,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "可为空（企业级隐患无车辆）",
        "sens": "—",
        "ai": true,
        "ex": "V-0001",
        "role": "",
        "agg": ""
      },
      {
        "name": "level",
        "cn": "隐患等级",
        "type": "VARCHAR",
        "len": 8,
        "pk": false,
        "nil": false,
        "def": "",
        "desc": "一般/重大",
        "sens": "—",
        "ai": true,
        "ex": "一般",
        "role": "",
        "agg": ""
      },
      {
        "name": "deadline",
        "cn": "整改期限",
        "type": "DATE",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "超期未整改进入提醒",
        "sens": "—",
        "ai": true,
        "ex": "2026-10-20",
        "role": "",
        "agg": ""
      },
      {
        "name": "state",
        "cn": "隐患状态",
        "type": "VARCHAR",
        "len": 12,
        "pk": false,
        "nil": false,
        "def": "待整改",
        "desc": "待整改/整改中/已闭环",
        "sens": "—",
        "ai": true,
        "ex": "待整改",
        "role": "",
        "agg": ""
      }
    ],
    "sample": []
  },
  {
    "id": "DS-VEHARC-01",
    "ds": "DS-ADS-DERIVED",
    "n": "车辆技术档案",
    "cls": "分析结果",
    "gran": "一行＝车 × 证件类（分析结果）",
    "mode": "受控直查",
    "src": "省运政平台",
    "ver": "v1",
    "st": "已发布",
    "asof": "2026-10-15 00:00",
    "key": "vehicle_id + cert_type",
    "owner": "平台通用",
    "enterprise": "",
    "qc": "2 项（去重键/分组一致）",
    "tbl": "std_vehicle_archive",
    "freq": "按需刷新",
    "rows": "2,572 行",
    "size": "—",
    "refN": 1,
    "vis": "有权限的用户可见",
    "desc": "车辆技术档案视图。一行＝车 × 证件类，由车辆与证件汇总而来；受控直查，不落物理表。",
    "authority": "来源系统",
    "dataWatermark": "2026-10-15 00:00",
    "fields": [
      {
        "name": "vehicle_id",
        "cn": "车辆唯一标识",
        "type": "VARCHAR",
        "len": 64,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "与车辆标准表同键",
        "sens": "—",
        "ai": true,
        "ex": "V-0001",
        "role": "",
        "agg": ""
      },
      {
        "name": "cert_type",
        "cn": "证件类型",
        "type": "VARCHAR",
        "len": 32,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "与 vehicle_id 组成联合主键",
        "sens": "—",
        "ai": true,
        "ex": "道路运输证",
        "role": "",
        "agg": ""
      },
      {
        "name": "cert_no",
        "cn": "证件号码",
        "type": "VARCHAR",
        "len": 32,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "—",
        "sens": "低",
        "ai": true,
        "ex": "5106A0001",
        "role": "",
        "agg": ""
      },
      {
        "name": "cert_state",
        "cn": "证件状态",
        "type": "VARCHAR",
        "len": 12,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "汇总后的证件状态",
        "sens": "—",
        "ai": true,
        "ex": "有效",
        "role": "",
        "agg": ""
      }
    ],
    "sample": [
      {
        "vehicle_id": "C1",
        "plate": "川A00001",
        "plate_color": "蓝",
        "vin": "TESTVIN0000000001",
        "owner_enterprise": "E1",
        "gross_mass": 10000,
        "status": "正常",
        "source_revision": 1,
        "cert_count": 2
      },
      {
        "vehicle_id": "C3",
        "plate": "川B00003",
        "plate_color": "黄",
        "vin": null,
        "owner_enterprise": "E2",
        "gross_mass": 30000,
        "status": "停用",
        "source_revision": 1,
        "cert_count": 0
      },
      {
        "vehicle_id": "C4",
        "plate": null,
        "plate_color": "蓝",
        "vin": null,
        "owner_enterprise": "E2",
        "gross_mass": null,
        "status": "正常",
        "source_revision": 1,
        "cert_count": 0
      },
      {
        "vehicle_id": "C2",
        "plate": "川A00002",
        "plate_color": "蓝",
        "vin": "TESTVIN0000000002",
        "owner_enterprise": "E1",
        "gross_mass": 22000,
        "status": "正常",
        "source_revision": 2,
        "cert_count": 1
      }
    ]
  },
  {
    "id": "DS-ENTPROF-01",
    "ds": "DS-ADS-DERIVED",
    "n": "企业安全画像",
    "cls": "分析结果",
    "gran": "一行＝一个企业（分析结果）",
    "mode": "受控直查",
    "src": "车辆 / 隐患 / 证件",
    "ver": "v1",
    "st": "草稿",
    "asof": "2026-10-15 00:00",
    "key": "enterprise_id",
    "owner": "租户专属",
    "enterprise": "G 县运管所",
    "qc": "2 项（去重键/口径一致）",
    "tbl": "std_ent_profile",
    "freq": "每日 01:00",
    "rows": "412 行",
    "size": "—",
    "refN": 1,
    "vis": "有权限的用户可见",
    "desc": "企业安全画像。一行＝一个企业；风险评分与未闭环隐患数由模型派生，口径见指标库。",
    "authority": "来源系统",
    "dataWatermark": "2026-10-15 00:00",
    "fields": [
      {
        "name": "enterprise_id",
        "cn": "企业唯一标识",
        "type": "VARCHAR",
        "len": 64,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "与企业标准表同键",
        "sens": "—",
        "ai": true,
        "ex": "ENT:9151...",
        "role": "",
        "agg": ""
      },
      {
        "name": "risk_score",
        "cn": "安全风险评分",
        "type": "INT",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "由风险模型输出；口径见指标库",
        "sens": "—",
        "ai": true,
        "ex": "82",
        "role": "",
        "agg": ""
      },
      {
        "name": "veh_total",
        "cn": "车辆总数",
        "type": "INT",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "该企业名下车辆数",
        "sens": "—",
        "ai": true,
        "ex": "36",
        "role": "",
        "agg": ""
      },
      {
        "name": "haz_open",
        "cn": "未闭环隐患数",
        "type": "INT",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "该企业未闭环隐患条数",
        "sens": "—",
        "ai": true,
        "ex": "3",
        "role": "",
        "agg": ""
      }
    ],
    "sample": []
  },
  {
    "id": "DS-RAW-01",
    "ds": "DS-ODS-YZW",
    "n": "省运政·车辆",
    "cls": "原始数据集",
    "gran": "一行＝源表一行（car_id）",
    "mode": "抽取投影",
    "src": "省运政平台",
    "ver": "v1",
    "st": "已发布",
    "asof": "2026-10-15 07:50",
    "key": "car_id",
    "owner": "平台通用",
    "enterprise": "",
    "qc": "1 项（采集完整）",
    "tbl": "raw_yzw_car",
    "freq": "每 15 分钟增量",
    "rows": "1,290 行",
    "size": "5.2 MB",
    "refN": 1,
    "vis": "有权限的用户可见",
    "desc": "省运政平台车辆源表原样落库。不做业务改写；清洗与标准化在「数据集成」中进行。",
    "authority": "来源系统",
    "dataWatermark": "2026-10-15 07:50",
    "fields": [
      {
        "name": "car_id",
        "cn": "源车主键",
        "type": "VARCHAR",
        "len": 64,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "来源原样主键，未做业务改写",
        "sens": "—",
        "ai": true,
        "ex": "5106-0001",
        "role": "",
        "agg": ""
      },
      {
        "name": "plate_no",
        "cn": "源号牌号码",
        "type": "VARCHAR",
        "len": 16,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "源值原样保留；清洗在数据集成中进行",
        "sens": "—",
        "ai": true,
        "ex": "川A12345 ",
        "role": "",
        "agg": ""
      },
      {
        "name": "owner_ent_id",
        "cn": "源企业引用",
        "type": "VARCHAR",
        "len": 64,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "源侧企业标识，尚未映射到标准企业键",
        "sens": "—",
        "ai": true,
        "ex": "ENTID-88",
        "role": "",
        "agg": ""
      },
      {
        "name": "upd_time",
        "cn": "源更新时刻",
        "type": "DATETIME",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "作为采集游标；不做时区改写",
        "sens": "—",
        "ai": true,
        "ex": "2026-10-15 07:50",
        "role": "",
        "agg": ""
      }
    ],
    "sample": []
  },
  {
    "id": "DS-RAW-02",
    "ds": "DS-ODS-ENT",
    "n": "企业库·隐患",
    "cls": "原始数据集",
    "gran": "一行＝源表一行（hz_id）",
    "mode": "抽取投影",
    "src": "企业业务库",
    "ver": "v1",
    "st": "已发布",
    "asof": "2026-10-15 07:30",
    "key": "hz_id",
    "owner": "平台通用",
    "enterprise": "",
    "qc": "1 项（采集完整）",
    "tbl": "raw_ent_hazard",
    "freq": "每 30 分钟增量",
    "rows": "150 行",
    "size": "0.4 MB",
    "refN": 1,
    "vis": "有权限的用户可见",
    "desc": "企业业务库隐患源表原样落库。源文本不做改写，标准状态机在「数据集成」中映射。",
    "authority": "来源系统",
    "dataWatermark": "2026-10-15 07:30",
    "fields": [
      {
        "name": "hz_id",
        "cn": "源隐患主键",
        "type": "VARCHAR",
        "len": 64,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "来源原样主键",
        "sens": "—",
        "ai": true,
        "ex": "HZ-S-1",
        "role": "",
        "agg": ""
      },
      {
        "name": "ent_ref",
        "cn": "源企业引用",
        "type": "VARCHAR",
        "len": 64,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "源侧企业标识",
        "sens": "—",
        "ai": true,
        "ex": "ENTID-88",
        "role": "",
        "agg": ""
      },
      {
        "name": "hz_desc",
        "cn": "隐患描述",
        "type": "VARCHAR",
        "len": 512,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "源文本原样保留",
        "sens": "低",
        "ai": true,
        "ex": "灭火器过期",
        "role": "",
        "agg": ""
      },
      {
        "name": "recv_time",
        "cn": "接收时刻",
        "type": "DATETIME",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "网关接收时间，作为水位",
        "sens": "—",
        "ai": true,
        "ex": "2026-10-15 07:30",
        "role": "",
        "agg": ""
      }
    ],
    "sample": []
  },
  {
    "id": "DS-RAW-03",
    "ds": "DS-ODS-ZF",
    "n": "主防·在线状态",
    "cls": "原始数据集",
    "gran": "一行＝终端一次心跳（dev_id + hb_time）",
    "mode": "抽取投影",
    "src": "主防监控平台",
    "ver": "v1",
    "st": "已发布",
    "asof": "2026-10-15 08:40",
    "key": "dev_id + hb_time",
    "owner": "平台通用",
    "enterprise": "",
    "qc": "1 项（采集完整）",
    "tbl": "raw_zf_online",
    "freq": "实时接入",
    "rows": "18,420 行",
    "size": "22.7 MB",
    "refN": 1,
    "vis": "有权限的用户可见",
    "desc": "主防平台终端在线状态原样落库（协议事件）。在线率指标在指标库中按终端去重计算。",
    "authority": "来源系统",
    "dataWatermark": "2026-10-15 08:40",
    "fields": [
      {
        "name": "dev_id",
        "cn": "终端标识",
        "type": "VARCHAR",
        "len": 64,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "主防平台终端号",
        "sens": "—",
        "ai": true,
        "ex": "DEV-1",
        "role": "",
        "agg": ""
      },
      {
        "name": "car_ref",
        "cn": "源车辆引用",
        "type": "VARCHAR",
        "len": 64,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "源侧车辆标识",
        "sens": "—",
        "ai": true,
        "ex": "car:5106-0001",
        "role": "",
        "agg": ""
      },
      {
        "name": "online",
        "cn": "在线状态",
        "type": "VARCHAR",
        "len": 8,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "在线/离线；协议原始值",
        "sens": "—",
        "ai": true,
        "ex": "在线",
        "role": "",
        "agg": ""
      },
      {
        "name": "hb_time",
        "cn": "心跳时刻",
        "type": "DATETIME",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "协议心跳时间",
        "sens": "—",
        "ai": true,
        "ex": "2026-10-15 08:40",
        "role": "",
        "agg": ""
      }
    ],
    "sample": []
  },
  {
    "id": "DS-RAW-04",
    "ds": "DS-ODS-YZW",
    "n": "省运政·从业人员",
    "cls": "原始数据集",
    "gran": "一行＝源表一行（emp_id）",
    "mode": "抽取投影",
    "src": "省运政平台",
    "ver": "v1",
    "st": "草稿",
    "asof": "2026-10-15 07:50",
    "key": "emp_id",
    "owner": "平台通用",
    "enterprise": "",
    "qc": "1 项（采集完整）",
    "tbl": "raw_yzw_emp",
    "freq": "每日 02:00 全量",
    "rows": "3,120 行",
    "size": "4.1 MB",
    "refN": 0,
    "vis": "有权限的用户可见",
    "desc": "省运政平台从业人员原始落库。原值保留；只要求采集完整与可追溯，不要求业务键与粒度。",
    "authority": "来源系统",
    "dataWatermark": "2026-10-15 07:50",
    "fields": [
      {
        "name": "emp_id",
        "cn": "源人员主键",
        "type": "VARCHAR",
        "len": 64,
        "pk": true,
        "nil": false,
        "def": "",
        "desc": "来源原样主键，未做业务改写",
        "sens": "—",
        "ai": true,
        "ex": "5106-EMP-01",
        "role": "",
        "agg": ""
      },
      {
        "name": "emp_name",
        "cn": "（待补中文名）",
        "type": "VARCHAR",
        "len": 32,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "（待补业务描述）",
        "sens": "中",
        "ai": true,
        "ex": "张伟 ",
        "role": "",
        "agg": ""
      },
      {
        "name": "ent_ref",
        "cn": "源企业引用",
        "type": "VARCHAR",
        "len": 64,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "源侧企业标识，尚未映射到标准企业键",
        "sens": "—",
        "ai": true,
        "ex": "ENTID-88",
        "role": "",
        "agg": ""
      },
      {
        "name": "upd_time",
        "cn": "源更新时刻",
        "type": "DATETIME",
        "len": 0,
        "pk": false,
        "nil": true,
        "def": "",
        "desc": "作为采集游标；不做时区改写",
        "sens": "—",
        "ai": true,
        "ex": "2026-10-15 07:50",
        "role": "",
        "agg": ""
      }
    ],
    "sample": []
  }
]

export const SEED_DATASET_RELEASES: Record<string, DatasetRelease[]> = {
  "DS-ODS-YZW": [
    {
      "version": "v1",
      "at": "2026-10-16 09:20",
      "tables": [
        "raw_yzw_car",
        "raw_yzw_emp"
      ]
    }
  ],
  "DS-ODS-ENT": [
    {
      "version": "v1",
      "at": "2026-10-16 09:20",
      "tables": [
        "raw_ent_hazard"
      ]
    }
  ],
  "DS-ODS-ZF": [
    {
      "version": "v1",
      "at": "2026-10-16 09:20",
      "tables": [
        "raw_zf_online"
      ]
    }
  ],
  "DS-DWD-VEH": [
    {
      "version": "v7",
      "at": "2026-10-16 09:20",
      "tables": [
        "std_vehicle",
        "std_cert"
      ]
    }
  ],
  "DS-DWD-ENT": [
    {
      "version": "v3",
      "at": "2026-10-16 09:20",
      "tables": [
        "std_enterprise"
      ]
    }
  ],
  "DS-DWD-PER": [
    {
      "version": "v2",
      "at": "2026-10-16 09:20",
      "tables": [
        "std_person"
      ]
    }
  ]
}

export const SEED_GRANTS: DataGrant[] = [
  {
    "id": "GRANT-DS-VEH-01-1",
    "target": "应用",
    "object": "智能工作台",
    "tableId": "DS-VEH-01",
    "tableName": "车辆",
    "scope": "本机构",
    "cols": "12/15",
    "row": "本机构",
    "exp": "长期"
  },
  {
    "id": "GRANT-DS-VEH-01-2",
    "target": "API",
    "object": "车辆监管 API",
    "tableId": "DS-VEH-01",
    "tableName": "车辆",
    "scope": "本机构+下级",
    "cols": "8/15",
    "row": "本机构+下级",
    "exp": "长期"
  },
  {
    "id": "GRANT-DS-VEH-01-3",
    "target": "应用",
    "object": "张三（个人）",
    "tableId": "DS-VEH-01",
    "tableName": "车辆",
    "scope": "全量",
    "cols": "15/15",
    "row": "全量",
    "exp": "2026-12-31"
  },
  {
    "id": "GRANT-DS-ENT-01-1",
    "target": "应用",
    "object": "智能工作台",
    "tableId": "DS-ENT-01",
    "tableName": "企业",
    "scope": "本机构",
    "cols": "全部",
    "row": "本机构",
    "exp": "长期"
  },
  {
    "id": "GRANT-DS-ENT-01-2",
    "target": "应用",
    "object": "监管分析",
    "tableId": "DS-ENT-01",
    "tableName": "企业",
    "scope": "本机构+下级",
    "cols": "全部",
    "row": "本机构+下级",
    "exp": "长期"
  },
  {
    "id": "GRANT-DS-PER-01-1",
    "target": "应用",
    "object": "智能工作台",
    "tableId": "DS-PER-01",
    "tableName": "人员",
    "scope": "本机构",
    "cols": "9/12",
    "row": "本机构",
    "exp": "长期"
  },
  {
    "id": "GRANT-DS-CERT-01-1",
    "target": "API",
    "object": "证件核验 API",
    "tableId": "DS-CERT-01",
    "tableName": "证件/证照",
    "scope": "本机构",
    "cols": "10/13",
    "row": "本机构",
    "exp": "长期"
  },
  {
    "id": "GRANT-DS-CERT-01-2",
    "target": "应用",
    "object": "李四（个人）",
    "tableId": "DS-CERT-01",
    "tableName": "证件/证照",
    "scope": "本机构",
    "cols": "13/13",
    "row": "本机构",
    "exp": "长期"
  }
]

export const SEED_ONTOLOGY: OntologyObject[] = [
  {
    "id": "o-ent",
    "n": "企业",
    "dom": "主体",
    "key": "enterprise_id",
    "tbl": "std_enterprise",
    "evi": "用户提供",
    "note": "经营主体；信用代码经校验位核验",
    "props": [
      {
        "p": "enterprise_id",
        "cn": "企业唯一标识",
        "t": "标识符",
        "idf": true,
        "note": "由经核验的信用代码派生"
      },
      {
        "p": "ent_name",
        "cn": "企业名称",
        "t": "文本",
        "idf": false,
        "note": "工商登记全称"
      },
      {
        "p": "credit_code",
        "cn": "统一社会信用代码",
        "t": "文本",
        "idf": true,
        "note": "GB 32100 校验位"
      },
      {
        "p": "industry",
        "cn": "所属行业",
        "t": "枚举",
        "idf": false,
        "note": "道路货物运输 / 旅客运输…"
      },
      {
        "p": "legal_person",
        "cn": "法定代表人",
        "t": "文本",
        "idf": false,
        "note": "仅登记，不供 AI"
      }
    ]
  },
  {
    "id": "o-per",
    "n": "人员",
    "dom": "主体",
    "key": "person_id",
    "tbl": "std_person",
    "evi": "用户提供",
    "note": "业务人员；不等于登录账号",
    "props": [
      {
        "p": "person_id",
        "cn": "人员唯一标识",
        "t": "标识符",
        "idf": true,
        "note": "业务人员标识"
      },
      {
        "p": "person_name",
        "cn": "姓名",
        "t": "文本",
        "idf": false,
        "note": "—"
      },
      {
        "p": "id_card",
        "cn": "身份证号",
        "t": "文本",
        "idf": true,
        "note": "GB 11643；仅掩码展示"
      },
      {
        "p": "post",
        "cn": "岗位",
        "t": "枚举",
        "idf": false,
        "note": "∈ 已登记岗位"
      }
    ]
  },
  {
    "id": "o-veh",
    "n": "车辆",
    "dom": "车辆",
    "key": "vehicle_id",
    "tbl": "std_vehicle",
    "evi": "数据观测",
    "note": "一行＝一台车；换牌不换键",
    "props": [
      {
        "p": "vehicle_id",
        "cn": "车辆唯一标识",
        "t": "标识符",
        "idf": true,
        "note": "域内稳定键"
      },
      {
        "p": "plate",
        "cn": "号牌号码",
        "t": "文本",
        "idf": true,
        "note": "与号牌颜色联合唯一"
      },
      {
        "p": "plate_color",
        "cn": "号牌颜色",
        "t": "枚举",
        "idf": false,
        "note": "蓝/黄/绿/白/黑"
      },
      {
        "p": "vin",
        "cn": "车架号",
        "t": "文本",
        "idf": true,
        "note": "固定 17 位"
      },
      {
        "p": "owner_enterprise",
        "cn": "所属企业",
        "t": "引用",
        "idf": false,
        "note": "指向企业对象"
      }
    ]
  },
  {
    "id": "o-cert",
    "n": "证件",
    "dom": "资质",
    "key": "certificate_id",
    "tbl": "std_cert",
    "evi": "数据观测",
    "note": "一行＝一张证",
    "props": [
      {
        "p": "certificate_id",
        "cn": "证件唯一标识",
        "t": "标识符",
        "idf": true,
        "note": "—"
      },
      {
        "p": "vehicle_id",
        "cn": "关联车辆",
        "t": "引用",
        "idf": false,
        "note": "一车多证"
      },
      {
        "p": "cert_type",
        "cn": "证件类型",
        "t": "枚举",
        "idf": false,
        "note": "道路运输证 / 行驶证…"
      },
      {
        "p": "expire_date",
        "cn": "有效期至",
        "t": "日期",
        "idf": false,
        "note": "到期前 7 日进入预警"
      }
    ]
  },
  {
    "id": "o-hz",
    "n": "隐患",
    "dom": "安全",
    "key": "hazard_id",
    "tbl": "std_hazard",
    "evi": "模型推断",
    "note": "状态机 待整改→整改中→已闭环",
    "props": [
      {
        "p": "hazard_id",
        "cn": "隐患唯一标识",
        "t": "标识符",
        "idf": true,
        "note": "—"
      },
      {
        "p": "vehicle_id",
        "cn": "关联车辆",
        "t": "引用",
        "idf": false,
        "note": "企业级隐患为空"
      },
      {
        "p": "level",
        "cn": "隐患等级",
        "t": "枚举",
        "idf": false,
        "note": "一般 / 重大"
      },
      {
        "p": "state",
        "cn": "隐患状态",
        "t": "枚举",
        "idf": false,
        "note": "状态机三态"
      }
    ]
  },
  {
    "id": "o-line",
    "n": "线路",
    "dom": "运输",
    "key": "route_id",
    "tbl": "",
    "evi": "责任人确认",
    "note": "本体有、尚未落表",
    "props": [
      {
        "p": "route_id",
        "cn": "线路唯一标识",
        "t": "标识符",
        "idf": true,
        "note": "—"
      },
      {
        "p": "route_name",
        "cn": "线路名称",
        "t": "文本",
        "idf": false,
        "note": "—"
      },
      {
        "p": "start_stop",
        "cn": "起点站",
        "t": "文本",
        "idf": false,
        "note": "—"
      },
      {
        "p": "end_stop",
        "cn": "终点站",
        "t": "文本",
        "idf": false,
        "note": "—"
      }
    ]
  }
]

export const SEED_RELATIONS: OntologyRelation[] = [
  {
    "id": "REL-0",
    "a": "o-veh",
    "b": "o-ent",
    "v": "属于",
    "card": "N:1",
    "kind": "eq",
    "note": "按 owner_enterprise 等值关联",
    "order": "agg-first",
    "match": "全部:全部",
    "why": "每台车必有企业；企业下可有多车 ⇒ 先按企业聚合再关联，避免按行展开放大车辆数"
  },
  {
    "id": "REL-1",
    "a": "o-per",
    "b": "o-ent",
    "v": "任职于",
    "card": "N:1",
    "kind": "weak",
    "note": "弱匹配：靠（姓名+证件号）匹配，不是外键",
    "order": "agg-first",
    "match": "全部:部分",
    "why": "人员必属某企业；但存在无人员的企业 ⇒ 建企业维度时人员侧会补空（不得补零）"
  },
  {
    "id": "REL-2",
    "a": "o-veh",
    "b": "o-cert",
    "v": "持有",
    "card": "1:N",
    "kind": "eq",
    "note": "按 vehicle_id 等值关联",
    "order": "join-first",
    "match": "全部:部分",
    "why": "需保留「无证件车辆」这一事实 ⇒ 先关联后聚合；证件侧部分匹配，内连接会丢车"
  },
  {
    "id": "REL-3",
    "a": "o-veh",
    "b": "o-hz",
    "v": "涉及",
    "card": "1:N",
    "kind": "eq",
    "note": "按 vehicle_id 关联",
    "order": "join-first",
    "match": "部分:全部",
    "why": "企业级隐患的 vehicle_id 为空 ⇒ 车辆侧部分匹配；按车辆统计隐患时须显式声明口径"
  },
  {
    "id": "REL-4",
    "a": "o-line",
    "b": "o-veh",
    "v": "管辖",
    "card": "1:N",
    "kind": "gov",
    "note": "管辖关系：组织层级职责，非数据外键",
    "order": "join-first",
    "match": "全部:部分",
    "why": "管辖不是数据关联，不生成 JOIN；此处登记仅用于表达职责范围"
  }
]

export const SEED_TERMS: OntologyTerm[] = [
  {
    "id": "TERM-01",
    "std": "车辆",
    "syn": [
      "车",
      "机动车",
      "营运车辆"
    ],
    "alias": [
      "car",
      "veh",
      "vehicle"
    ],
    "to": "本体 · 车辆对象",
    "st": "已发布"
  },
  {
    "id": "TERM-02",
    "std": "号牌号码",
    "syn": [
      "车牌",
      "车牌号",
      "车号"
    ],
    "alias": [
      "plate",
      "plate_no"
    ],
    "to": "车辆对象 · plate 属性",
    "st": "已发布"
  },
  {
    "id": "TERM-03",
    "std": "统一社会信用代码",
    "syn": [
      "信用代码",
      "统一码",
      "社信码"
    ],
    "alias": [
      "credit_code",
      "uscc"
    ],
    "to": "企业对象 · credit_code",
    "st": "已发布"
  },
  {
    "id": "TERM-04",
    "std": "道路运输证",
    "syn": [
      "运输证",
      "营运证"
    ],
    "alias": [
      "road_transport_cert"
    ],
    "to": "证件对象 · 证件类型枚举",
    "st": "已发布"
  },
  {
    "id": "TERM-05",
    "std": "三检",
    "syn": [
      "出车前/行车中/收车后检查",
      "三项检查"
    ],
    "alias": [
      "inspection"
    ],
    "to": "三检记录 · 阶段枚举",
    "st": "已发布"
  },
  {
    "id": "TERM-06",
    "std": "隐患",
    "syn": [
      "隐患项",
      "安全问题"
    ],
    "alias": [
      "hazard"
    ],
    "to": "本体 · 隐患对象",
    "st": "草稿"
  }
]

export const SEED_METRIC_DEFS: MetricDef[] = [
  {
    "id": "M-VEH-COUNT",
    "n": "车辆数",
    "gran": "一行＝一台车",
    "formula": "COUNT(DISTINCT vehicle_id)",
    "dims": [
      "企业",
      "车辆类型",
      "地域"
    ],
    "unit": "台",
    "ver": "v1",
    "st": "已发布",
    "val": "1,286",
    "tableId": "DS-VEH-01",
    "note": ""
  },
  {
    "id": "M-ENT-COUNT",
    "n": "企业数",
    "gran": "一行＝一个企业",
    "formula": "COUNT(DISTINCT enterprise_id)",
    "dims": [
      "行业",
      "地域",
      "经营状态"
    ],
    "unit": "家",
    "ver": "v1",
    "st": "已发布",
    "val": "412",
    "tableId": "DS-ENT-01",
    "note": ""
  },
  {
    "id": "M-CERT-EXPIRE",
    "n": "7 日内到期证件数",
    "gran": "一行＝一张证",
    "formula": "COUNT(certificate_id WHERE expire ≤ now+7d)",
    "dims": [
      "证件类型",
      "企业"
    ],
    "unit": "张",
    "ver": "v1",
    "st": "已发布",
    "val": "37",
    "tableId": "DS-CERT-01",
    "note": ""
  },
  {
    "id": "M-INSP-RATE",
    "n": "三检完成率",
    "gran": "一行＝一项应检",
    "formula": "已完成应检项数 ÷ 应检查项集合 P",
    "dims": [
      "企业",
      "阶段"
    ],
    "unit": "%",
    "ver": "v1",
    "st": "待试算",
    "val": "—",
    "tableId": "DS-HAZ-01",
    "note": "分母来源（排班规则）未配置 → 显示不可用，不用 0 掩盖"
  }
]

export const SEED_COMBOS: QueryCombo[] = [
  {
    "id": "CB-01",
    "n": "车辆安全视图组合",
    "main": "DS-DWD-VEH",
    "aux": [
      "DS-DWD-ENT",
      "DS-DWD-HAZ"
    ],
    "order": "agg-first",
    "refs": 3,
    "note": "车辆为行基准。企业与企业隐患为辅助侧：非关联字段先聚合；无隐患车辆在隐患侧显示 `-`，不补 0。"
  }
]

export const SEED_SERVICES: ApiService[] = [
  {
    "id": "API-01",
    "n": "车辆查询",
    "path": "/openapi/v1/vehicles",
    "m": "GET",
    "tables": [
      "std_vehicle"
    ],
    "st": "已停用",
    "qps": 50,
    "daily": 200000,
    "limit": 1000,
    "timeout": 5000,
    "fields": "vehicle_id, plate, vehicle_type, usage, owner_enterprise",
    "mask": "责任人手机号（脱敏）",
    "callers": "BI 大屏 · 问数 Agent · 三检表单",
    "last": "2026-10-08 15:40",
    "ip": []
  },
  {
    "id": "API-02",
    "n": "企业查询",
    "path": "/openapi/v1/enterprises",
    "m": "GET",
    "tables": [
      "std_enterprise"
    ],
    "st": "已停用",
    "qps": 20,
    "daily": 50000,
    "limit": 500,
    "timeout": 5000,
    "fields": "enterprise_id, ent_name, credit_code, industry",
    "mask": "—",
    "callers": "县端监管应用",
    "last": "2026-10-08 15:38",
    "ip": []
  },
  {
    "id": "API-03",
    "n": "车辆证件（关联）",
    "path": "/openapi/v1/vehicles/{id}/certs",
    "m": "GET",
    "tables": [
      "std_vehicle",
      "std_cert"
    ],
    "st": "已停用",
    "qps": 20,
    "daily": 50000,
    "limit": 200,
    "timeout": 5000,
    "fields": "certificate_id, cert_type, cert_no, expire_date, state",
    "mask": "—",
    "callers": "资质核对 · 预警规则",
    "last": "2026-10-08 15:12",
    "ip": []
  },
  {
    "id": "API-04",
    "n": "指标查询",
    "path": "/openapi/v1/metrics",
    "m": "GET",
    "tables": [
      "metric"
    ],
    "st": "已停用",
    "qps": 100,
    "daily": 500000,
    "limit": 200,
    "timeout": 5000,
    "fields": "metric_id, name, value, asof",
    "mask": "—",
    "callers": "AI 中台 MCP · 问数 Agent",
    "last": "2026-10-08 15:42",
    "ip": []
  },
  {
    "id": "API-05",
    "n": "人员查询（受限）",
    "path": "/openapi/v1/personnel",
    "m": "GET",
    "tables": [
      "std_person"
    ],
    "st": "草稿",
    "qps": 5,
    "daily": 2000,
    "limit": 100,
    "timeout": 5000,
    "fields": "person_id, name, post, enterprise_id",
    "mask": "phone（完全屏蔽）",
    "callers": "—",
    "last": "—",
    "ip": []
  }
]

export const RELATION_VERIFY: Record<string, string> = {
  "eq": "待核验",
  "weak": "弱匹配",
  "gov": "职责关系"
}
