<template>
  <div class="field-list">
    <div v-if="fields.length === 0" class="empty-state">
      <a-empty description="暂无字段" />
    </div>
    <div v-else class="field-items">
      <div v-for="(field, index) in fields" :key="field.fieldName" class="field-item">
        <div class="field-header">
          <div class="field-info">
            <div class="field-icon">
              <component :is="getFieldIcon(field.fieldType)" />
            </div>
            <div class="field-details">
              <div class="field-name">
                {{ field.displayName || field.fieldName }}
                <a-tag v-if="field.isRequired" color="red" size="small">必填</a-tag>
              </div>
              <div class="field-meta">
                <span class="field-type">{{ getFieldTypeName(field.fieldType) }}</span>
                <span v-if="field.placeholder" class="field-placeholder">
                  · {{ field.placeholder }}
                </span>
              </div>
            </div>
          </div>
          <div class="field-actions" v-if="!readonly">
            <a-button type="text" size="small" @click="$emit('edit', index)">
              <EditOutlined />
            </a-button>
          </div>
        </div>

        <div v-if="field.helpText" class="field-help">
          <InfoCircleOutlined />
          {{ field.helpText }}
        </div>

        <div v-if="hasOptions(field)" class="field-options">
          <div class="options-title">选项配置：</div>
          <div class="options-list">
            <span v-for="option in getFieldOptions(field)" :key="option.value" class="option-item">
              {{ option.label }}
              <span class="option-value">({{ option.value }})</span>
              <a-tag v-if="option.disabled" color="default" size="small">禁用</a-tag>
            </span>
          </div>
        </div>

        <div v-if="field.validationRule" class="field-validation">
          <div class="validation-title">验证规则：</div>
          <div class="validation-rules">
            <span
              v-for="(rule, ruleIndex) in getValidationRules(field)"
              :key="ruleIndex"
              class="validation-rule"
            >
              <SafetyCertificateOutlined />
              {{ rule.message }}
            </span>
          </div>
        </div>

        <div v-if="field.conditionRule" class="field-condition">
          <div class="condition-title">条件显示：</div>
          <div class="condition-rules">
            <span
              v-for="(rule, ruleIndex) in getConditionRules(field)"
              :key="ruleIndex"
              class="condition-rule"
            >
              <ControlOutlined />
              当 {{ rule.field }} {{ formatOperator(rule.operator) }} {{ rule.value }} 时
              {{ rule.action === 'show' ? '显示' : '隐藏' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { type Component } from 'vue';
import {
  EditOutlined,
  InfoCircleOutlined,
  SafetyCertificateOutlined,
  ControlOutlined,
  FontSizeOutlined,
  NumberOutlined,
  AlignLeftOutlined,
  CalendarOutlined,
  FieldTimeOutlined,
  SelectOutlined,
  CheckSquareOutlined,
} from '@ant-design/icons-vue';
import { FIELD_TYPE_CONFIGS } from '../../../../api/templateTypes';
import type {
  TemplateFieldFormData,
} from '../../../../api/templateTypes';

// Props
interface Props {
  fields: TemplateFieldFormData[];
  readonly?: boolean;
}

defineProps<Props>();

// Emits
defineEmits<{
  edit: [index: number];
}>();

// 方法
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

const hasOptions = (field: TemplateFieldFormData) => {
  return ['select', 'radio'].includes(field.fieldType) && field.formOptions;
};

const getFieldOptions = (field: TemplateFieldFormData) => {
  try {
    return field.formOptions || [];
  } catch {
    return [];
  }
};

const getValidationRules = (field: TemplateFieldFormData) => {
  try {
    return field.validationRule ? JSON.parse(field.validationRule) : [];
  } catch {
    return [];
  }
};

const getConditionRules = (field: TemplateFieldFormData) => {
  try {
    return field.conditionRule && field.conditionRule.length > 0 ? field.conditionRule : [];
  } catch {
    return [];
  }
};

const formatOperator = (operator: string) => {
  const operatorMap: Record<string, string> = {
    equals: '等于',
    not_equals: '不等于',
    contains: '包含',
    not_contains: '不包含',
    greater_than: '大于',
    less_than: '小于',
  };
  return operatorMap[operator] || operator;
};
</script>

<style scoped>
.field-list {
  width: 100%;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
}

.field-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field-item {
  background: white;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  padding: 16px;
  transition: all 0.3s;
}

.field-item:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
}

.field-header {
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
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.field-meta {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}

.field-type {
  font-weight: 500;
}

.field-placeholder {
  color: rgba(0, 0, 0, 0.35);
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

.field-help,
.field-options,
.field-validation,
.field-condition {
  margin-top: 12px;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
}

.field-help {
  background-color: #e6f7ff;
  border: 1px solid #91d5ff;
  color: #1890ff;
  display: flex;
  align-items: center;
  gap: 6px;
}

.field-options {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
  color: #52c41a;
}

.field-validation {
  background-color: #fff2e8;
  border: 1px solid #ffbb96;
  color: #fa8c16;
}

.field-condition {
  background-color: #f9f0ff;
  border: 1px solid #d3adf7;
  color: #722ed1;
}

.options-title,
.validation-title,
.condition-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.options-list,
.validation-rules,
.condition-rules {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.option-item,
.validation-rule,
.condition-rule {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 2px;
}

.option-value {
  color: rgba(0, 0, 0, 0.45);
  font-size: 10px;
}
</style>
