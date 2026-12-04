/**
 * 演示数据扩充：种子数据条数普遍少于 10 条，翻页器（>10 条才出现）在演示里看不到。
 * 这里按「克隆 + 序号后缀」把主列表扩到 12 条，仅用于展示分页与省略效果，
 * 不改变任何字段语义；接入真实后端数据后可直接移除本文件。
 */
export function padDemoRows<T extends object, K extends keyof T>(
  rows: T[],
  target: number,
  keyField: K,
  labelField: keyof T,
): T[] {
  if (rows.length === 0 || rows.length >= target) return rows

  const out: T[] = [...rows]
  let index = 1

  while (out.length < target) {
    const base = rows[out.length % rows.length]
    const copy = JSON.parse(JSON.stringify(base)) as Record<string, unknown>
    copy[keyField as string] = `${String(base[keyField])}-demo${index}`
    const label = base[labelField]
    if (typeof label === 'string') {
      copy[labelField as string] = `${label}（示例 ${index}）`
    }
    out.push(copy as unknown as T)
    index += 1
  }

  return out
}

export const DEMO_ROW_TARGET = 12
