/** 数据录入 · 表单校验规则；与 FormItem 的 rules 同一套口径（对应 React 版 entry.tsx 的 validateField / validateForm） */
export interface FormRule {
  required?: boolean
  /** 最小长度（字符串） */
  min?: number
  /** 最大长度（字符串） */
  max?: number
  pattern?: RegExp
  /** 自定义校验，返回错误文案即不通过 */
  validator?: (value: string) => string | undefined
  message?: string
}

/** 单字段校验：返回第一条不通过的错误文案，全部通过返回 undefined */
export function validateField(value: string, rules: FormRule[]): string | undefined {
  const text = value ?? ''
  for (const rule of rules) {
    if (rule.required && !text.trim()) return rule.message ?? '此项为必填'
    if (!text) continue
    if (rule.min !== undefined && text.length < rule.min) return rule.message ?? `至少 ${rule.min} 个字符`
    if (rule.max !== undefined && text.length > rule.max) return rule.message ?? `最多 ${rule.max} 个字符`
    if (rule.pattern && !rule.pattern.test(text)) return rule.message ?? '格式不正确'
    if (rule.validator) {
      const custom = rule.validator(text)
      if (custom) return custom
    }
  }
  return undefined
}

/** 整表校验：返回 name → 错误文案 的映射，空对象表示全部通过 */
export function validateForm(
  values: Record<string, string>,
  schema: Record<string, FormRule[]>,
): Record<string, string> {
  const errors: Record<string, string> = {}
  Object.entries(schema).forEach(([name, rules]) => {
    const error = validateField(values[name] ?? '', rules)
    if (error) errors[name] = error
  })
  return errors
}
