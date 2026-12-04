import { useState } from 'react'
import Icon from '../icons'
import { copyText } from '../utils/clipboard'
import { useToast } from './Toast'

interface CopyButtonProps {
  value: string
  /** 按钮文案，默认「复制」 */
  label?: string
  /** 仅显示图标 */
  compact?: boolean
}

export default function CopyButton({ value, label = '复制', compact = false }: CopyButtonProps) {
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const succeeded = await copyText(value)
    if (succeeded) {
      setCopied(true)
      showToast(`已复制 ${value}`, 'success')
      window.setTimeout(() => setCopied(false), 1600)
    } else {
      showToast('复制失败，请手动选择色值复制', 'error')
    }
  }

  return (
    <button
      type="button"
      className={`copy-btn${compact ? ' copy-btn-compact' : ''}${copied ? ' is-copied' : ''}`}
      onClick={handleCopy}
      aria-label={`复制 ${value}`}
      title={`复制 ${value}`}
    >
      <span className="copy-btn-icon" aria-hidden="true">
        <Icon name={copied ? 'check' : 'copy'} size={14} />
      </span>
      {!compact && <span>{copied ? '已复制' : label}</span>}
    </button>
  )
}
