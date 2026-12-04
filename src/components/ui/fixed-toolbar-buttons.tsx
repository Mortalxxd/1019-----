'use client';

import {
  ArrowUpToLineIcon,
  BaselineIcon,
  BoldIcon,
  Code2Icon,
  HighlighterIcon,
  ItalicIcon,
  PaintBucketIcon,
  StrikethroughIcon,
  SubscriptIcon,
  SuperscriptIcon,
  UnderlineIcon,
} from 'lucide-react';
import { KEYS } from 'platejs';
import { useEditorReadOnly } from 'platejs/react';

import { AlignToolbarButton } from './align-toolbar-button';
import { CommentToolbarButton } from './comment-toolbar-button';
import { EmojiToolbarButton } from './emoji-toolbar-button';
import { ExportToolbarButton } from './export-toolbar-button';
import { FontColorToolbarButton } from './font-color-toolbar-button';
import { FontSizeToolbarButton } from './font-size-toolbar-button';
import { RedoToolbarButton, UndoToolbarButton } from './history-toolbar-button';
import { ImportToolbarButton } from './import-toolbar-button';
import {
  IndentToolbarButton,
  OutdentToolbarButton,
} from './indent-toolbar-button';
import { InsertToolbarButton } from './insert-toolbar-button';
import { LineHeightToolbarButton } from './line-height-toolbar-button';
import { LinkToolbarButton } from './link-toolbar-button';
import {
  BulletedListToolbarButton,
  NumberedListToolbarButton,
  TodoListToolbarButton,
} from './list-toolbar-button';
import { MarkToolbarButton } from './mark-toolbar-button';
import { MediaToolbarButton } from './media-toolbar-button';
import { ModeToolbarButton } from './mode-toolbar-button';
import { MoreToolbarButton } from './more-toolbar-button';
import { TableToolbarButton } from './table-toolbar-button';
import { ToggleToolbarButton } from './toggle-toolbar-button';
import { ToolbarGroup } from './toolbar';
import { TurnIntoToolbarButton } from './turn-into-toolbar-button';

import {
  isHiddenBlockType,
  isHiddenMark,
  isHiddenMediaType,
  SHOW_COMMENT_TOOLBAR,
  SHOW_FILE_COMMANDS,
  SHOW_MODE_SWITCH,
  SHOW_MORE_MENU,
} from '@/components/editor/editor-features';

export function FixedToolbarButtons() {
  const readOnly = useEditorReadOnly();

  return (
    <div className="flex w-full flex-wrap gap-y-1">
      {!readOnly && (
        <>
          <ToolbarGroup>
            <UndoToolbarButton />
            <RedoToolbarButton />
          </ToolbarGroup>

          {SHOW_FILE_COMMANDS && (
            <ToolbarGroup>
              <ExportToolbarButton>
                <ArrowUpToLineIcon />
              </ExportToolbarButton>

              <ImportToolbarButton />
            </ToolbarGroup>
          )}

          <ToolbarGroup>
            <InsertToolbarButton />
            <TurnIntoToolbarButton />
            <FontSizeToolbarButton />
          </ToolbarGroup>

          <ToolbarGroup>
            <MarkToolbarButton nodeType={KEYS.bold} tooltip="加粗">
              <BoldIcon />
            </MarkToolbarButton>

            <MarkToolbarButton nodeType={KEYS.italic} tooltip="斜体">
              <ItalicIcon />
            </MarkToolbarButton>

            <MarkToolbarButton nodeType={KEYS.underline} tooltip="下划线">
              <UnderlineIcon />
            </MarkToolbarButton>

            <MarkToolbarButton nodeType={KEYS.strikethrough} tooltip="删除线">
              <StrikethroughIcon />
            </MarkToolbarButton>

            {!isHiddenMark(KEYS.code) && (
              <MarkToolbarButton nodeType={KEYS.code} tooltip="代码">
                <Code2Icon />
              </MarkToolbarButton>
            )}

            <FontColorToolbarButton nodeType={KEYS.color} tooltip="字体颜色">
              <BaselineIcon />
            </FontColorToolbarButton>

            <FontColorToolbarButton
              nodeType={KEYS.backgroundColor}
              tooltip="背景颜色"
            >
              <PaintBucketIcon />
            </FontColorToolbarButton>

            <MarkToolbarButton nodeType={KEYS.sup} tooltip="上标">
              <SuperscriptIcon />
            </MarkToolbarButton>

            <MarkToolbarButton nodeType={KEYS.sub} tooltip="下标">
              <SubscriptIcon />
            </MarkToolbarButton>
          </ToolbarGroup>

          <ToolbarGroup>
            <LineHeightToolbarButton />
            <OutdentToolbarButton />
            <IndentToolbarButton />

            <AlignToolbarButton />

            <NumberedListToolbarButton />
            <BulletedListToolbarButton />
            <TodoListToolbarButton />
            {!isHiddenBlockType(KEYS.toggle) && <ToggleToolbarButton />}
          </ToolbarGroup>

          <ToolbarGroup>
            <LinkToolbarButton />
            <TableToolbarButton />
            <EmojiToolbarButton />
          </ToolbarGroup>

          <ToolbarGroup>
            <MediaToolbarButton nodeType={KEYS.img} />
            {!isHiddenMediaType(KEYS.video) && (
              <MediaToolbarButton nodeType={KEYS.video} />
            )}
            {!isHiddenMediaType(KEYS.audio) && (
              <MediaToolbarButton nodeType={KEYS.audio} />
            )}
            {!isHiddenMediaType(KEYS.file) && (
              <MediaToolbarButton nodeType={KEYS.file} />
            )}
          </ToolbarGroup>

          {SHOW_MORE_MENU && (
            <ToolbarGroup>
              <MoreToolbarButton />
            </ToolbarGroup>
          )}
        </>
      )}

      <div className="grow" />

      {(!isHiddenMark(KEYS.highlight) || SHOW_COMMENT_TOOLBAR) && (
        <ToolbarGroup>
          {!isHiddenMark(KEYS.highlight) && (
            <MarkToolbarButton nodeType={KEYS.highlight} tooltip="高亮">
              <HighlighterIcon />
            </MarkToolbarButton>
          )}
          {SHOW_COMMENT_TOOLBAR && <CommentToolbarButton />}
        </ToolbarGroup>
      )}

      {SHOW_MODE_SWITCH && (
        <ToolbarGroup>
          <ModeToolbarButton />
        </ToolbarGroup>
      )}
    </div>
  );
}
