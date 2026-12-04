<script setup lang="ts">
/**
 * 流程节点的人员来源配置（原型 `FlowNodeConfigurator` 的 actor 段）。
 *
 * 审批 / 执行 / 抄送 / 通知共用这一段：人员来源决定后面露出的选项，
 * 切换来源时把上一来源的取值清空，避免「角色 + 成员」同时残留。
 */
import { computed } from 'vue'
import { Checkbox, Input, Select } from '@jiaotongbang/ds-vue'
import { STUDIO_DEPARTMENTS, STUDIO_MEMBERS, STUDIO_ROLES, type ActorSpec } from '../data/flowDesignData'

const props = withDefaults(defineProps<{ actor: ActorSpec; allowSelf?: boolean; showMode?: boolean }>(), {
  allowSelf: true,
  showMode: true,
})

const emit = defineEmits<{ change: [actor: ActorSpec] }>()

const ACTOR_SOURCES: { value: ActorSpec['source']; label: string }[] = [
  { value: 'role', label: '指定角色' },
  { value: 'member', label: '指定成员' },
  { value: 'configuration', label: '按接收人配置' },
  { value: 'manager', label: '部门负责人' },
  { value: 'department', label: '指定部门成员' },
  { value: 'initiator', label: '发起人本人' },
  { value: 'selfselect', label: '发起人自选' },
  { value: 'invitation', label: '当前受邀人员' },
]

const sourceOptions = computed(() =>
  ACTOR_SOURCES.filter((item) => props.allowSelf || item.value !== 'selfselect').map((item) => ({
    label: item.label,
    value: item.value,
  })),
)

const modeOptions = [
  { label: '会签 · 全部通过', value: 'all' },
  { label: '或签 · 任一人通过', value: 'any' },
  { label: '依次办理', value: 'sequential' },
]

const orderOptions = [
  { label: '姓名顺序，同名按人员编号', value: 'name' },
  { label: '人员编号顺序', value: 'id' },
]

const memberModeOptions = [
  { label: '固定成员', value: 'fixed' },
  { label: '表单人员字段', value: 'field' },
]

const fieldOptions = [
  { label: '选择人员组件', value: '' },
  { label: '发起人', value: 'initiatorId' },
]

const departmentFilterOptions = [
  { label: '所有部门', value: 'all' },
  { label: '跳过无负责人的部门', value: 'skip' },
]

const fallbackOptions = [
  { label: '逐级向上找最近负责人', value: 'upward' },
  { label: '按空处理人规则处理', value: 'stop' },
]

const selfScopeOptions = [
  { label: '全公司', value: 'company' },
  { label: '指定成员', value: 'member' },
  { label: '指定角色', value: 'role' },
  { label: '指定部门', value: 'department' },
]

const text = (value: string | string[]) => (Array.isArray(value) ? value[0] ?? '' : value)

function patch(next: Partial<ActorSpec>) {
  emit('change', { ...props.actor, ...next })
}

function pickSource(value: string | string[]) {
  patch({
    source: text(value) as ActorSpec['source'],
    members: [],
    roles: [],
    departments: [],
    scopeIds: [],
    memberMode: 'fixed',
    fieldKey: '',
  })
}

function toggle(list: string[], id: string, checked: boolean) {
  return checked ? [...list, id] : list.filter((item) => item !== id)
}
</script>

