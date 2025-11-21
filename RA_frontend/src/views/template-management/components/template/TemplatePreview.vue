<template>
  <div class="template-preview">
    <a-form :model="formData" layout="vertical">
      <div
        v-for="field in fields"
        :key="field.fieldName"
        class="field-wrapper"
        :class="{ 'required-field': field.isRequired }"
      >
        <!-- 文本框 -->
        <a-form-item
          v-if="field.fieldType === 'text'"
          :label="field.displayName || field.fieldName"
          :name="field.fieldName"
          :rules="[
            { required: field.isRequired, message: `请输入${field.displayName || field.fieldName}` },
          ]"
        >
          <a-input
            v-model:value="formData[field.fieldName]"
            :placeholder="field.placeholder"
            :disabled="readonly"
          />
        </a-form-item>

        <!-- 数字框 -->
        <a-form-item
          v-else-if="field.fieldType === 'number'"
          :label="field.displayName || field.fieldName"
          :name="field.fieldName"
          :rules="[
            { required: field.isRequired, message: `请输入${field.displayName || field.fieldName}` },
          ]"
        >
          <a-input-number
            v-model:value="formData[field.fieldName]"
            :placeholder="field.placeholder"
            :disabled="readonly"
            style="width: 100%"
          />
        </a-form-item>

        <!-- 多行文本 -->
        <a-form-item
          v-else-if="field.fieldType === 'textarea'"
          :label="field.displayName || field.fieldName"
          :name="field.fieldName"
          :rules="[
            { required: field.isRequired, message: `请输入${field.displayName || field.fieldName}` },
          ]"
        >
          <a-textarea
            v-model:value="formData[field.fieldName]"
            :placeholder="field.placeholder"
            :disabled="readonly"
            :rows="4"
          />
        </a-form-item>

        <!-- 日期选择 -->
        <a-form-item
          v-else-if="field.fieldType === 'date'"
          :label="field.displayName || field.fieldName"
          :name="field.fieldName"
          :rules="[
            { required: field.isRequired, message: `请选择${field.displayName || field.fieldName}` },
          ]"
        >
          <a-date-picker
            v-model:value="formData[field.fieldName]"
            :placeholder="field.placeholder"
            :disabled="readonly"
            style="width: 100%"
          />
        </a-form-item>

        <!-- 日期时间选择 -->
        <a-form-item
          v-else-if="field.fieldType === 'datetime'"
          :label="field.displayName || field.fieldName"
          :name="field.fieldName"
          :rules="[
            { required: field.isRequired, message: `请选择${field.displayName || field.fieldName}` },
          ]"
        >
          <a-date-picker
            v-model:value="formData[field.fieldName]"
            :placeholder="field.placeholder"
            :disabled="readonly"
            show-time
            style="width: 100%"
          />
        </a-form-item>

        <!-- 下拉选择 -->
        <a-form-item
          v-else-if="field.fieldType === 'select'"
          :label="field.displayName || field.fieldName"
          :name="field.fieldName"
          :rules="[
            { required: field.isRequired, message: `请选择${field.displayName || field.fieldName}` },
          ]"
        >
          <a-select
            v-model:value="formData[field.fieldName]"
            :placeholder="field.placeholder"
            :disabled="readonly"
            style="width: 100%"
          >
            <a-select-option
              v-for="option in field.formOptions"
              :key="option.value"
              :value="option.value"
              :disabled="option.disabled"
            >
              {{ option.label }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <!-- 单选框 -->
        <a-form-item
          v-else-if="field.fieldType === 'radio'"
          :label="field.displayName || field.fieldName"
          :name="field.fieldName"
          :rules="[
            { required: field.isRequired, message: `请选择${field.displayName || field.fieldName}` },
          ]"
        >
          <a-radio-group
            v-model:value="formData[field.fieldName]"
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
        </a-form-item>

        <!-- 复选框 -->
        <a-form-item
          v-else-if="field.fieldType === 'checkbox'"
          :label="field.displayName || field.fieldName"
          :name="field.fieldName"
        >
          <a-checkbox
            v-model:checked="formData[field.fieldName]"
            :disabled="readonly"
          >
            {{ field.helpText || field.displayName || field.fieldName }}
          </a-checkbox>
        </a-form-item>

        <!-- 帮助文本 -->
        <div v-if="field.helpText" class="help-text">
          {{ field.helpText }}
        </div>
      </div>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import type { TemplateFieldFormData } from '../../../../api/templateTypes';

interface Props {
  fields: TemplateFieldFormData[];
  data?: Record<string, any>;
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({}),
  readonly: false,
});

// 表单数据
const formData = ref<Record<string, any>>({});

// 初始化表单数据
const initFormData = () => {
  const data: Record<string, any> = { ...props.data };

  props.fields.forEach((field) => {
    if (data[field.fieldName] === undefined) {
      // 根据字段类型设置默认值
      switch (field.fieldType) {
        case 'checkbox':
          data[field.fieldName] = false;
          break;
        case 'number':
          data[field.fieldName] = null;
          break;
        case 'select':
        case 'radio':
          data[field.fieldName] = undefined;
          break;
        default:
          data[field.fieldName] = '';
      }
    }
  });

  formData.value = data;
};

// 监听字段变化
watch(
  () => props.fields,
  () => {
    initFormData();
  },
  { immediate: true, deep: true }
);

// 监听数据变化
watch(
  () => props.data,
  (newData) => {
    if (newData) {
      formData.value = { ...formData.value, ...newData };
    }
  },
  { immediate: true, deep: true }
);

// 暴露方法给父组件
const validate = async () => {
  // 这里可以添加表单验证逻辑
  return true;
};

const getFormData = () => {
  return formData.value;
};

defineExpose({
  validate,
  getFormData,
});

onMounted(() => {
  initFormData();
});
</script>

<style scoped>
.template-preview {
  padding: 16px;
  background: #fafafa;
  border-radius: 6px;
  min-height: 200px;
}

.field-wrapper {
  margin-bottom: 16px;
  padding: 12px;
  background: white;
  border-radius: 4px;
  border: 1px solid #e8e8e8;
}

.required-field {
  border-left: 3px solid #ff4d4f;
}

.help-text {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}
</style>