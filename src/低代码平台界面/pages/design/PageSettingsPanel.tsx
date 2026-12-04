/**
 * 页面设置：表单编辑器与大屏编辑器共用同一套外壳与分组。
 *
 * 口径取自原型 `pages.js` 的 `editorTab==='settings'`：
 * 左侧竖向分组（基础设置 / 消息通知 / 打印设置 / 提交校验 / 页面操作 / 权限设置），
 * 右侧是「分组标题 + 保存页面设置」的头部加分组内容。
 * 两种页面类型只在「基础设置」里追加各自的页面级配置，外壳与其余分组完全一致，
 * 避免两边各写一套后走形。
 */

import { useState } from 'react'
import type { ReactNode } from 'react'
import { Button, Checkbox, Input, Select, Tabs } from '../../../components/ds'

export type PageSettingsTab =
  | 'basic'
  | 'notifications'
  | 'print'
  | 'validation'
  | 'actions'
  | 'permission'

export const PAGE_SETTINGS_TABS: { id: PageSettingsTab; label: string }[] = [
  { id: 'basic', label: '基础设置' },
  { id: 'notifications', label: '消息通知' },
  { id: 'print', label: '打印设置' },
  { id: 'validation', label: '提交校验' },
  { id: 'actions', label: '页面操作' },
  { id: 'permission', label: '权限设置' },
]

/** 两种页面类型共有的页面级设置字段 */
export interface PageSettingsValues {
  titleMode: 'default' | 'custom'
  title: string
  redirect: 'default' | 'page' | 'url'
  targetPage?: string
  url?: string
  hideNav: boolean
  notifications: boolean
  channel?: 'sms'
  print: boolean
}

export const PAGE_SETTINGS_DEFAULTS: PageSettingsValues = {
  titleMode: 'default',
  title: '',
  redirect: 'default',
  targetPage: '',
  url: '',
  hideNav: false,
  notifications: false,
  print: false,
}

export default function PageSettingsPanel({
  value,
  onChange,
  onSave,
  basicExtra,
  actionsExtra,
}: {
  value: PageSettingsValues
  onChange: (patch: Partial<PageSettingsValues>) => void
  onSave: () => void
  /** 基础设置里页面类型特有的配置（表单：页面用途；大屏：画布与获权范围） */
  basicExtra?: ReactNode
  /** 页面操作分组里的附加内容 */
  actionsExtra?: ReactNode
}) {
  const [tab, setTab] = useState<PageSettingsTab>('basic')
  const current = PAGE_SETTINGS_TABS.find((item) => item.id === tab)

  return (
    <div className="st-settings">
      <aside className="st-settings-nav">
        <Tabs
          vertical
          ariaLabel="页面设置分组"
          value={tab}
          onChange={(key) => setTab(key as PageSettingsTab)}
          items={PAGE_SETTINGS_TABS.map((item) => ({ key: item.id, label: item.label }))}
        />
      </aside>

      <div className="st-settings-body">
        <div className="st-settings-head">
          <h3>{current?.label}</h3>
          <Button type="button" variant="primary" size="small" onClick={onSave}>
            保存页面设置
          </Button>
        </div>

        {tab === 'basic' && (
          <div className="st-settings-form">
            {basicExtra}
            <label className="st-field">
              <span className="st-field-label">页面标题</span>
              <Select
                value={value.titleMode}
                onChange={(next) => onChange({ titleMode: next as PageSettingsValues['titleMode'] })}
                options={[
                  { label: '默认：发起人＋发起的＋页面名称', value: 'default' },
                  { label: '自定义标题', value: 'custom' },
                ]}
              />
            </label>
            {value.titleMode === 'custom' && (
              <label className="st-field">
                <span className="st-field-label">自定义标题</span>
                <Input value={value.title} onChange={(next) => onChange({ title: next })} />
              </label>
            )}
            <label className="st-field">
              <span className="st-field-label">提交后跳转</span>
              <Select
                value={value.redirect}
                onChange={(next) => onChange({ redirect: next as PageSettingsValues['redirect'] })}
                options={[
                  { label: '默认结果页面', value: 'default' },
                  { label: '应用内页面', value: 'page' },
                  { label: '外部链接', value: 'url' },
                ]}
              />
            </label>
            {value.redirect === 'page' && (
              <label className="st-field">
                <span className="st-field-label">目标页面</span>
                <Input
                  placeholder="页面名称或标识"
                  value={value.targetPage ?? ''}
                  onChange={(next) => onChange({ targetPage: next })}
                />
              </label>
            )}
            {value.redirect === 'url' && (
              <label className="st-field">
                <span className="st-field-label">链接地址</span>
                <Input
                  placeholder="https://"
                  value={value.url ?? ''}
                  onChange={(next) => onChange({ url: next })}
                />
              </label>
            )}
            <Checkbox
              label="隐藏应用导航，以单页方式呈现"
              checked={value.hideNav}
              onChange={(next) => onChange({ hideNav: next })}
            />
          </div>
        )}

        {tab === 'notifications' && (
          <div className="st-settings-form">
            <Checkbox
              label="任务到达时通知办理人"
              checked={value.notifications}
              onChange={(next) => onChange({ notifications: next })}
            />
            <label className="st-field">
              <span className="st-field-label">通知通道</span>
              <Select
                value={value.channel ?? ''}
                onChange={(next) => onChange({ channel: next === 'sms' ? 'sms' : undefined })}
                options={[
                  { label: '站内通知', value: '' },
                  { label: '短信（需绑定服务）', value: 'sms' },
                ]}
              />
            </label>
            <p className="st-inspector-note">配置供流程消息节点使用。短信渠道需要有效的短信服务。</p>
          </div>
        )}

        {tab === 'print' && (
          <div className="st-settings-form">
            <p className="st-inspector-note">尚未配置打印模板，请先绑定模板。</p>
            <Checkbox
              label="允许获权用户查看打印入口"
              checked={value.print}
              onChange={(next) => onChange({ print: next })}
            />
          </div>
        )}

        {tab === 'validation' && (
          <div className="st-settings-form">
            <p className="st-inspector-note">
              提交校验按「规则组 → 字段条件 → 提示文案」配置，校验时机分为提交前与字段失焦。该能力依赖表单校验规则，已登记为组件需求，尚未在本页开放。
            </p>
          </div>
        )}

        {tab === 'actions' && (
          <div className="st-settings-form">
            <div className="st-settings-row">
              <h4>提交与组件事件的流程绑定</h4>
              <Button type="button" variant="tertiary" size="small" onClick={onSave}>
                绑定已有流程
              </Button>
            </div>
            <p className="st-inspector-note">这里配置触发事件及输入字段；流程节点在「流程配置」中维护。</p>
            <p className="st-prop-note">尚未绑定。普通提交仅保存记录，按钮中打开流程表单也不会自动发起流程。</p>
            {actionsExtra}
          </div>
        )}

        {tab === 'permission' && (
          <div className="st-settings-form">
            <p className="st-inspector-note">
              页面权限按提交组与查看组分别授权，字段可见性可逐字段调整。该能力随「应用设置」模块还原，本页暂不开放。
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
