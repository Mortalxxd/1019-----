import Icon from './Icon.vue'

export default Icon
export { Icon }
export {
  ICON_CATEGORIES,
  PROJECT_ICONS,
  DEFAULT_ACCENT,
  getIconDef,
  getIconMeta,
  iconCategoryLabel,
  iconToSvg,
  resolveAccent,
  resolveIconName,
} from './registry'
export type { IconCategoryMeta, ProjectIconMeta } from './registry'
export type { TablerIconDef } from './tablerSource'
