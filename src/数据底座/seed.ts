/* 数据底座种子数据：取自原型 一底座文件/交通安全一底座_v1.74_需求与原型/原型（本地评审数据）。
 * 字段裁剪为界面所需的最小集合；改数据只改本文件，页面不写死业务值。 */
import type {
  ApiSummary,
  DataSetSummary,
  DataSource,
  DataTableSummary,
  IntegrationTask,
  MetricSummary,
  QualityBatch,
} from './types'

export const SEED_SOURCES: DataSource[] = [
  {
    "id": "SRC-01",
    "key": "yzw",
    "name": "省运政平台",
    "scope": "ext",
    "kind": "MySQL",
    "host": "10.20.30.40",
    "port": 3306,
    "database": "yzw_prod",
    "user": "yzw_ro",
    "ssl": "关闭",
    "charset": "默认",
    "status": "已连通",
    "owner": "省运政运维组",
    "allowedTables": [
      "data_car",
      "data_car_certificates",
      "data_car_driver"
    ],
    "lastTested": "2026-10-15 08:00",
    "configVersion": 1,
    "pendingConfig": false,
    "objects": [
      {
        "id": "car",
        "name": "car",
        "schema": "",
        "columns": [
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "plate_no",
            "type": "string"
          },
          {
            "name": "plate_color",
            "type": "string"
          },
          {
            "name": "vin",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "gross_mass",
            "type": "number"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "update_time",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 5
      },
      {
        "id": "enterprise",
        "name": "enterprise",
        "schema": "",
        "columns": [
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "ent_name",
            "type": "string"
          },
          {
            "name": "credit_code",
            "type": "string"
          },
          {
            "name": "county_code",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "employee",
        "name": "employee",
        "schema": "",
        "columns": [
          {
            "name": "emp_id",
            "type": "string"
          },
          {
            "name": "emp_name",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "post",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "phone",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "car_certificates",
        "name": "car_certificates",
        "schema": "",
        "columns": [
          {
            "name": "cert_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 3
      },
      {
        "id": "biz_check",
        "name": "biz_check",
        "schema": "",
        "columns": [
          {
            "name": "check_id",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "kind",
            "type": "string"
          },
          {
            "name": "result",
            "type": "string"
          },
          {
            "name": "check_time",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "review_DS-VEH-01",
        "name": "合成标准投影 车辆",
        "schema": "",
        "columns": [
          {
            "name": "vehicle_id",
            "type": "string"
          },
          {
            "name": "plate",
            "type": "string"
          },
          {
            "name": "plate_color",
            "type": "string"
          },
          {
            "name": "vin",
            "type": "string"
          },
          {
            "name": "vehicle_type",
            "type": "UNKNOWN"
          },
          {
            "name": "usage",
            "type": "UNKNOWN"
          },
          {
            "name": "owner_enterprise",
            "type": "string"
          },
          {
            "name": "gross_mass",
            "type": "number"
          },
          {
            "name": "reg_date",
            "type": "UNKNOWN"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "cert_count",
            "type": "number"
          },
          {
            "name": "last_seen",
            "type": "UNKNOWN"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          }
        ],
        "sampleRows": 4
      },
      {
        "id": "review_DS-ENT-01",
        "name": "合成标准投影 企业",
        "schema": "",
        "columns": [
          {
            "name": "enterprise_id",
            "type": "string"
          },
          {
            "name": "ent_name",
            "type": "string"
          },
          {
            "name": "credit_code",
            "type": "string"
          },
          {
            "name": "industry",
            "type": "UNKNOWN"
          },
          {
            "name": "legal_person",
            "type": "UNKNOWN"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "review_DS-PER-01",
        "name": "合成标准投影 人员",
        "schema": "",
        "columns": [
          {
            "name": "person_id",
            "type": "string"
          },
          {
            "name": "person_name",
            "type": "string"
          },
          {
            "name": "id_card",
            "type": "UNKNOWN"
          },
          {
            "name": "owner_enterprise",
            "type": "UNKNOWN"
          },
          {
            "name": "post",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "review_DS-CERT-01",
        "name": "合成标准投影 证件/证照",
        "schema": "",
        "columns": [
          {
            "name": "certificate_id",
            "type": "string"
          },
          {
            "name": "vehicle_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "string"
          },
          {
            "name": "expire_date",
            "type": "UNKNOWN"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          }
        ],
        "sampleRows": 3
      },
      {
        "id": "review_DS-HAZ-01",
        "name": "合成标准投影 隐患",
        "schema": "",
        "columns": [
          {
            "name": "hazard_id",
            "type": "UNKNOWN"
          },
          {
            "name": "vehicle_id",
            "type": "UNKNOWN"
          },
          {
            "name": "level",
            "type": "UNKNOWN"
          },
          {
            "name": "deadline",
            "type": "UNKNOWN"
          },
          {
            "name": "state",
            "type": "UNKNOWN"
          },
          {
            "name": "owner_ent_id",
            "type": "UNKNOWN"
          }
        ],
        "sampleRows": 0
      },
      {
        "id": "review_DS-VEHARC-01",
        "name": "合成标准投影 车辆技术档案",
        "schema": "",
        "columns": [
          {
            "name": "vehicle_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "UNKNOWN"
          },
          {
            "name": "cert_no",
            "type": "UNKNOWN"
          },
          {
            "name": "cert_state",
            "type": "UNKNOWN"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          }
        ],
        "sampleRows": 4
      },
      {
        "id": "review_DS-ENTPROF-01",
        "name": "合成标准投影 企业安全画像",
        "schema": "",
        "columns": [
          {
            "name": "enterprise_id",
            "type": "UNKNOWN"
          },
          {
            "name": "risk_score",
            "type": "UNKNOWN"
          },
          {
            "name": "veh_total",
            "type": "UNKNOWN"
          },
          {
            "name": "haz_open",
            "type": "UNKNOWN"
          },
          {
            "name": "owner_ent_id",
            "type": "UNKNOWN"
          }
        ],
        "sampleRows": 0
      },
      {
        "id": "review_DS-RAW-01",
        "name": "合成标准投影 省运政·车辆",
        "schema": "",
        "columns": [
          {
            "name": "car_id",
            "type": "UNKNOWN"
          },
          {
            "name": "plate_no",
            "type": "UNKNOWN"
          },
          {
            "name": "owner_ent_id",
            "type": "UNKNOWN"
          },
          {
            "name": "upd_time",
            "type": "UNKNOWN"
          }
        ],
        "sampleRows": 0
      },
      {
        "id": "review_DS-RAW-02",
        "name": "合成标准投影 企业库·隐患",
        "schema": "",
        "columns": [
          {
            "name": "hz_id",
            "type": "UNKNOWN"
          },
          {
            "name": "ent_ref",
            "type": "UNKNOWN"
          },
          {
            "name": "hz_desc",
            "type": "UNKNOWN"
          },
          {
            "name": "recv_time",
            "type": "UNKNOWN"
          },
          {
            "name": "owner_ent_id",
            "type": "UNKNOWN"
          }
        ],
        "sampleRows": 0
      },
      {
        "id": "review_DS-RAW-03",
        "name": "合成标准投影 主防·在线状态",
        "schema": "",
        "columns": [
          {
            "name": "dev_id",
            "type": "UNKNOWN"
          },
          {
            "name": "car_ref",
            "type": "UNKNOWN"
          },
          {
            "name": "online",
            "type": "UNKNOWN"
          },
          {
            "name": "hb_time",
            "type": "UNKNOWN"
          },
          {
            "name": "owner_ent_id",
            "type": "UNKNOWN"
          }
        ],
        "sampleRows": 0
      },
      {
        "id": "review_DS-RAW-04",
        "name": "合成标准投影 省运政·从业人员",
        "schema": "",
        "columns": [
          {
            "name": "emp_id",
            "type": "UNKNOWN"
          },
          {
            "name": "emp_name",
            "type": "UNKNOWN"
          },
          {
            "name": "ent_ref",
            "type": "UNKNOWN"
          },
          {
            "name": "upd_time",
            "type": "UNKNOWN"
          },
          {
            "name": "owner_ent_id",
            "type": "UNKNOWN"
          }
        ],
        "sampleRows": 0
      }
    ]
  },
  {
    "id": "SRC-02",
    "key": "ent_biz",
    "name": "企业业务库",
    "scope": "ext",
    "kind": "PostgreSQL",
    "host": "10.20.31.20",
    "port": 5432,
    "database": "ent_biz",
    "user": "ent_ro",
    "ssl": "开启",
    "charset": "默认",
    "status": "已连通",
    "owner": "交通帮技术组",
    "allowedTables": [
      "enterprise",
      "vehicle",
      "inspection",
      "hazard"
    ],
    "lastTested": "2026-10-15 08:12",
    "configVersion": 1,
    "pendingConfig": false,
    "objects": [
      {
        "id": "car",
        "name": "car",
        "schema": "",
        "columns": [
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "plate_no",
            "type": "string"
          },
          {
            "name": "plate_color",
            "type": "string"
          },
          {
            "name": "vin",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "gross_mass",
            "type": "number"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "update_time",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 5
      },
      {
        "id": "enterprise",
        "name": "enterprise",
        "schema": "",
        "columns": [
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "ent_name",
            "type": "string"
          },
          {
            "name": "credit_code",
            "type": "string"
          },
          {
            "name": "county_code",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "employee",
        "name": "employee",
        "schema": "",
        "columns": [
          {
            "name": "emp_id",
            "type": "string"
          },
          {
            "name": "emp_name",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "post",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "phone",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "car_certificates",
        "name": "car_certificates",
        "schema": "",
        "columns": [
          {
            "name": "cert_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 3
      },
      {
        "id": "biz_check",
        "name": "biz_check",
        "schema": "",
        "columns": [
          {
            "name": "check_id",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "kind",
            "type": "string"
          },
          {
            "name": "result",
            "type": "string"
          },
          {
            "name": "check_time",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      }
    ]
  },
  {
    "id": "SRC-03",
    "key": "veh_arch",
    "name": "车辆技术档案库",
    "scope": "ext",
    "kind": "达梦",
    "host": "10.20.32.11",
    "port": 5236,
    "database": "VEHARCH",
    "user": "arch_ro",
    "ssl": "关闭",
    "charset": "默认",
    "status": "待测试",
    "owner": "县运管所",
    "allowedTables": [
      "veh_arch_main"
    ],
    "lastTested": "—",
    "configVersion": 1,
    "pendingConfig": false,
    "objects": [
      {
        "id": "car",
        "name": "car",
        "schema": "",
        "columns": [
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "plate_no",
            "type": "string"
          },
          {
            "name": "plate_color",
            "type": "string"
          },
          {
            "name": "vin",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "gross_mass",
            "type": "number"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "update_time",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 5
      },
      {
        "id": "enterprise",
        "name": "enterprise",
        "schema": "",
        "columns": [
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "ent_name",
            "type": "string"
          },
          {
            "name": "credit_code",
            "type": "string"
          },
          {
            "name": "county_code",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "employee",
        "name": "employee",
        "schema": "",
        "columns": [
          {
            "name": "emp_id",
            "type": "string"
          },
          {
            "name": "emp_name",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "post",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "phone",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "car_certificates",
        "name": "car_certificates",
        "schema": "",
        "columns": [
          {
            "name": "cert_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 3
      },
      {
        "id": "biz_check",
        "name": "biz_check",
        "schema": "",
        "columns": [
          {
            "name": "check_id",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "kind",
            "type": "string"
          },
          {
            "name": "result",
            "type": "string"
          },
          {
            "name": "check_time",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      }
    ]
  },
  {
    "id": "SRC-04",
    "key": "ck",
    "name": "分析库（ClickHouse）",
    "scope": "ext",
    "kind": "ClickHouse",
    "host": "10.20.33.10",
    "port": 8123,
    "database": "analytics",
    "user": "ck_ro",
    "ssl": "关闭",
    "charset": "默认",
    "status": "已连通",
    "owner": "数据组",
    "allowedTables": [
      "car_daily_stat",
      "hazard_daily_stat"
    ],
    "lastTested": "2026-10-15 06:00",
    "configVersion": 1,
    "pendingConfig": false,
    "objects": [
      {
        "id": "car",
        "name": "car",
        "schema": "",
        "columns": [
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "plate_no",
            "type": "string"
          },
          {
            "name": "plate_color",
            "type": "string"
          },
          {
            "name": "vin",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "gross_mass",
            "type": "number"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "update_time",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 5
      },
      {
        "id": "enterprise",
        "name": "enterprise",
        "schema": "",
        "columns": [
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "ent_name",
            "type": "string"
          },
          {
            "name": "credit_code",
            "type": "string"
          },
          {
            "name": "county_code",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "employee",
        "name": "employee",
        "schema": "",
        "columns": [
          {
            "name": "emp_id",
            "type": "string"
          },
          {
            "name": "emp_name",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "post",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "phone",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "car_certificates",
        "name": "car_certificates",
        "schema": "",
        "columns": [
          {
            "name": "cert_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 3
      },
      {
        "id": "biz_check",
        "name": "biz_check",
        "schema": "",
        "columns": [
          {
            "name": "check_id",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "kind",
            "type": "string"
          },
          {
            "name": "result",
            "type": "string"
          },
          {
            "name": "check_time",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      }
    ]
  },
  {
    "id": "SRC-05",
    "key": "doris",
    "name": "报表库（Doris）",
    "scope": "ext",
    "kind": "Doris",
    "host": "10.20.33.20",
    "port": 9030,
    "database": "report",
    "user": "doris_ro",
    "ssl": "关闭",
    "charset": "默认",
    "status": "已连通",
    "owner": "数据组",
    "allowedTables": [
      "rpt_vehicle",
      "rpt_enterprise"
    ],
    "lastTested": "2026-10-15 06:30",
    "configVersion": 1,
    "pendingConfig": false,
    "objects": [
      {
        "id": "car",
        "name": "car",
        "schema": "",
        "columns": [
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "plate_no",
            "type": "string"
          },
          {
            "name": "plate_color",
            "type": "string"
          },
          {
            "name": "vin",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "gross_mass",
            "type": "number"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "update_time",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 5
      },
      {
        "id": "enterprise",
        "name": "enterprise",
        "schema": "",
        "columns": [
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "ent_name",
            "type": "string"
          },
          {
            "name": "credit_code",
            "type": "string"
          },
          {
            "name": "county_code",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "employee",
        "name": "employee",
        "schema": "",
        "columns": [
          {
            "name": "emp_id",
            "type": "string"
          },
          {
            "name": "emp_name",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "post",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "phone",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "car_certificates",
        "name": "car_certificates",
        "schema": "",
        "columns": [
          {
            "name": "cert_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 3
      },
      {
        "id": "biz_check",
        "name": "biz_check",
        "schema": "",
        "columns": [
          {
            "name": "check_id",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "kind",
            "type": "string"
          },
          {
            "name": "result",
            "type": "string"
          },
          {
            "name": "check_time",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      }
    ]
  },
  {
    "id": "SRC-06",
    "key": "lwlk",
    "name": "省联网联控系统",
    "scope": "ext",
    "kind": "KingbaseES",
    "host": "10.20.34.5",
    "port": 54321,
    "database": "lwlk",
    "user": "lwlk_ro",
    "ssl": "开启",
    "charset": "默认",
    "status": "密码错误",
    "owner": "中国交通通信信息中心",
    "allowedTables": [
      "gps_history",
      "alarm_history"
    ],
    "lastTested": "2026-10-14 02:10",
    "configVersion": 1,
    "pendingConfig": false,
    "objects": [
      {
        "id": "car",
        "name": "car",
        "schema": "",
        "columns": [
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "plate_no",
            "type": "string"
          },
          {
            "name": "plate_color",
            "type": "string"
          },
          {
            "name": "vin",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "gross_mass",
            "type": "number"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "update_time",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 5
      },
      {
        "id": "enterprise",
        "name": "enterprise",
        "schema": "",
        "columns": [
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "ent_name",
            "type": "string"
          },
          {
            "name": "credit_code",
            "type": "string"
          },
          {
            "name": "county_code",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "employee",
        "name": "employee",
        "schema": "",
        "columns": [
          {
            "name": "emp_id",
            "type": "string"
          },
          {
            "name": "emp_name",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "post",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "phone",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "car_certificates",
        "name": "car_certificates",
        "schema": "",
        "columns": [
          {
            "name": "cert_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 3
      },
      {
        "id": "biz_check",
        "name": "biz_check",
        "schema": "",
        "columns": [
          {
            "name": "check_id",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "kind",
            "type": "string"
          },
          {
            "name": "result",
            "type": "string"
          },
          {
            "name": "check_time",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      }
    ]
  },
  {
    "id": "SRC-07",
    "key": "gw_db",
    "name": "接入子系统库",
    "scope": "int",
    "kind": "PostgreSQL",
    "host": "—",
    "port": 0,
    "database": "gw",
    "user": "—",
    "ssl": "—",
    "charset": "默认",
    "status": "已连通",
    "owner": "接入子系统",
    "allowedTables": [
      "gw_raw_frame",
      "gw_pending_batch",
      "gw_accepted_batch"
    ],
    "lastTested": "2026-10-15 08:15",
    "configVersion": 1,
    "pendingConfig": false,
    "objects": [
      {
        "id": "car",
        "name": "car",
        "schema": "",
        "columns": [
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "plate_no",
            "type": "string"
          },
          {
            "name": "plate_color",
            "type": "string"
          },
          {
            "name": "vin",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "gross_mass",
            "type": "number"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "update_time",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 5
      },
      {
        "id": "enterprise",
        "name": "enterprise",
        "schema": "",
        "columns": [
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "ent_name",
            "type": "string"
          },
          {
            "name": "credit_code",
            "type": "string"
          },
          {
            "name": "county_code",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "employee",
        "name": "employee",
        "schema": "",
        "columns": [
          {
            "name": "emp_id",
            "type": "string"
          },
          {
            "name": "emp_name",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "post",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "phone",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "car_certificates",
        "name": "car_certificates",
        "schema": "",
        "columns": [
          {
            "name": "cert_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 3
      },
      {
        "id": "biz_check",
        "name": "biz_check",
        "schema": "",
        "columns": [
          {
            "name": "check_id",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "kind",
            "type": "string"
          },
          {
            "name": "result",
            "type": "string"
          },
          {
            "name": "check_time",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      }
    ]
  },
  {
    "id": "SRC-08",
    "key": "lc_db",
    "name": "低代码应用库",
    "scope": "int",
    "kind": "PostgreSQL",
    "host": "—",
    "port": 0,
    "database": "lowcode",
    "user": "—",
    "ssl": "—",
    "charset": "默认",
    "status": "已连通",
    "owner": "低代码平台",
    "allowedTables": [
      "app_meta",
      "app_data_inspection",
      "app_data_hazard"
    ],
    "lastTested": "2026-10-15 08:14",
    "configVersion": 1,
    "pendingConfig": false,
    "objects": [
      {
        "id": "car",
        "name": "car",
        "schema": "",
        "columns": [
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "plate_no",
            "type": "string"
          },
          {
            "name": "plate_color",
            "type": "string"
          },
          {
            "name": "vin",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "gross_mass",
            "type": "number"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "update_time",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 5
      },
      {
        "id": "enterprise",
        "name": "enterprise",
        "schema": "",
        "columns": [
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "ent_name",
            "type": "string"
          },
          {
            "name": "credit_code",
            "type": "string"
          },
          {
            "name": "county_code",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "employee",
        "name": "employee",
        "schema": "",
        "columns": [
          {
            "name": "emp_id",
            "type": "string"
          },
          {
            "name": "emp_name",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "post",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "phone",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "car_certificates",
        "name": "car_certificates",
        "schema": "",
        "columns": [
          {
            "name": "cert_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 3
      },
      {
        "id": "biz_check",
        "name": "biz_check",
        "schema": "",
        "columns": [
          {
            "name": "check_id",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "kind",
            "type": "string"
          },
          {
            "name": "result",
            "type": "string"
          },
          {
            "name": "check_time",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      }
    ]
  },
  {
    "id": "SRC-09",
    "key": "xls_ent",
    "name": "企业上报台账（Excel）",
    "scope": "file",
    "kind": "Excel（.xlsx / .xls）",
    "host": "—",
    "port": 0,
    "database": "—",
    "user": "—",
    "ssl": "—",
    "charset": "默认",
    "status": "已连通",
    "owner": "区县运管所",
    "allowedTables": [
      "安全隐患台账、培训记录、车辆年审名单（按表头识别）"
    ],
    "lastTested": "2026-10-15 09:10",
    "configVersion": 1,
    "pendingConfig": false,
    "objects": [
      {
        "id": "car",
        "name": "car",
        "schema": "",
        "columns": [
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "plate_no",
            "type": "string"
          },
          {
            "name": "plate_color",
            "type": "string"
          },
          {
            "name": "vin",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "gross_mass",
            "type": "number"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "update_time",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 5
      },
      {
        "id": "enterprise",
        "name": "enterprise",
        "schema": "",
        "columns": [
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "ent_name",
            "type": "string"
          },
          {
            "name": "credit_code",
            "type": "string"
          },
          {
            "name": "county_code",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "employee",
        "name": "employee",
        "schema": "",
        "columns": [
          {
            "name": "emp_id",
            "type": "string"
          },
          {
            "name": "emp_name",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "post",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "phone",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "car_certificates",
        "name": "car_certificates",
        "schema": "",
        "columns": [
          {
            "name": "cert_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 3
      },
      {
        "id": "biz_check",
        "name": "biz_check",
        "schema": "",
        "columns": [
          {
            "name": "check_id",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "kind",
            "type": "string"
          },
          {
            "name": "result",
            "type": "string"
          },
          {
            "name": "check_time",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      }
    ]
  },
  {
    "id": "SRC-010",
    "key": "csv_audit",
    "name": "车辆年审名单（CSV）",
    "scope": "file",
    "kind": "CSV（.csv）",
    "host": "—",
    "port": 0,
    "database": "—",
    "user": "—",
    "ssl": "—",
    "charset": "默认",
    "status": "待测试",
    "owner": "车辆技术股",
    "allowedTables": [
      "车牌、年审日期、技术等级（按表头识别）"
    ],
    "lastTested": "—",
    "configVersion": 1,
    "pendingConfig": false,
    "objects": [
      {
        "id": "car",
        "name": "car",
        "schema": "",
        "columns": [
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "plate_no",
            "type": "string"
          },
          {
            "name": "plate_color",
            "type": "string"
          },
          {
            "name": "vin",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "gross_mass",
            "type": "number"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "update_time",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 5
      },
      {
        "id": "enterprise",
        "name": "enterprise",
        "schema": "",
        "columns": [
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "ent_name",
            "type": "string"
          },
          {
            "name": "credit_code",
            "type": "string"
          },
          {
            "name": "county_code",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "employee",
        "name": "employee",
        "schema": "",
        "columns": [
          {
            "name": "emp_id",
            "type": "string"
          },
          {
            "name": "emp_name",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "post",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string"
          },
          {
            "name": "phone",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      },
      {
        "id": "car_certificates",
        "name": "car_certificates",
        "schema": "",
        "columns": [
          {
            "name": "cert_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "cert_type",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "owner_ent_id",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 3
      },
      {
        "id": "biz_check",
        "name": "biz_check",
        "schema": "",
        "columns": [
          {
            "name": "check_id",
            "type": "string"
          },
          {
            "name": "ent_id",
            "type": "string"
          },
          {
            "name": "car_id",
            "type": "string"
          },
          {
            "name": "kind",
            "type": "string"
          },
          {
            "name": "result",
            "type": "string"
          },
          {
            "name": "check_time",
            "type": "string"
          },
          {
            "name": "state",
            "type": "string"
          },
          {
            "name": "source_revision",
            "type": "number"
          }
        ],
        "sampleRows": 2
      }
    ]
  }
]

export const SEED_TASKS: IntegrationTask[] = [
  {
    "id": "JOB-0012",
    "name": "车辆标准化",
    "version": "v7",
    "status": "草稿",
    "triggerMode": "定时触发",
    "triggerText": "每 15 分钟 · 增量",
    "lastRun": "—",
    "watermark": "—",
    "owner": "张数据",
    "cron": "*/15 * * * *",
    "timezone": "Asia/Shanghai",
    "runMode": "增量（按水位）",
    "overlap": "跳过（上一批未结束时）",
    "onError": "好行继续并标记部分成功",
    "identity": "数据同步服务账号（svc-data-sync）",
    "sourceId": "SRC-01",
    "sourceObject": "car",
    "sourceFields": [
      "car_id",
      "plate_no",
      "plate_color",
      "vin",
      "owner_ent_id",
      "gross_mass",
      "status",
      "update_time",
      "source_revision"
    ],
    "targetDatasetId": "DS-DWD-VEH",
    "targetTable": "review_car",
    "targetKey": "car_id",
    "nodes": [
      {
        "id": "n-mw4q74o6-j7gmm",
        "type": "source",
        "label": "来源 · car",
        "detail": "省运政平台 / car · 9 个字段"
      },
      {
        "id": "n-mw4q74o6-jr6mk",
        "type": "dedup",
        "label": "按业务键保留最新",
        "detail": "业务键 car_id · 保留最新"
      },
      {
        "id": "n-mw4q74o6-js4m7",
        "type": "output",
        "label": "输出评审草稿",
        "detail": "写入 DS-DWD-VEH / review_car · 主键 car_id"
      }
    ],
    "runs": []
  },
  {
    "id": "JOB-0013",
    "name": "证件台账同步",
    "version": "v5",
    "status": "草稿",
    "triggerMode": "定时触发",
    "triggerText": "每 30 分钟 · 增量",
    "lastRun": "—",
    "watermark": "—",
    "owner": "张数据",
    "cron": "*/30 * * * *",
    "timezone": "Asia/Shanghai",
    "runMode": "增量（按水位）",
    "overlap": "跳过（上一批未结束时）",
    "onError": "好行继续并标记部分成功",
    "identity": "数据同步服务账号（svc-data-sync）",
    "sourceId": "SRC-01",
    "sourceObject": "car_certificates",
    "sourceFields": [
      "cert_id",
      "car_id",
      "cert_type",
      "state",
      "owner_ent_id",
      "source_revision"
    ],
    "targetDatasetId": "DS-DWD-VEH",
    "targetTable": "review_car_certificates",
    "targetKey": "cert_id",
    "nodes": [
      {
        "id": "n-mw4q74om-1wbn0",
        "type": "source",
        "label": "来源 · car_certificates",
        "detail": "省运政平台 / car_certificates · 6 个字段"
      },
      {
        "id": "n-mw4q74om-d7inp",
        "type": "dedup",
        "label": "按业务键保留最新",
        "detail": "业务键 cert_id · 保留最新"
      },
      {
        "id": "n-mw4q74om-vzu82",
        "type": "output",
        "label": "输出评审草稿",
        "detail": "写入 DS-DWD-VEH / review_car_certificates · 主键 cert_id"
      }
    ],
    "runs": []
  },
  {
    "id": "JOB-0014",
    "name": "企业档案同步",
    "version": "v3",
    "status": "草稿",
    "triggerMode": "定时触发",
    "triggerText": "每日 02:00 · 全量",
    "lastRun": "—",
    "watermark": "—",
    "owner": "李数据",
    "cron": "0 2 * * *",
    "timezone": "Asia/Shanghai",
    "runMode": "全量快照",
    "overlap": "跳过（上一批未结束时）",
    "onError": "好行继续并标记部分成功",
    "identity": "数据同步服务账号（svc-data-sync）",
    "sourceId": "SRC-02",
    "sourceObject": "enterprise",
    "sourceFields": [
      "ent_id",
      "ent_name",
      "credit_code",
      "county_code",
      "status",
      "source_revision"
    ],
    "targetDatasetId": "DS-DWD-ENT",
    "targetTable": "review_enterprise",
    "targetKey": "ent_id",
    "nodes": [
      {
        "id": "n-mw4q74ox-li83j",
        "type": "source",
        "label": "来源 · enterprise",
        "detail": "企业业务库 / enterprise · 6 个字段"
      },
      {
        "id": "n-mw4q74ox-p7x4x",
        "type": "dedup",
        "label": "按业务键保留最新",
        "detail": "业务键 ent_id · 保留最新"
      },
      {
        "id": "n-mw4q74ox-a7t7e",
        "type": "output",
        "label": "输出评审草稿",
        "detail": "写入 DS-DWD-ENT / review_enterprise · 主键 ent_id"
      }
    ],
    "runs": []
  },
  {
    "id": "JOB-0015",
    "name": "人员档案同步",
    "version": "—",
    "status": "草稿",
    "triggerMode": "定时触发",
    "triggerText": "未配置",
    "lastRun": "—",
    "watermark": "—",
    "owner": "李数据",
    "cron": "0 * * * *",
    "timezone": "Asia/Shanghai",
    "runMode": "增量（按水位）",
    "overlap": "跳过（上一批未结束时）",
    "onError": "好行继续并标记部分成功",
    "identity": "数据同步服务账号（svc-data-sync）",
    "sourceId": "SRC-01",
    "sourceObject": "employee",
    "sourceFields": [
      "emp_id",
      "emp_name",
      "ent_id",
      "post",
      "status",
      "phone",
      "source_revision"
    ],
    "targetDatasetId": "DS-DWD-PER",
    "targetTable": "review_employee",
    "targetKey": "emp_id",
    "nodes": [
      {
        "id": "n-mw4q74p7-m9mry",
        "type": "source",
        "label": "来源 · employee",
        "detail": "省运政平台 / employee · 7 个字段"
      },
      {
        "id": "n-mw4q74p7-zodrw",
        "type": "dedup",
        "label": "按业务键保留最新",
        "detail": "业务键 emp_id · 保留最新"
      },
      {
        "id": "n-mw4q74p7-g6nzg",
        "type": "output",
        "label": "输出评审草稿",
        "detail": "写入 DS-DWD-PER / review_employee · 主键 emp_id"
      }
    ],
    "runs": []
  },
  {
    "id": "JOB-0016",
    "name": "隐患台账归集",
    "version": "v1",
    "status": "草稿",
    "triggerMode": "定时触发",
    "triggerText": "每小时 · 增量",
    "lastRun": "—",
    "watermark": "—",
    "owner": "张数据",
    "cron": "0 3 * * 1",
    "timezone": "Asia/Shanghai",
    "runMode": "增量（按水位）",
    "overlap": "跳过（上一批未结束时）",
    "onError": "好行继续并标记部分成功",
    "identity": "数据同步服务账号（svc-data-sync）",
    "sourceId": "SRC-01",
    "sourceObject": "car",
    "sourceFields": [
      "car_id",
      "plate_no",
      "plate_color",
      "vin",
      "owner_ent_id",
      "gross_mass",
      "status",
      "update_time",
      "source_revision"
    ],
    "targetDatasetId": "DS-DWD-VEH",
    "targetTable": "review_car",
    "targetKey": "car_id",
    "nodes": [
      {
        "id": "n-mw4q74pi-3h0rn",
        "type": "source",
        "label": "来源 · car",
        "detail": "省运政平台 / car · 9 个字段"
      },
      {
        "id": "n-mw4q74pi-aulwv",
        "type": "dedup",
        "label": "按业务键保留最新",
        "detail": "业务键 car_id · 保留最新"
      },
      {
        "id": "n-mw4q74pi-qumkr",
        "type": "output",
        "label": "输出评审草稿",
        "detail": "写入 DS-DWD-VEH / review_car · 主键 car_id"
      }
    ],
    "runs": []
  }
]

export const SEED_DATASETS: DataSetSummary[] = [
  {
    "id": "DS-ODS-YZW",
    "name": "原始·省运政接入",
    "layer": "原始数据集",
    "domain": "省运政平台",
    "status": "已发布",
    "version": "v1",
    "owner": "平台通用",
    "mode": "抽取投影"
  },
  {
    "id": "DS-ODS-ENT",
    "name": "原始·企业业务库",
    "layer": "原始数据集",
    "domain": "企业业务库",
    "status": "已发布",
    "version": "v1",
    "owner": "平台通用",
    "mode": "抽取投影"
  },
  {
    "id": "DS-ODS-ZF",
    "name": "原始·主防接入",
    "layer": "原始数据集",
    "domain": "主防平台",
    "status": "已发布",
    "version": "v1",
    "owner": "平台通用",
    "mode": "抽取投影"
  },
  {
    "id": "DS-DWD-VEH",
    "name": "标准·车辆域",
    "layer": "标准数据集",
    "domain": "车辆",
    "status": "已发布",
    "version": "v7",
    "owner": "平台通用",
    "mode": "抽取投影"
  },
  {
    "id": "DS-DWD-ENT",
    "name": "标准·企业域",
    "layer": "标准数据集",
    "domain": "企业",
    "status": "已发布",
    "version": "v3",
    "owner": "平台通用",
    "mode": "抽取投影"
  },
  {
    "id": "DS-DWD-PER",
    "name": "标准·人员域",
    "layer": "标准数据集",
    "domain": "人员",
    "status": "已发布",
    "version": "v2",
    "owner": "平台通用",
    "mode": "抽取投影"
  },
  {
    "id": "DS-DWD-HAZ",
    "name": "标准·安全域",
    "layer": "标准数据集",
    "domain": "安全",
    "status": "草稿",
    "version": "v2",
    "owner": "租户专属",
    "mode": "抽取投影"
  },
  {
    "id": "DS-ADS-DERIVED",
    "name": "分析·派生视图",
    "layer": "分析结果",
    "domain": "综合分析",
    "status": "草稿",
    "version": "v1",
    "owner": "租户专属",
    "mode": "受控直查"
  }
]

export const SEED_TABLES: DataTableSummary[] = [
  {
    "id": "DS-VEH-01",
    "name": "车辆",
    "datasetId": "DS-DWD-VEH",
    "status": "已发布",
    "table": "std_vehicle",
    "key": "vehicle_id",
    "grain": "一行＝一台车（vehicle_id）"
  },
  {
    "id": "DS-ENT-01",
    "name": "企业",
    "datasetId": "DS-DWD-ENT",
    "status": "已发布",
    "table": "std_enterprise",
    "key": "enterprise_id",
    "grain": "一行＝一个企业（enterprise_id）"
  },
  {
    "id": "DS-PER-01",
    "name": "人员",
    "datasetId": "DS-DWD-PER",
    "status": "已发布",
    "table": "std_person",
    "key": "person_id",
    "grain": "一行＝一个业务人员（person_id）"
  },
  {
    "id": "DS-CERT-01",
    "name": "证件/证照",
    "datasetId": "DS-DWD-VEH",
    "status": "已发布",
    "table": "std_cert",
    "key": "certificate_id",
    "grain": "一行＝一张证（certificate_id + 版本）"
  },
  {
    "id": "DS-HAZ-01",
    "name": "隐患",
    "datasetId": "DS-DWD-HAZ",
    "status": "草稿",
    "table": "std_hazard",
    "key": "hazard_id",
    "grain": "一行＝一条隐患（hazard_id）"
  },
  {
    "id": "DS-VEHARC-01",
    "name": "车辆技术档案",
    "datasetId": "DS-ADS-DERIVED",
    "status": "已发布",
    "table": "std_vehicle_archive",
    "key": "vehicle_id + cert_type",
    "grain": "一行＝车 × 证件类（分析结果）"
  },
  {
    "id": "DS-ENTPROF-01",
    "name": "企业安全画像",
    "datasetId": "DS-ADS-DERIVED",
    "status": "草稿",
    "table": "std_ent_profile",
    "key": "enterprise_id",
    "grain": "一行＝一个企业（分析结果）"
  },
  {
    "id": "DS-RAW-01",
    "name": "省运政·车辆",
    "datasetId": "DS-ODS-YZW",
    "status": "已发布",
    "table": "raw_yzw_car",
    "key": "car_id",
    "grain": "一行＝源表一行（car_id）"
  },
  {
    "id": "DS-RAW-02",
    "name": "企业库·隐患",
    "datasetId": "DS-ODS-ENT",
    "status": "已发布",
    "table": "raw_ent_hazard",
    "key": "hz_id",
    "grain": "一行＝源表一行（hz_id）"
  },
  {
    "id": "DS-RAW-03",
    "name": "主防·在线状态",
    "datasetId": "DS-ODS-ZF",
    "status": "已发布",
    "table": "raw_zf_online",
    "key": "dev_id + hb_time",
    "grain": "一行＝终端一次心跳（dev_id + hb_time）"
  },
  {
    "id": "DS-RAW-04",
    "name": "省运政·从业人员",
    "datasetId": "DS-ODS-YZW",
    "status": "草稿",
    "table": "raw_yzw_emp",
    "key": "emp_id",
    "grain": "一行＝源表一行（emp_id）"
  }
]

export const SEED_APIS: ApiSummary[] = [
  {
    "name": "车辆查询",
    "path": "/openapi/v1/vehicles",
    "method": "GET",
    "status": "已停用",
    "version": "v1"
  },
  {
    "name": "企业查询",
    "path": "/openapi/v1/enterprises",
    "method": "GET",
    "status": "已停用",
    "version": "v1"
  },
  {
    "name": "车辆证件（关联）",
    "path": "/openapi/v1/vehicles/{id}/certs",
    "method": "GET",
    "status": "已停用",
    "version": "v1"
  },
  {
    "name": "指标查询",
    "path": "/openapi/v1/metrics",
    "method": "GET",
    "status": "已停用",
    "version": "v1"
  },
  {
    "name": "人员查询（受限）",
    "path": "/openapi/v1/personnel",
    "method": "GET",
    "status": "已停用",
    "version": "v1"
  }
]

export const SEED_METRICS: MetricSummary[] = [
  {
    "id": "M-VEH-COUNT",
    "name": "车辆数",
    "status": "已发布",
    "version": "v1",
    "unit": "台",
    "value": "1,286"
  },
  {
    "id": "M-ENT-COUNT",
    "name": "企业数",
    "status": "已发布",
    "version": "v1",
    "unit": "家",
    "value": "412"
  },
  {
    "id": "M-CERT-EXPIRE",
    "name": "7 日内到期证件数",
    "status": "已发布",
    "version": "v1",
    "unit": "张",
    "value": "37"
  },
  {
    "id": "M-INSP-RATE",
    "name": "三检完成率",
    "status": "不可用",
    "version": "v1",
    "unit": "%",
    "value": "—"
  }
]

export const SEED_QUALITY_HISTORY: QualityBatch[] = [
  {
    "at": "2026-10-26T03:40:34.308Z",
    "evaluated": 0,
    "average": null
  },
  {
    "at": "2026-10-26T03:41:08.963Z",
    "evaluated": 0,
    "average": null
  }
]
