import { useEffect, useState } from 'react'
import { Button } from '../../components/ds'
import { useToast } from '../../components/Toast'
import { useLowCode } from '../context'
import Icon from '../icons'
import type { LcApp } from '../types'
import { Dialog, EmptyState, Modal, StatusTag } from '../ui'
import { DESIGN_TABS, type TabId } from './AppDesignPage'
import { AppEntryDrawer } from './AppEntryDrawer'
import AppReleaseTab from './AppReleasePage'
import AppSettingsTab from './AppSettingsPage'
import { ApisTab, ModelsTab } from './ModelApiTabs'
import { PageDesignerDrawer } from './PageDesignerPage'
import { PagesTab } from './PagesTab'
import { PortalTab } from './PortalTab'

export { AppEntryDrawer }

export function AppDesignDrawer({
  app,
  initialTab = 'pages',
  onClose,
  onEnter,
}: {
  app: LcApp
  initialTab?: TabId
  onClose: () => void
  onEnter: () => void
}) {
  const { draft, dirty, beginDraft, saveDraft, discardDraft, canDesign, operator } = useLowCode()
  const { showToast } = useToast()
  const [tab, setTab] = useState<TabId>(initialTab)
  const [pageDesignId, setPageDesignId] = useState<string | null>(null)
  const [pageDesignTab, setPageDesignTab] = useState<'form' | 'flow' | 'settings'>('form')
  const [closeConfirm, setCloseConfirm] = useState(false)
  const viewApp = draft?.id === app.id ? draft : app
  const designedPage = pageDesignId ? viewApp.pages.find((page) => page.id === pageDesignId) : null

  useEffect(() => {
    beginDraft(app)
    setPageDesignId(null)
    return () => discardDraft()
    // 应用或当前账号变化时重建草稿；草稿内容变化不能重置
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.id, operator.id])

  useEffect(() => {
    if (!canDesign(viewApp)) showToast('当前账号不是此应用的应用管理员，不能修改设计或发布版本', 'error')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.id])

  if (!canDesign(viewApp)) {
    const blocked = (
      <Dialog
        open
        width="lg"
        title={`${viewApp.name} · 应用设计`}
        description="当前账号没有此应用的设计权限"
        onClose={onClose}
        footer={<Button type="button" variant="primary" onClick={onClose}>关闭</Button>}
      >
        <EmptyState icon="lock" title="没有设计权限" description="应用管理员可在应用设置中将成员指派为应用管理员；业务使用者请从企业入口进入应用。" />
      </Dialog>
    )
    return blocked
  }

  if (designedPage) {
    return (
      <PageDesignerDrawer
        app={viewApp}
        page={designedPage}
        initialTab={pageDesignTab}
        onClose={() => setPageDesignId(null)}
        onRelease={() => {
          setPageDesignId(null)
          setTab('release')
        }}
      />
    )
  }

  const requestClose = () => {
    if (dirty) {
      setCloseConfirm(true)
      return
    }
    discardDraft()
    onClose()
  }

  const handleSave = () => {
    saveDraft()
  }

  const saveAndClose = () => {
    if (!saveDraft()) return
    setCloseConfirm(false)
    discardDraft()
    onClose()
  }

  return (
    <>
      <Dialog
        open
        width="2xl"
        className="lc-design-dialog"
        title={`${viewApp.name} · 应用设计`}
        titleExtra={<StatusTag status={viewApp.status} />}
        onClose={requestClose}
        footer={
          <>
            <span className="lc-drawer-foot-info">
              <StatusTag status={viewApp.status} />
              <span>{viewApp.pages.length} 个页面</span>
              <span className={dirty ? 'lc-dirty-dot' : 'lc-saved-dot'}>{dirty ? '有未保存修改' : '草稿已保存'}</span>
            </span>
            <Button type="button" variant="tertiary" onClick={requestClose}>关闭</Button>
            <Button type="button" variant="secondary" onClick={handleSave}><Icon name="save" size={14} />保存草稿</Button>
            {viewApp.status === '已发布' && (
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  if (dirty && !saveDraft()) return
                  discardDraft()
                  onEnter()
                }}
              >
                <Icon name="play" size={14} />进入应用
              </Button>
            )}
          </>
        }
      >
        <div className="tabs lc-drawer-tabs lc-drawer-design-tabs">
          {DESIGN_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`tabs-item${tab === item.id ? ' is-active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              <Icon name={item.icon} size={14} />
              {item.label}
            </button>
          ))}
        </div>
        <div className="lc-drawer-module">
          {tab === 'pages' && <PagesTab key={`${viewApp.id}-pages`} app={viewApp} onDesignPage={(pageId, designerTab = 'form') => { setPageDesignTab(designerTab); setPageDesignId(pageId) }} />}
          {tab === 'models' && <ModelsTab key={`${viewApp.id}-models`} app={viewApp} />}
          {tab === 'apis' && <ApisTab key={`${viewApp.id}-apis`} app={viewApp} />}
          {tab === 'portal' && <PortalTab key={`${viewApp.id}-portal`} app={viewApp} />}
          {tab === 'settings' && <AppSettingsTab key={`${viewApp.id}-settings`} app={viewApp} />}
          {tab === 'release' && <AppReleaseTab key={`${viewApp.id}-release`} app={viewApp} />}
        </div>
      </Dialog>

      <Modal
        open={closeConfirm}
        title="当前应用有未保存修改"
        description="保存后关闭，或放弃本次未保存的修改。"
        onClose={() => setCloseConfirm(false)}
        width="sm"
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setCloseConfirm(false)}>继续编辑</Button>
            <Button
              type="button"
              variant="secondary" tone="danger"
              onClick={() => {
                setCloseConfirm(false)
                discardDraft()
                onClose()
              }}
            >
              放弃修改
            </Button>
            <Button type="button" variant="primary" onClick={saveAndClose}>保存并关闭</Button>
          </>
        }
      >
        <p className="lc-confirm-text">
          「{viewApp.name}」有未保存的页面、模型或设置改动。放弃后本次改动不会写入应用草稿，历史版本不受影响。
        </p>
      </Modal>
    </>
  )
}
