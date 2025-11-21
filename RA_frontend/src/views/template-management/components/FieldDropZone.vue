<template>
  <div
    class="field-drop-zone"
    :class="{ 'drag-over': isDragOver }"
    @drop="handleDrop"
    @dragover.prevent="handleDragOver"
    @dragleave="handleDragLeave"
  >
    <div class="zone-header">
      <h3>{{ getSectionTitle() }}</h3>
      <span class="field-count">{{ fields.length }} 个字段</span>
    </div>

    <div class="fields-container" v-if="fields.length > 0">
      <draggable
        v-model="localFields"
        group="formFields"
        item-key="fieldName"
        @end="handleDragEnd"
        class="draggable-container"
      >
        <template #item="{ element, index }">
          <div class="field-item">
            <div class="field-content">
              <div class="field-info">
                <div class="field-icon">
                  <component :is="getFieldIcon(element.fieldType)" />
                </div>
                <div class="field-details">
                  <div class="field-name">
                    {{ element.displayName || element.fieldName }}
                    <a-tag v-if="element.isRequired" color="red" size="small">必填</a-tag>
                  </div>
                  <div class="field-meta">
                    <span>{{ getFieldTypeName(element.fieldType) }}</span>
                    <span v-if="element.placeholder">· {{ element.placeholder }}</span>
                  </div>
                </div>
              </div>
              <div class="field-actions">
                <a-button type="text" size="small" @click="$emit('edit', index)">
                  <EditOutlined />
                </a-button>
                <a-button type="text" size="small" @click="$emit('delete', index)">
                  <DeleteOutlined />
                </a-button>
              </div>
            </div>

            <!-- 条件显示规则提示 -->
            <div
              v-if="
                element.conditionRule &&
                Array.isArray(element.conditionRule) &&
                element.conditionRule.length > 0
              "
              class="condition-rule"
            >
              <InfoCircleOutlined />
              <span>条件显示: {{ formatConditionRule(element.conditionRule[0]) }}</span>
            </div>
          </div>
        </template>
      </draggable>
    </div>

    <div v-else class="empty-zone">
      <InboxOutlined />
      <p>拖拽字段到此处</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, type Component } from 'vue';
import draggable from 'vuedraggable';
import {
  EditOutlined,
  DeleteOutlined,
  InboxOutlined,
  InfoCircleOutlined,
  FontSizeOutlined,
  NumberOutlined,
  AlignLeftOutlined,
  CalendarOutlined,
  FieldTimeOutlined,
  SelectOutlined,
  CheckSquareOutlined,
} from '@ant-design/icons-vue';
import { FIELD_TYPE_CONFIGS } from '../../../api/templateTypes';
import type { TemplateFieldFormData, SectionType } from '../../../api/templateTypes';

// Props
interface Props {
  fields: TemplateFieldFormData[];
  sectionType: SectionType;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  drop: [data: { index?: number; section: SectionType }];
  delete: [index: number];
  edit: [index: number];
}>();

// 响应式数据
const isDragOver = ref(false);
const localFields = computed({
  get: () => props.fields,
  set: (value) => {
    // 拖拽排序时的处理
    console.log('Fields reordered:', value);
  },
});

// 方法
const getSectionTitle = () => {
  const titles = {
    header: '页眉字段',
    body: '表主体字段',
    footer: '页脚字段',
  };
  return titles[props.sectionType];
};

const getFieldIcon = (fieldType: string) => {
  const iconMap: Record<string, Component> = {
    text: FontSizeOutlined,
    number: NumberOutlined,
    textarea: AlignLeftOutlined,
    date: CalendarOutlined,
    datetime: FieldTimeOutlined,
    select: SelectOutlined,
    radio: SelectOutlined,
    checkbox: CheckSquareOutlined,
  };
  return iconMap[fieldType] || FontSizeOutlined;
};

const getFieldTypeName = (fieldType: string) => {
  return FIELD_TYPE_CONFIGS[fieldType as keyof typeof FIELD_TYPE_CONFIGS]?.label || fieldType;
};

const formatConditionRule = (rule: {
  field: string;
  operator: string;
  value: string;
  action: string;
}) => {
  return `当 ${rule.field} ${rule.operator} ${rule.value} 时${rule.action === 'show' ? '显示' : '隐藏'}`;
};

const handleDrop = (event: DragEvent) => {
  event.preventDefault();
  isDragOver.value = false;

  // 检查是否有拖拽数据
  const dragFieldData = sessionStorage.getItem('dragFieldData');
  if (dragFieldData) {
    emit('drop', {
      section: props.sectionType,
    });
  }
};

const handleDragOver = (event: DragEvent) => {
  event.preventDefault();
  isDragOver.value = true;
};

const handleDragLeave = () => {
  isDragOver.value = false;
};

const handleDragEnd = () => {
  // 拖拽结束后的处理
  isDragOver.value = false;
};
</script>

<style scoped>
.field-drop-zone {
  min-height: 200px;
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  padding: 16px;
  transition: all 0.3s;
  background-color: #fafafa;
}

.field-drop-zone.drag-over {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.zone-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.zone-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
}

.field-count {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
  background-color: #f0f0f0;
  padding: 2px 8px;
  border-radius: 10px;
}

.fields-container {
  max-height: 400px;
  overflow-y: auto;
}

.draggable-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-item {
  background: white;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  padding: 12px;
  cursor: move;
  transition: all 0.3s;
}

.field-item:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.2);
}

.field-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.field-info {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  flex: 1;
}

.field-icon {
  font-size: 18px;
  color: #1890ff;
  margin-top: 2px;
}

.field-details {
  flex: 1;
}

.field-name {
  font-weight: 500;
  color: rgba(0, 0, 0, 0.85);
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.field-meta {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}

.field-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.3s;
}

.field-item:hover .field-actions {
  opacity: 1;
}

.condition-rule {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  padding: 4px 8px;
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 4px;
  font-size: 12px;
  color: #52c41a;
}

.empty-zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 120px;
  color: rgba(0, 0, 0, 0.25);
}

.empty-zone .anticon {
  font-size: 32px;
  margin-bottom: 8px;
}

.empty-zone p {
  margin: 0;
  font-size: 14px;
}
</style>
