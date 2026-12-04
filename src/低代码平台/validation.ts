import type { LcApp } from './types'

/** 发布前检查：与原型一致，开发草稿不通过时不能生成测试部署 */
export function validateAppForRelease(app: LcApp): string[] {
  const errors: string[] = []
  if (!app.name.trim()) errors.push('应用名称不能为空')
  if (!app.pages.some((page) => ['表单', '流程', '看板'].includes(page.kind))) {
    errors.push('至少创建一个表单、流程或看板页面')
  }

  for (const page of app.pages) {
    if (page.kind === '系统') continue
    const keys = new Set<string>()
    for (const field of page.fields) {
      if (!field.label.trim()) errors.push(`${page.name}：有字段未填写标题`)
      const key = field.boundField ?? field.key
      if (!key.trim()) errors.push(`${page.name} / ${field.label || '未命名字段'}：字段标识不能为空`)
      if (keys.has(key)) errors.push(`${page.name}：字段标识「${key}」重复`)
      keys.add(key)
    }

    const model = app.models.find((item) => item.id === page.modelId)
    if (['表单', '流程'].includes(page.kind) && !model) {
      errors.push(`${page.name}：缺少应用自有数据模型`)
    }
    if (['表单', '流程'].includes(page.kind) && model) {
      for (const field of model.fields) {
        if (!field.required || field.locked) continue
        if (!page.fields.some((item) => (item.boundField ?? item.key) === field.key)) {
          errors.push(`${page.name}：模型必填字段「${field.label}」没有对应控件`)
        }
      }
    }

    if (page.kind === '流程') {
      if (!page.flow.nodes.length) errors.push(`${page.name}：未绑定流程`)
      let starts = 0
      let ends = 0
      for (const node of page.flow.nodes) {
        if (node.kind === 'start') starts += 1
        if (node.kind === 'end') ends += 1
        if (!node.name.trim()) errors.push(`${page.name}：有流程节点未填写名称`)
        if (['approval', 'execute'].includes(node.kind) && !node.role) {
          errors.push(`${page.name} / ${node.name}：办理角色未配置`)
        }
        if (node.kind === 'service' && !node.apiId) {
          errors.push(`${page.name} / ${node.name}：服务节点未绑定 API`)
        }
        if (node.kind === 'parallel' && (node.branches?.length ?? 0) < 2) {
          errors.push(`${page.name} / ${node.name}：并行节点至少需要两条分支`)
        }
      }
      if (starts !== 1) errors.push(`${page.name}：每个流程只保留一个发起节点`)
      if (ends !== 1) errors.push(`${page.name}：每个流程只保留一个结束节点`)
    }

    if (['表单', '流程'].includes(page.kind) && page.settings.dataEntry !== 'readonly' && page.settings.dataEntry !== 'service') {
      const submitGroup = (page.settings.accessGroups ?? []).some((group) => group.mode === 'submit' && group.actions.includes('submit') && (group.roles.length || group.members.length || group.departments.length))
      if (!submitGroup) errors.push(`${page.name}：尚未配置提交权限组`)
    }
  }

  const home = app.portal.homePageId
  if (!home || !app.pages.some((page) => page.id === home)) errors.push('门户尚未设置有效首页')
  if (!app.portal.roles.length) errors.push('门户尚未设置可访问角色')
  for (const menu of app.portal.menuItems) {
    if (!menu.label.trim()) errors.push('门户菜单名称不能为空')
    if (menu.kind === 'page' && !app.pages.some((page) => page.id === menu.pageId)) {
      errors.push(`门户菜单「${menu.label}」引用的页面不存在`)
    }
  }

  for (const api of app.apis) {
    if (!api.enabled) continue
    if (!api.key.trim() || !api.path.trim()) errors.push(`${api.name || 'API'}：标识和路径不能为空`)
    try {
      const input = JSON.parse(api.input)
      const output = JSON.parse(api.output)
      if (!input || Array.isArray(input) || typeof input !== 'object') throw new Error()
      if (!output || Array.isArray(output) || typeof output !== 'object') throw new Error()
    } catch {
      errors.push(`${api.name || 'API'}：输入输出示例应为 JSON 对象`)
    }
  }

  return [...new Set(errors)]
}
