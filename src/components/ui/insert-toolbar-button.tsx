'use client';

import type { DropdownMenuProps } from '@radix-ui/react-dropdown-menu';
import {
  CalendarIcon,
  ChevronRightIcon,
  Code2,
  Columns3Icon,
  FileCodeIcon,
  FilmIcon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  ImageIcon,
  Link2Icon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  PenToolIcon,
  PilcrowIcon,
  PlusIcon,
  QuoteIcon,
  RadicalIcon,
  SquareIcon,
  SuperscriptIcon,
  TableIcon,
  TableOfContentsIcon,
} from 'lucide-react';
import { KEYS } from 'platejs';
import { type PlateEditor, useEditorRef } from 'platejs/react';
import * as React from 'react';
import {
  insertBlock,
  insertInlineElement,
} from '@/components/editor/transforms';
import { isHiddenBlockType } from '@/components/editor/editor-features';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { ToolbarButton, ToolbarMenuGroup } from './toolbar';

const GROUP_LABELS: Record<string, string> = {
  'Advanced blocks': '高级块',
  'Basic blocks': '基础块',
  Inline: '行内',
  Lists: '列表',
  Media: '媒体',
};

type Group = {
  group: string;
  items: Item[];
};

type Item = {
  icon: React.ReactNode;
  value: string;
  onSelect: (editor: PlateEditor, value: string) => void;
  focusEditor?: boolean;
  label?: string;
};

const groups: Group[] = [
  {
    group: 'Basic blocks',
    items: [
      {
        icon: <PilcrowIcon />,
        label: '正文',
        value: KEYS.p,
      },
      {
        icon: <Heading1Icon />,
        label: '标题 1',
        value: 'h1',
      },
      {
        icon: <Heading2Icon />,
        label: '标题 2',
        value: 'h2',
      },
      {
        icon: <Heading3Icon />,
        label: '标题 3',
        value: 'h3',
      },
      {
        icon: <TableIcon />,
        label: '表格',
        value: KEYS.table,
      },
      {
        icon: <FileCodeIcon />,
        label: '代码',
        value: KEYS.codeBlock,
      },
      {
        icon: <QuoteIcon />,
        label: '引用',
        value: KEYS.blockquote,
      },
      {
        icon: <MinusIcon />,
        label: '分割线',
        value: KEYS.hr,
      },
    ].map((item) => ({
      ...item,
      onSelect: (editor, value) => {
        insertBlock(editor, value);
      },
    })),
  },
  {
    group: 'Lists',
    items: [
      {
        icon: <ListIcon />,
        label: '无序列表',
        value: KEYS.ul,
      },
      {
        icon: <ListOrderedIcon />,
        label: '有序列表',
        value: KEYS.ol,
      },
      {
        icon: <SquareIcon />,
        label: '待办列表',
        value: KEYS.listTodo,
      },
      {
        icon: <ChevronRightIcon />,
        label: '折叠列表',
        value: KEYS.toggle,
      },
    ].map((item) => ({
      ...item,
      onSelect: (editor, value) => {
        insertBlock(editor, value);
      },
    })),
  },
  {
    group: 'Media',
    items: [
      {
        icon: <ImageIcon />,
        label: '图片',
        value: KEYS.img,
      },
      {
        icon: <FilmIcon />,
        label: '嵌入',
        value: KEYS.mediaEmbed,
      },
    ].map((item) => ({
      ...item,
      onSelect: (editor, value) => {
        insertBlock(editor, value);
      },
    })),
  },
  {
    group: 'Advanced blocks',
    items: [
      {
        icon: <TableOfContentsIcon />,
        label: '目录',
        value: KEYS.toc,
      },
      {
        icon: <Columns3Icon />,
        label: '三栏',
        value: 'action_three_columns',
      },
      {
        focusEditor: false,
        icon: <RadicalIcon />,
        label: '公式',
        value: KEYS.equation,
      },
      {
        icon: <PenToolIcon />,
        label: 'Excalidraw',
        value: KEYS.excalidraw,
      },
      {
        icon: <Code2 />,
        label: '代码绘图',
        value: KEYS.codeDrawing,
      },
    ].map((item) => ({
      ...item,
      onSelect: (editor, value) => {
        insertBlock(editor, value);
      },
    })),
  },
  {
    group: 'Inline',
    items: [
      {
        icon: <Link2Icon />,
        label: '链接',
        value: KEYS.link,
      },
      {
        focusEditor: true,
        icon: <CalendarIcon />,
        label: '日期',
        value: KEYS.date,
      },
      {
        focusEditor: true,
        icon: <SuperscriptIcon />,
        label: '脚注',
        value: 'action_footnote',
      },
      {
        focusEditor: false,
        icon: <RadicalIcon />,
        label: '行内公式',
        value: KEYS.inlineEquation,
      },
    ].map((item) => ({
      ...item,
      onSelect: (editor, value) => {
        insertInlineElement(editor, value);
      },
    })),
  },
];

export function InsertToolbarButton(props: DropdownMenuProps) {
  const editor = useEditorRef();
  const [open, setOpen] = React.useState(false);

  return (
    <DropdownMenu modal={false} onOpenChange={setOpen} open={open} {...props}>
      <DropdownMenuTrigger asChild>
        <ToolbarButton isDropdown pressed={open} tooltip="插入">
          <PlusIcon />
        </ToolbarButton>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        className="flex max-h-[500px] min-w-0 flex-col overflow-y-auto"
      >
        {groups.map(({ group, items: nestedItems }) => {
          const visibleItems = nestedItems.filter(
            (item) => !isHiddenBlockType(item.value)
          );

          if (visibleItems.length === 0) return null;

          return (
            <ToolbarMenuGroup
              key={group}
              label={GROUP_LABELS[group] ?? group}
            >
              {visibleItems.map(({ icon, label, value, onSelect }) => (
                <DropdownMenuItem
                  className="min-w-[180px]"
                  key={value}
                  onSelect={() => {
                    onSelect(editor, value);
                    editor.tf.focus();
                  }}
                >
                  {icon}
                  {label}
                </DropdownMenuItem>
              ))}
            </ToolbarMenuGroup>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
