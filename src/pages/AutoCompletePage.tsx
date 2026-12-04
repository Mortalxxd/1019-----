import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { AutoComplete, Form, FormItem, Space, Tag } from '../components/ds'

const KEYWORDS = [
  '危化品运输',
  '危险货物运输',
  '道路旅客运输',
  '网络预约出租汽车',
  '巡游出租汽车',
  '普通货物运输',
  '大件运输',
  '机动车维修',
  '机动车驾驶员培训',
  '客运站经营',
]

const NOTES = [
  '联想是「帮用户少打字」，不是「限制用户只能选」：输入框里允许留下词典外的自定义值，业务要校验就在提交时校验。',
  '候选回填后不要立刻清空输入框，用户常要在选中的词上继续改两个字。',
  '本地词典一次给全可以，远端联想必须收窄：输入间隔小于 300ms 时不要发请求，返回乱序时按请求序号丢弃旧结果。',
  '没有命中就给一句「无匹配项」或干脆不弹面板，别弹一个空盒子。',
  '候选列表最多给 8–10 条，超出的靠用户继续输入收窄，不要在下拉里做分页。',
  '输入框与候选面板同宽：面板比输入框宽会挡住旁边的字段，比它窄又显得没对齐。',
]

export default function AutoCompletePage() {
  const [business, setBusiness] = useState('')
  const [vehicle, setVehicle] = useState('川A')
  const [custom, setCustom] = useState('')
  const [selected, setSelected] = useState('')

  return (
    <div className="page">
      <PageHeader
        title="自动补全"
        description="边打字边收窄候选，用于有标准说法但记不全的字段。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">边打边联想</h2>
          <p className="section-desc">
            聚焦时列出候选，输入即过滤；↑ ↓ 移动、回车选中、Esc 收起。候选只是建议，输入框始终接受自定义值。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 聚焦即列全部候选</span>
              <AutoComplete
                ariaLabel="经营范围"
                value={business}
                onChange={setBusiness}
                onSelect={setSelected}
                options={KEYWORDS}
                placeholder="如：危化品运输"
                clearable
              />
              <span className="demo-hint">未输入时先把可选的说法摊开，省得用户猜</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 只按输入收窄</span>
              <AutoComplete
                ariaLabel="车牌前缀"
                value={vehicle}
                onChange={setVehicle}
                options={['川A', '川B', '川C', '川G', '渝A', '渝B']}
                placeholder="车牌前缀"
                showAllOnFocus={false}
              />
              <span className="demo-hint">远端联想走这种：没输入就不该发请求</span>
            </div>
          </div>
          <div className="demo-block">
            <span className="demo-label">当前选中的说法</span>
            <Space size="sm">
              <Tag tone="blue">{selected || '还没选'}</Tag>
              <span className="demo-hint">点选才算「选中」，光打字只是输入</span>
            </Space>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">行业词补全</h2>
          <p className="section-desc">
            行业词既要有标准说法（便于统计），又不能把用户卡死：联想给标准词，输入框允许留自定义。下面这个字段的候选来自许可目录。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <Form layout="vertical">
                <FormItem label="经营范围" hint="优先选目录里的标准说法，目录外可直接填">
                  <AutoComplete
                    ariaLabel="经营范围（表单）"
                    value={custom}
                    onChange={setCustom}
                    onSelect={setSelected}
                    options={KEYWORDS}
                    placeholder="输入关键字，如「危化」"
                    clearable
                  />
                </FormItem>
              </Form>
            </div>
            <div className="demo-block">
              <span className="demo-label">为什么要留自定义</span>
              <span className="demo-hint">
                目录每年都会增补，用户遇到新业态时只能填原文；如果输入框只让选不让填，他只能随便挑一个最接近的，脏数据反而更多。
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">三者都收一个值，区别在「可选集合」是否封闭。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">自动补全</Tag>
            <span className="demo-hint">有标准说法但不穷举，允许自定义，如行业词、车站名</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">下拉选择</Tag>
            <span className="demo-hint">集合封闭且不大，只能选，如状态、等级</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">输入框</Tag>
            <span className="demo-hint">没有既定说法，如备注、门牌号</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">联想做不好就是骚扰：弹得太勤、列表太长、选中后还在弹。</p>
        </div>
        <ul className="note-list">
          {NOTES.map((note) => (
            <li key={note} className="note-item">
              <span className="note-dot" aria-hidden="true" />
              {note}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
