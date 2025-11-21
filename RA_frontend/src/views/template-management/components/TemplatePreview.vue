<template>
  <div class="template-preview">
    <a-form :model="previewData" layout="vertical" class="preview-form">
      <template v-for="field in templateFields" :key="field.fieldName">
        <!-- 表单字段渲染 -->
        <a-form-item
          :label="field.displayName || field.fieldName"
          :name="field.fieldName"
          :required="field.isRequired"
          :rules="getFieldRules(field)"
        >
          <!-- 文本框 -->
          <a-input
            v-if="field.fieldType === 'text'"
            v-model:value="previewData[field.fieldName]"
            :placeholder="field.placeholder"
            :disabled="readonly"
          />

          <!-- 数字框 -->
          <a-input-number
            v-else-if="field.fieldType === 'number'"
            v-model:value="previewData[field.fieldName]"
            :placeholder="field.placeholder"
            :disabled="readonly"
            style="width: 100%"
          />

          <!-- 多行文本 -->
          <a-textarea
            v-else-if="field.fieldType === 'textarea'"
            v-model:value="previewData[field.fieldName]"
            :placeholder="field.placeholder"
            :rows="4"
            :disabled="readonly"
          />

          <!-- 日期 -->
          <a-date-picker
            v-else-if="field.fieldType === 'date'"
            v-model:value="previewData[field.fieldName]"
            :placeholder="field.placeholder"
            :disabled="readonly"
            style="width: 100%"
          />

          <!-- 日期时间 -->
          <a-date-picker
            v-else-if="field.fieldType === 'datetime'"
            v-model:value="previewData[field.fieldName]"
            :placeholder="field.placeholder"
            :show-time="true"
            :disabled="readonly"
            style="width: 100%"
          />

          <!-- 下拉选择 -->
          <a-select
            v-else-if="field.fieldType === 'select'"
            v-model:value="previewData[field.fieldName]"
            :placeholder="field.placeholder"
            :disabled="readonly"
            :options="field.formOptions"
            style="width: 100%"
          />

          <!-- 单选框 -->
          <a-radio-group
            v-else-if="field.fieldType === 'radio'"
            v-model:value="previewData[field.fieldName]"
            :disabled="readonly"
          >
            <a-radio
              v-for="option in field.formOptions"
              :key="option.value"
              :value="option.value"
              :disabled="option.disabled"
            >
              {{ option.label }}
            </a-radio>
          </a-radio-group>

          <!-- 复选框 -->
          <a-checkbox
            v-else-if="field.fieldType === 'checkbox'"
            v-model:checked="previewData[field.fieldName]"
            :disabled="readonly"
          >
            {{ field.displayName || field.fieldName }}
          </a-checkbox>

          <!-- 帮助文本 -->
          <div v-if="field.helpText" class="help-text">
            <InfoCircleOutlined />
            {{ field.helpText }}
          </div>
        </a-form-item>
      </template>
    </a-form>

    <!-- 预览数据展示 -->
    <div v-if="showDataPreview && Object.keys(previewData).length > 0" class="data-preview">
      <a-divider>表单数据预览</a-divider>
      <pre class="data-json">{{ JSON.stringify(previewData, null, 2) }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { InfoCircleOutlined } from '@ant-design/icons-vue';
import type { TemplateFieldFormData } from '../../../api/templateTypes';

// Props
interface Props {
  templateFields: TemplateFieldFormData[];
  data?: Record<string, unknown>;
  readonly?: boolean;
  showDataPreview?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({}),
  readonly: false,
  showDataPreview: false,
});

// 响应式数据
const previewData = reactive<Record<string, unknown>>({});

// 监听外部数据变化
watch(
  () => props.data,
  (newData) => {
    Object.assign(previewData, newData);
  },
  { deep: true, immediate: true },
);

// 监听模板字段变化，初始化预览数据
watch(
  () => props.templateFields,
  (fields) => {
    fields.forEach((field) => {
      if (previewData[field.fieldName] === undefined) {
        // 根据字段类型设置默认值
        switch (field.fieldType) {
          case 'checkbox':
            previewData[field.fieldName] = false;
            break;
          case 'number':
            previewData[field.fieldName] = null;
            break;
          case 'date':
          case 'datetime':
            previewData[field.fieldName] = null;
            break;
          case 'select':
          case 'radio':
            previewData[field.fieldName] = undefined;
            break;
          default:
            previewData[field.fieldName] = '';
        }
      }
    });
  },
  { immediate: true, deep: true },
);

// 计算属性
const getFieldRules = (field: TemplateFieldFormData) => {
  const rules: Array<{
    required?: boolean;
    message?: string;
    min?: number;
    max?: number;
    pattern?: RegExp;
    type?: string;
  }> = [];

  // 必填验证
  if (field.isRequired) {
    rules.push({
      required: true,
      message: `请输入${field.displayName || field.fieldName}`,
    });
  }

  // 自定义验证规则
  if (field.validationRule) {
    try {
      const validationRules = JSON.parse(field.validationRule) as Array<{
        type: string;
        value?: number | string;
        message: string;
      }>;
      validationRules.forEach((rule) => {
        switch (rule.type) {
          case 'min':
            if (typeof rule.value === 'number') {
              rules.push({
                min: rule.value,
                message: rule.message,
              });
            }
            break;
          case 'max':
            if (typeof rule.value === 'number') {
              rules.push({
                max: rule.value,
                message: rule.message,
              });
            }
            break;
          case 'pattern':
            if (typeof rule.value === 'string') {
              rules.push({
                pattern: new RegExp(rule.value),
                message: rule.message,
              });
            }
            break;
          case 'email':
            rules.push({
              type: 'email',
              message: rule.message,
            });
            break;
        }
      });
    } catch {
      console.error('解析验证规则失败');
    }
  }

  return rules;
};
</script>

<style scoped>
.template-preview {
  max-height: 100%;
  overflow-y: auto;
}

.preview-form {
  padding: 16px;
}

.help-text {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}

.data-preview {
  padding: 16px;
  background-color: #fafafa;
  border-radius: 4px;
}

.data-json {
  margin: 0;
  padding: 12px;
  background-color: white;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.65);
  overflow-x: auto;
}

/* 表单项样式优化 */
:deep(.ant-form-item-label) {
  font-weight: 500;
}

:deep(.ant-form-item-required::before) {
  color: #ff4d4f;
}

:deep(.ant-form-item-has-error .ant-input),
:deep(.ant-form-item-has-error .ant-select-selector) {
  border-color: #ff4d4f;
}

:deep(.ant-form-item-explain-error) {
  color: #ff4d4f;
}

/* 只读模式样式 */
:deep(.ant-input[disabled]),
:deep(.ant-select-disabled .ant-select-selector),
:deep(.ant-checkbox-wrapper-disabled) {
  background-color: #f5f5f5;
  border-color: #d9d9d9;
  color: rgba(0, 0, 0, 0.65);
}

/* 单选框和复选框组样式 */
:deep(.ant-radio-group),
:deep(.ant-checkbox-group) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

:deep(.ant-radio-wrapper),
:deep(.ant-checkbox-wrapper) {
  margin-right: 0;
}
</style>
