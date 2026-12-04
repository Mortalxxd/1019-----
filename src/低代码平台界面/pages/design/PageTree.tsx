import { useState } from 'react'
import Icon from '../../../低代码平台/icons'
import { Input, Tree } from '../../../components/ds'
import type { TreeNodeData } from '../../../components/ds'
import type { StudioPage } from '../../pageDesignData'

/**
 * 左侧页面目录：复用中台「树」的分组头 + 行内操作能力（不再自写一套）。
 * 结构对齐原型 `pages-panel` 的 `.page-tree`：新建、搜索、分组、页面项、底部统计。
 */

interface PageTreeProps {
  pages: StudioPage[]
  selectedId: string
  query: string
  onQuery: (value: string) => void
  onSelect: (id: string) => void
  onCreate: () => void
  onEdit: (page: StudioPage) => void
  onRenameGroup: (from: string, to: string) => void
  onDeleteGroup: (group: string) => void
}

function pageIcon(type: StudioPage['type']): string {
  if (type === 'workflow') return 'flow'
  if (type === 'table') return 'table'
  if (type === 'system') return 'clock'
  return 'file'
}

export default function PageTree({
  pages,
  selectedId,
  query,
  onQuery,
  onSelect,
  onCreate,
  onEdit,
  onRenameGroup,
  onDeleteGroup,
}: PageTreeProps) {
  const [renaming, setRenaming] = useState<{ group: string; value: string } | null>(null)

  const groups = [...new Set(pages.map((page) => page.group))]
  const visible = pages.filter((page) => page.name.includes(query))

  const commitRename = () => {
    if (!renaming) return
    const next = renaming.value.trim()
    if (next && next !== renaming.group) onRenameGroup(renaming.group, next)
    setRenaming(null)
  }

  const data: TreeNodeData[] = groups.map((group) => {
    const items = visible.filter((page) => page.group === group)
    return {
      key: `group:${group}`,
      group: true,
      icon: 'folder',
      label:
        renaming?.group === group ? (
          <Input
            className="st-tree-rename"
            ariaLabel="分组名称"
            autoFocus
            value={renaming.value}
            onClick={(event) => event.stopPropagation()}
            onChange={(nextValue) => setRenaming({ group, value: nextValue })}
            onBlur={commitRename}
            onKeyDown={(event) => {
              if (event.key === 'Enter') commitRename()
              if (event.key === 'Escape') setRenaming(null)
            }}
          />
        ) : (
          group
        ),
      extra: items.length === 0 && query !== '' ? <span className="st-tree-empty">无匹配</span> : undefined,
      actions: [
        { icon: 'edit', label: `重命名分组${group}`, tone: 'primary', onClick: () => setRenaming({ group, value: group }) },
        { icon: 'close', label: `删除分组${group}`, tone: 'danger', onClick: () => onDeleteGroup(group) },
      ],
      children: items.map((page) => ({
        key: page.id,
        icon: pageIcon(page.type),
        label: page.name,
        actions:
          page.type === 'system'
            ? []
            : [{ icon: 'edit', label: `编辑${page.name}`, tone: 'primary' as const, onClick: () => onEdit(page) }],
      })),
    }
  })

  return (
    <aside className="st-page-tree" aria-label="应用页面目录">
      <div className="st-tree-head">
        <strong>应用页面</strong>
        <button type="button" className="st-icon-btn is-primary" aria-label="新建页面" title="新建页面" onClick={onCreate}>
          <Icon name="plus" />
        </button>
      </div>

      <div className="st-tree-search">
        <Input
          prefixIcon="search"
          placeholder="搜索页面"
          ariaLabel="搜索页面"
          value={query}
          onChange={(nextValue) => onQuery(nextValue)}
        />
      </div>

      <Tree
        data={data}
        selected={selectedId}
        onSelect={onSelect}
        footer={
          <>
            <Icon name="layers" size={14} />
            <span>{pages.length} 个页面</span>
            <span className="ds-tree-footer-extra">应用内资源</span>
          </>
        }
      />
    </aside>
  )
}
