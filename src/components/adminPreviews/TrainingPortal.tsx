import BrandLogo from '../BrandLogo'
import PreviewIcon from './previewIcons'

const NAV_GROUPS = [
  { key: 'overview', label: '学情总览', icon: 'grid' },
  {
    key: 'train',
    label: '培训管理',
    icon: 'book',
    expanded: true,
    children: [
      { label: '数据总览', active: true },
      { label: '安全教育培训' },
      { label: '岗前培训' },
      { label: '违章培训' },
      { label: '继续教育' },
      { label: '两类人员培训' },
    ],
  },
  { key: 'hours', label: '课时管理', icon: 'clock' },
  { key: 'exam', label: '考试中心', icon: 'exam' },
  { key: 'course', label: '课件管理', icon: 'folder' },
  { key: 'student', label: '学员档案', icon: 'users' },
  { key: 'report', label: '报表统计', icon: 'pie' },
  { key: 'setting', label: '培训设置', icon: 'integrations' },
]

const APPS = [
  { label: '安全教育培训', icon: 'book', tone: 'blue' },
  { label: '岗前培训', icon: 'graduation', tone: 'orange' },
  { label: '违章培训', icon: 'alert', tone: 'red' },
  { label: '继续教育', icon: 'refresh', tone: 'cyan' },
  { label: '两类人员培训', icon: 'users', tone: 'purple' },
  { label: '课时管理', icon: 'clock', tone: 'green' },
  { label: '考试中心', icon: 'exam', tone: 'sky' },
  { label: '课件管理', icon: 'folder', tone: 'amber' },
]

const RINGS = [
  { label: '待办培训', done: 5, total: 20, tone: 'primary' },
  { label: '待阅课程', done: 2, total: 15, tone: 'warning' },
  { label: '待审学时', done: 6, total: 10, tone: 'success' },
  { label: '待处理违章', done: 3, total: 5, tone: 'danger' },
]

const TODO_ITEMS = [
  {
    urgent: true,
    title: '请为浙A·8F2K6 驾驶员陈子豪安排违章培训补课 4 学时',
    tag: '待补课',
    tagTone: 'primary',
    from: '安全培训中心',
    time: '2026-10-30 09:12',
  },
  {
    urgent: true,
    title: '「2026 年度两类人员继续教育」第 3 期共 12 人待审核学时',
    tag: '待审核',
    tagTone: 'purple',
    from: '继续教育中心',
    time: '2026-10-29 16:40',
  },
  {
    urgent: false,
    title: '岗前培训结业考试共 8 人待评定成绩',
    tag: '待评定',
    tagTone: 'primary',
    from: '考试中心',
    time: '2026-10-29 10:05',
  },
]

const COURSE_TYPES = [
  { label: '安全教育培训', value: 42, tone: 'primary' },
  { label: '岗前培训', value: 26, tone: 'success' },
  { label: '违章培训', value: 18, tone: 'warning' },
  { label: '继续教育', value: 14, tone: 'purple' },
]

const NOTICES = [
  { text: '关于做好 2026 年度道路运输驾驶员继续教育工作的通知', date: '2026-10-28' },
  { text: '关于开展「两客一危」驾驶员安全教育培训的通知', date: '2026-10-24' },
  { text: '交通运输部：加强道路运输企业从业人员安全培训监管', date: '2026-10-18' },
  { text: '2026 年第三期安全生产管理人员培训班开班通知', date: '2026-10-12' },
  { text: '违章驾驶员集中补训安排（11 月批次）', date: '2026-10-08' },
  { text: '重点驾驶员安全警示教育培训报名工作的通知', date: '2026-10-05' },
  { text: '2026 年 11 月培训计划与培训教室安排', date: '2026-09-30' },
]

const WEEK_DAYS = [
  { day: '日', date: 4 },
  { day: '一', date: 5 },
  { day: '二', date: 6, dot: true },
  { day: '三', date: 7 },
  { day: '四', date: 8, active: true },
  { day: '五', date: 9, dot: true },
  { day: '六', date: 10 },
]

const SCHEDULE = [
  { time: '09:30 - 11:30', title: '道路运输安全管理人员继续教育（第三期）', room: '培训教室 A-201' },
  { time: '14:00 - 16:00', title: '违章驾驶员集中补训（11 月批次）', room: '线上直播 · 腾讯会议' },
]

/** 环形进度：r=24 时周长 150.8，用 dashoffset 表达完成比例 */
const RING_CIRCUMFERENCE = 2 * Math.PI * 24

function Ring({ done, total, tone }: { done: number; total: number; tone: string }) {
  const ratio = done / total
  return (
    <svg viewBox="0 0 56 56" className={`tp-ring is-${tone}`} aria-hidden="true">
      <circle className="tp-ring-track" cx="28" cy="28" r="24" />
      <circle
        className="tp-ring-bar"
        cx="28"
        cy="28"
        r="24"
        strokeDasharray={`${(RING_CIRCUMFERENCE * ratio).toFixed(1)} ${RING_CIRCUMFERENCE.toFixed(1)}`}
      />
    </svg>
  )
}