<template>
  <label class="ct-fa-field">
    <span class="ct-fa-label">人员来源</span>
    <Select aria-label="人员来源" :model-value="actor.source" :options="sourceOptions" @update:model-value="pickSource" />
  </label>

  <label v-if="showMode" class="ct-fa-field">
    <span class="ct-fa-label">多人办理方式</span>
    <Select
      aria-label="多人办理方式"
      :model-value="actor.mode"
      :options="modeOptions"
      @update:model-value="(next) => patch({ mode: text(next) as ActorSpec['mode'] })"
    />
  </label>

  <label v-if="showMode && actor.mode === 'sequential' && actor.source !== 'member' && actor.source !== 'invitation'" class="ct-fa-field">
    <span class="ct-fa-label">依次办理顺序</span>
    <Select
      aria-label="依次办理顺序"
      :model-value="actor.orderBy"
      :options="orderOptions"
      @update:model-value="(next) => patch({ orderBy: text(next) as ActorSpec['orderBy'] })"
    />
  </label>

  <p v-if="actor.source === 'invitation'" class="ct-fa-note">
    仅当前流程邀请的人员办理，须先完成预登记信息匹配和手机验证码验证；不要求系统账号登录。
  </p>

  <p v-if="actor.source === 'configuration'" class="ct-fa-note">
    接收人配置在「应用管理 → 权限绑定 → 接收人配置」维护，本工作区暂未接入选择器。
  </p>

  <template v-if="actor.source === 'member'">
    <label class="ct-fa-field">
      <span class="ct-fa-label">成员来源</span>
      <Select
        aria-label="成员来源"
        :model-value="actor.memberMode"
        :options="memberModeOptions"
        @update:model-value="(next) => patch({ memberMode: text(next) as ActorSpec['memberMode'], members: [], fieldKey: '' })"
      />
    </label>
    <label v-if="actor.memberMode === 'field'" class="ct-fa-field">
      <span class="ct-fa-label">人员字段</span>
      <Select
        aria-label="人员字段"
        :model-value="actor.fieldKey"
        :options="fieldOptions"
        @update:model-value="(next) => patch({ fieldKey: text(next) })"
      />
    </label>
    <div v-else class="ct-fa-field">
      <span class="ct-fa-label">指定成员</span>
      <div class="ct-fa-chips">
        <Checkbox
          v-for="member in STUDIO_MEMBERS"
          :key="member.id"
          :label="member.name"
          :model-value="actor.members.includes(member.id)"
          @update:model-value="(next: boolean) => patch({ members: toggle(actor.members, member.id, next) })"
        />
      </div>
    </div>
  </template>

  <div v-if="actor.source === 'role'" class="ct-fa-field">
    <span class="ct-fa-label">选择角色</span>
    <div class="ct-fa-chips">
      <Checkbox
        v-for="role in STUDIO_ROLES"
        :key="role.id"
        :label="role.name"
        :model-value="actor.roles.includes(role.id)"
        @update:model-value="(next: boolean) => patch({ roles: toggle(actor.roles, role.id, next) })"
      />
    </div>
  </div>

  <div v-if="actor.source === 'department' || actor.source === 'manager'" class="ct-fa-field">
    <span class="ct-fa-label">
      {{ actor.source === 'manager' ? '负责人所在部门（未指定时采用发起人部门）' : '选择部门' }}
    </span>
    <div class="ct-fa-chips">
      <Checkbox
        v-for="department in STUDIO_DEPARTMENTS"
        :key="department.id"
        :label="department.name"
        :model-value="actor.departments.includes(department.id)"
        @update:model-value="(next: boolean) => patch({ departments: toggle(actor.departments, department.id, next) })"
      />
    </div>
  </div>

  <template v-if="actor.source === 'manager'">
    <label class="ct-fa-field">
      <span class="ct-fa-label">第几级负责人</span>
      <Input
        type="number"
        :min="1"
        :max="20"
        :model-value="String(actor.level)"
        @update:model-value="(next: string) => patch({ level: Number(next) || 1 })"
      />
    </label>
    <label class="ct-fa-field">
      <span class="ct-fa-label">部门过滤</span>
      <Select
        aria-label="部门过滤"
        :model-value="actor.departmentFilter"
        :options="departmentFilterOptions"
        @update:model-value="(next) => patch({ departmentFilter: text(next) as ActorSpec['departmentFilter'] })"
      />
    </label>
    <label class="ct-fa-field">
      <span class="ct-fa-label">未找到负责人</span>
      <Select
        aria-label="未找到负责人"
        :model-value="actor.fallback"
        :options="fallbackOptions"
        @update:model-value="(next) => patch({ fallback: text(next) as ActorSpec['fallback'] })"
      />
    </label>
  </template>

  <template v-if="actor.source === 'selfselect'">
    <label class="ct-fa-field">
      <span class="ct-fa-label">发起人可选范围</span>
      <Select
        aria-label="发起人可选范围"
        :model-value="actor.selfScope"
        :options="selfScopeOptions"
        @update:model-value="(next) => patch({ selfScope: text(next) as ActorSpec['selfScope'], scopeIds: [] })"
      />
    </label>
    <p v-if="actor.selfScope !== 'company'" class="ct-fa-note">
      可选范围暂只记录配置项，人员选择器由「应用设置」的组织架构数据提供。
    </p>
  </template>
</template>

<style scoped>
.ct-fa-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ct-fa-label {
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-fa-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.ct-fa-note {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}
</style>
