import { KEYS } from 'platejs';

/**
 * 中台当前不展示、但底层实现完整保留的块类型。
 * 只影响界面呈现（工具栏、气泡栏、各菜单入口），不删除任何插件与渲染逻辑。
 */
export const HIDDEN_BLOCK_TYPES = new Set<string>([
  KEYS.toggle,
  KEYS.codeBlock,
  KEYS.codeDrawing,
  KEYS.excalidraw,
]);

/** 中台当前不展示、但底层实现完整保留的行内标记 */
export const HIDDEN_MARKS = new Set<string>([KEYS.code, KEYS.highlight]);

/** 右侧工具组：批注与模式切换在中台不展示，组件保留 */
export const SHOW_COMMENT_TOOLBAR = false;
export const SHOW_MODE_SWITCH = false;

/** 「更多」菜单在中台不展示（键盘输入、上标、下标已分别移除或前移） */
export const SHOW_MORE_MENU = false;

/** 中台当前不展示、但底层实现完整保留的媒体类型（工具栏入口隐藏） */
export const HIDDEN_MEDIA_TYPES = new Set<string>([
  KEYS.video,
  KEYS.audio,
  KEYS.file,
]);

/** 选中文字后的气泡工具条：中台不展示，插件保留在 EditorKit 里 */
export const SHOW_FLOATING_TOOLBAR = false;

/** 文件命令（导入 / 导出）在中台不展示，实现保留在 export/import 两个组件里 */
export const SHOW_FILE_COMMANDS = false;

export const isHiddenBlockType = (value?: string | null) =>
  !!value && HIDDEN_BLOCK_TYPES.has(value);

export const isHiddenMediaType = (value?: string | null) =>
  !!value && HIDDEN_MEDIA_TYPES.has(value);

export const isHiddenMark = (value?: string | null) =>
  !!value && HIDDEN_MARKS.has(value);