export default function TrainingPortal() {
  return (
    <div className="tp-canvas">
      <aside className="tp-side">
        <div className="tp-brand">
          <span className="tp-brand-logo">
            <BrandLogo size={26} variant="invert" />
          </span>
          <span className="tp-brand-text">
            <b>安全培训云平台</b>
            <i>交通安全云课堂</i>
          </span>
        </div>

        <nav className="tp-nav">
          {NAV_GROUPS.map((group) => (
            <div className="tp-nav-group" key={group.key}>
              <div className={`tp-nav-item${group.children ? ' is-parent' : ''}`}>
                <PreviewIcon name={group.icon} size={15} />
                <span className="tp-nav-label">{group.label}</span>
                {group.children && (
                  <span className={`tp-nav-chevron${group.expanded ? ' is-open' : ''}`}>
                    <PreviewIcon name="chevronDown" size={12} />
                  </span>
                )}
              </div>
              {group.expanded && group.children && (
                <div className="tp-nav-sub">
                  {group.children.map((child) => (
                    <div className={`tp-nav-subitem${child.active ? ' is-active' : ''}`} key={child.label}>
                      {child.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>

      <div className="tp-main">
        <header className="tp-topbar">
          <span className="tp-iconbtn">
            <PreviewIcon name="menu" size={16} />
          </span>
          <nav className="tp-topnav">
            <span className="tp-topnav-item is-active">培训中心</span>
            <span className="tp-topnav-item">学员管理</span>
            <span className="tp-topnav-item">内容管理</span>
          </nav>
          <span className="tp-tip">请按规定完成培训学时，规范留存培训档案</span>
          <div className="tp-topbar-right">
            <span className="tp-toplink">系统后台管理</span>
            <span className="tp-search">
              <span className="tp-search-text">搜索课程、学员或培训班</span>
              <PreviewIcon name="search" size={14} />
            </span>
            <span className="tp-iconbtn tp-bell">
              <PreviewIcon name="bell" size={16} />
              <i className="tp-bell-dot" />
            </span>
            <span className="tp-avatar">张</span>
          </div>
        </header>

        <div className="tp-tabs">
          <span className="tp-tab">
            <PreviewIcon name="home" size={14} />
            首页
            <PreviewIcon name="close" size={11} />
          </span>
          <span className="tp-tab is-active">
            <PreviewIcon name="pie" size={14} />
            培训数据总览
            <PreviewIcon name="close" size={11} />
          </span>
          <span className="tp-tab">
            <PreviewIcon name="exam" size={14} />
            培训班申请
            <PreviewIcon name="close" size={11} />
          </span>
          <span className="tp-tab">
            <PreviewIcon name="clock" size={14} />
            学时审核
            <PreviewIcon name="close" size={11} />
          </span>
          <span className="tp-tab">
            <PreviewIcon name="bell" size={14} />
            消息中心
            <PreviewIcon name="close" size={11} />
          </span>
        </div>

        <div className="tp-content">
          <div className="tp-col-main">
            <div className="tp-banner">
              <div className="tp-banner-deco" aria-hidden="true">
                <span className="tp-banner-ring" />
                <span className="tp-banner-bars">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
              <div className="tp-banner-text">
                <p className="tp-banner-title">系统管理员，您好！祝您开心每一天</p>
                <p className="tp-banner-sub">登录于：2026-10-30 09:20 · 今日 3 个培训班待开班</p>
              </div>
            </div>

            <section className="tp-card tp-apps">
              <div className="tp-card-head">
                <h4 className="tp-card-title">应用中心</h4>
                <span className="tp-link">更多</span>
              </div>
              <div className="tp-app-grid">
                {APPS.map((app) => (
                  <div className="tp-app" key={app.label}>
                    <span className={`tp-app-icon is-${app.tone}`}>
                      <PreviewIcon name={app.icon} size={22} />
                    </span>
                    <span className="tp-app-label">{app.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="tp-card tp-stats">
              <div className="tp-card-head">
                <h4 className="tp-card-title">待办事项统计</h4>
                <span className="tp-link">今日更新</span>
              </div>
              <div className="tp-stats-body">
                <div className="tp-rings">
                  {RINGS.map((ring) => (
                    <div className="tp-ring-item" key={ring.label}>
                      <div className={`tp-ring-wrap is-${ring.tone}`}>
                        <Ring done={ring.done} total={ring.total} tone={ring.tone} />
                        <span className="tp-ring-value">
                          {ring.done}
                          <i>/{ring.total}</i>
                        </span>
                      </div>
                      <span className="tp-ring-label">{ring.label}</span>
                    </div>
                  ))}
                </div>
                <div className="tp-done-card">
                  <span className="tp-done-icon">
                    <PreviewIcon name="checkCircle" size={20} />
                  </span>
                  <span className="tp-done-text">
                    <span className="tp-done-title">
                      已完成
                      <b>
                        16 <i>/ 50</i>
                      </b>
                    </span>
                  </span>
                  <span className="tp-done-bar">
                    <i style={{ width: '32%' }} />
                  </span>
                  <span className="tp-done-rate">
                    <span>完成率</span>
                    <b>32%</b>
                  </span>
                </div>
              </div>
            </section>

            <div className="tp-row-bottom">
              <section className="tp-card tp-todo">
                <div className="tp-card-head">
                  <div className="tp-todo-tabs">
                    <span className="tp-todo-tab is-active">待办事项</span>
                    <span className="tp-todo-tab">已办事项</span>
                  </div>
                </div>
                <ul className="tp-todo-list">
                  {TODO_ITEMS.map((item) => (
                    <li className="tp-todo-item" key={item.title}>
                      <span className={`tp-urgent${item.urgent ? ' is-urgent' : ' is-normal'}`}>
                        {item.urgent ? '紧急' : '普通'}
                      </span>
                      <span className="tp-todo-body">
                        <span className="tp-todo-title">
                          <span className="tp-todo-text">{item.title}</span>
                          <em className={`tp-tag is-${item.tagTone}`}>{item.tag}</em>
                        </span>
                        <span className="tp-todo-meta">
                          {item.from} · {item.time}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="tp-card tp-type">
                <div className="tp-card-head">
                  <h4 className="tp-card-title">培训类型占比</h4>
                </div>
                <div className="tp-donut-wrap">
                  <svg viewBox="0 0 132 132" className="tp-donut" aria-hidden="true">
                    <circle className="tp-donut-track" cx="66" cy="66" r="50" />
                    <circle className="tp-donut-seg is-primary" cx="66" cy="66" r="50" strokeDasharray="129 314" strokeDashoffset="0" />
                    <circle className="tp-donut-seg is-success" cx="66" cy="66" r="50" strokeDasharray="79 314" strokeDashoffset="-132" />
                    <circle className="tp-donut-seg is-warning" cx="66" cy="66" r="50" strokeDasharray="54 314" strokeDashoffset="-215" />
                    <circle className="tp-donut-seg is-purple" cx="66" cy="66" r="50" strokeDasharray="41 314" strokeDashoffset="-273" />
                  </svg>
                  <div className="tp-donut-center">
                    <span className="tp-donut-label">培训总学时</span>
                    <span className="tp-donut-value">345</span>
                  </div>
                </div>
                <div className="tp-legend">
                  {COURSE_TYPES.map((type) => (
                    <span className="tp-legend-item" key={type.label}>
                      <i className={`tp-dot is-${type.tone}`} />
                      {type.label}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <div className="tp-col-side">
            <section className="tp-card tp-notice">
              <div className="tp-card-head">
                <h4 className="tp-card-title">通知公告</h4>
                <span className="tp-link">更多</span>
              </div>
              <ul className="tp-notice-list">
                {NOTICES.map((notice) => (
                  <li key={notice.date}>
                    <i className="tp-notice-dot" />
                    <span className="tp-notice-text">{notice.text}</span>
                    <span className="tp-notice-date">{notice.date}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="tp-card tp-schedule">
              <div className="tp-card-head">
                <h4 className="tp-card-title">培训日程</h4>
                <span className="tp-link">更多</span>
              </div>
              <div className="tp-cal">
                <div className="tp-cal-head">
                  <span className="tp-cal-month">2026 年 10 月</span>
                  <span className="tp-cal-actions">
                    <span className="tp-chip">今日</span>
                    <span className="tp-chip">
                      周
                      <PreviewIcon name="chevronDown" size={12} />
                    </span>
                  </span>
                </div>
                <div className="tp-cal-days">
                  {WEEK_DAYS.map((item) => (
                    <div className={`tp-cal-day${item.active ? ' is-active' : ''}`} key={item.date}>
                      <span className="tp-cal-week">{item.day}</span>
                      <span className="tp-cal-date">{item.date}</span>
                      {item.dot && <i className="tp-cal-dot" />}
                    </div>
                  ))}
                </div>
              </div>
              <p className="tp-schedule-title">今日课程</p>
              <ul className="tp-schedule-list">
                {SCHEDULE.map((item) => (
                  <li className="tp-schedule-item" key={item.title}>
                    <span className="tp-schedule-time">
                      <i className="tp-schedule-dot" />
                      {item.time}
                    </span>
                    <span className="tp-schedule-body">
                      <b>{item.title}</b>
                      <em>{item.room}</em>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
