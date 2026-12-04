'use client';

import { normalizeStaticValue } from 'platejs';
import { Plate, usePlateEditor } from 'platejs/react';

import { EditorKit } from '@/components/editor/editor-kit';
import { Editor, EditorContainer } from '@/components/ui/editor';
import { TooltipProvider } from '@/components/ui/tooltip';

export function PlateEditor() {
  const editor = usePlateEditor({
    plugins: EditorKit,
    value,
  });

  return (
    <TooltipProvider>
      <Plate editor={editor}>
        <EditorContainer className="rounded-lg border border-[var(--color-border-2)] shadow-none">
          <Editor variant="demo" />
        </EditorContainer>
      </Plate>
    </TooltipProvider>
  );
}

const value = normalizeStaticValue([
  {
    children: [{ text: '2026 年冬季道路运输安全培训通知' }],
    type: 'h1',
  },
  {
    children: [
      { text: '各分公司、车队及外包承运单位：为落实' },
      { bold: true, text: '《道路运输企业安全生产管理规范》' },
      { text: '要求，现将 2026 年冬季道路运输安全培训安排通知如下，请于 12 月 20 日前' },
      {
        children: [{ text: '在线确认参训名单' }],
        type: 'a',
        url: 'https://example.com',
      },
      { text: '。' },
    ],
    type: 'p',
  },
  {
    children: [{ text: '一、培训对象' }],
    type: 'h2',
  },
  {
    children: [{ text: '在册驾驶员、押运员与装卸管理人员' }],
    indent: 1,
    listStyleType: 'disc',
    type: 'p',
  },
  {
    children: [{ text: '新入职且尚未完成岗前培训的人员' }],
    indent: 1,
    listStyleType: 'disc',
    type: 'p',
  },
  {
    children: [{ text: '二、课时安排' }],
    type: 'h2',
  },
  {
    children: [
      {
        children: [
          {
            children: [
              { children: [{ text: '培训类型' }], type: 'p' },
            ],
            type: 'td',
          },
          {
            children: [
              { children: [{ text: '课时' }], type: 'p' },
            ],
            type: 'td',
          },
          {
            children: [
              { children: [{ text: '完成时限' }], type: 'p' },
            ],
            type: 'td',
          },
        ],
        type: 'tr',
      },
      {
        children: [
          {
            children: [
              { children: [{ text: '安全教育' }], type: 'p' },
            ],
            type: 'td',
          },
          {
            children: [
              { children: [{ text: '8 学时' }], type: 'p' },
            ],
            type: 'td',
          },
          {
            children: [
              { children: [{ text: '开班后 15 日内' }], type: 'p' },
            ],
            type: 'td',
          },
        ],
        type: 'tr',
      },
      {
        children: [
          {
            children: [
              { children: [{ text: '违章行为再教育' }], type: 'p' },
            ],
            type: 'td',
          },
          {
            children: [
              { children: [{ text: '4 学时' }], type: 'p' },
            ],
            type: 'td',
          },
          {
            children: [
              { children: [{ text: '违章认定后 15 日内' }], type: 'p' },
            ],
            type: 'td',
          },
        ],
        type: 'tr',
      },
      {
        children: [
          {
            children: [
              { children: [{ text: '继续教育' }], type: 'p' },
            ],
            type: 'td',
          },
          {
            children: [
              { children: [{ text: '12 学时' }], type: 'p' },
            ],
            type: 'td',
          },
          {
            children: [
              { children: [{ text: '当年度内完成' }], type: 'p' },
            ],
            type: 'td',
          },
        ],
        type: 'tr',
      },
    ],
    type: 'table',
  },
  {
    children: [{ text: '三、执行要求' }],
    type: 'h2',
  },
  {
    children: [{ text: '各车队提前 7 日上报参训名单，逾期不再受理' }],
    indent: 1,
    listStart: 1,
    listStyleType: 'decimal',
    type: 'p',
  },
  {
    children: [{ text: '培训期间全程签到，缺勤超过 2 学时视为未完成' }],
    indent: 1,
    listStart: 2,
    listStyleType: 'decimal',
    type: 'p',
  },
  {
    children: [{ text: '考核结果纳入当季度安全绩效考核' }],
    indent: 1,
    listStart: 3,
    listStyleType: 'decimal',
    type: 'p',
  },
  {
    checked: true,
    children: [{ text: '完成参训人员资格审核' }],
    indent: 1,
    listStyleType: 'todo',
    type: 'p',
  },
  {
    checked: false,
    children: [{ text: '提交培训场地与讲师安排' }],
    indent: 1,
    listStyleType: 'todo',
    type: 'p',
  },
  {
    children: [
      {
        text: '培训结束后 3 个工作日内，各单位须将签到表、考核成绩与影像资料归档备查。',
      },
    ],
    type: 'blockquote',
  },
  {
    children: [{ text: '四、答疑与支持' }],
    type: 'h3',
  },
  {
    children: [
      { text: '培训名单核对口径：' },
      { code: true, text: '在册人数 = 在职驾驶员 + 押运员' },
      { text: '，与上月台账差异超过 5% 时需附情况说明。' },
    ],
    type: 'p',
  },
  {
    children: [
      {
        children: [
          {
            text: '排班冲突处理顺序：先调休 → 再补训 → 最后顺延至下一批次',
          },
        ],
        type: 'code_line',
      },
      { children: [{ text: '' }], type: 'code_line' },
    ],
    type: 'code_block',
  },
  {
    caption: [{ children: [{ text: '近三年培训完成率趋势' }], type: 'p' }],
    children: [{ text: '' }],
    type: 'img',
    url: 'data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22640%22 height=%22240%22 viewBox=%220 0 640 240%22%3E%3Crect width=%22640%22 height=%22240%22 fill=%22%23f6f7fb%22/%3E%3Cg fill=%22%231966ff%22%3E%3Crect x=%2260%22 y=%22140%22 width=%2256%22 height=%2260%22 rx=%224%22/%3E%3Crect x=%22180%22 y=%22100%22 width=%2256%22 height=%22100%22 rx=%224%22/%3E%3Crect x=%22300%22 y=%2260%22 width=%2256%22 height=%22140%22 rx=%224%22/%3E%3Crect x=%22420%22 y=%2280%22 width=%2256%22 height=%22120%22 rx=%224%22/%3E%3Crect x=%22540%22 y=%2240%22 width=%2256%22 height=%22160%22 rx=%224%22/%3E%3C/g%3E%3Cg fill=%22%2362636b%22 font-family=%22sans-serif%22 font-size=%2214%22%3E%3Ctext x=%2276%22 y=%22224%22%3E2023%3C/text%3E%3Ctext x=%22196%22 y=%22224%22%3E2024%3C/text%3E%3Ctext x=%22316%22 y=%22224%22%3E2025%3C/text%3E%3Ctext x=%22436%22 y=%22224%22%3E2026%3C/text%3E%3Ctext x=%22556%22 y=%22224%22%3E2027%3C/text%3E%3C/g%3E%3C/svg%3E',
    width: '75%',
  },
  {
    children: [{ text: '五、目录' }],
    type: 'h3',
  },
  {
    children: [{ text: '' }],
    type: 'toc',
  },
  {
    children: [{ text: '' }],
    type: 'p',
  },
]);
