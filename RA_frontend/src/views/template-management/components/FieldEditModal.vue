<template>
  <a-modal
    :open="modalVisible"
    :title="isEdit ? '编辑字段' : '添加字段'"
    width="800px"
    :confirm-loading="loading"
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <a-form ref="formRef" :model="formData" layout="vertical">
      <!-- 基本信息 -->
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item
            label="字段名称"
            name="fieldName"
            :rules="[{ required: true, message: '请输入字段名称' }]"
          >
            <a-input
              v-model:value="formData.fieldName"
              placeholder="请输入字段名称（英文）"
              :disabled="isEdit"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="显示名称" name="displayName">
            <a-input v-model:value="formData.displayName" placeholder="请输入显示名称（中文）" />
          </a-form-item>
        </a-col>
      </a-row>

      <a-row :gutter="16">
        <a-col :span="8">
          <a-form-item
            label="字段类型"
            name="fieldType"
            :rules="[{ required: true, message: '请选择字段类型' }]"
          >
            <a-select
              v-model:value="formData.fieldType"
              placeholder="请选择字段类型"
              @change="handleFieldTypeChange"
            >
              <a-select-option
                v-for="(config, type) in FIELD_TYPE_CONFIGS"
                :key="type"
                :value="type"
              >
                <component :is="getFieldIcon(config.icon)" style="margin-right: 8px" />
                {{ config.label }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item label="所在区域" name="sectionType">
            <a-select v-model:value="formData.sectionType" placeholder="请选择所在区域">
              <a-select-option value="header">页眉</a-select-option>
              <a-select-option value="body">表主体</a-select-option>
              <a-select-option value="footer">页脚</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item label="排序" name="displayOrder">
            <a-input-number
              v-model:value="formData.displayOrder"
              placeholder="显示顺序"
              :min="0"
              style="width: 100%"
            />
          </a-form-item>
        </a-col>
      </a-row>

      <!-- 字段属性 -->
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="占位符文本" name="placeholder">
            <a-input v-model:value="formData.placeholder" placeholder="请输入占位符文本" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item>
            <a-checkbox v-model:checked="formData.isRequired">必填字段</a-checkbox>
          </a-form-item>
        </a-col>
      </a-row>

      <a-form-item label="帮助文本" name="helpText">
        <a-textarea v-model:value="formData.helpText" placeholder="请输入帮助文本" :rows="2" />
      </a-form-item>

      <!-- 选项配置（下拉框和单选框） -->
      <div v-if="showOptionsConfig" class="options-config">
        <a-form-item label="选项配置">
          <div class="options-list">
            <div v-for="(option, index) in formData.formOptions" :key="index" class="option-item">
              <a-input v-model:value="option.label" placeholder="选项文本" style="flex: 1" />
              <a-input
                v-model:value="option.value"
                placeholder="选项值"
                style="flex: 1; margin-left: 8px"
              />
              <a-checkbox v-model:checked="option.disabled" style="margin-left: 8px">
                禁用
              </a-checkbox>
              <a-button
                type="text"
                danger
                size="small"
                @click="removeOption(index)"
                style="margin-left: 8px"
              >
                <DeleteOutlined />
              </a-button>
            </div>
            <a-button type="dashed" block @click="addOption">
              <PlusOutlined />
              添加选项
            </a-button>
          </div>
        </a-form-item>
      </div>

      <!-- 验证规则 -->
      <a-form-item label="验证规则">
        <a-textarea
          v-model:value="formData.validationRule"
          placeholder="请输入验证规则（可选），如：required|min:6|max:20"
          :rows="2"
        />
      </a-form-item>

      <!-- 条件显示 -->
      <a-form-item label="条件显示">
        <div class="condition-rules">
          <div v-for="(rule, index) in formData.conditionRule" :key="index" class="condition-item">
            <span style="margin-right: 8px">当</span>
            <a-select v-model:value="rule.field" placeholder="选择字段" style="width: 150px">
              <a-select-option
                v-for="field in availableFields"
                :key="field.fieldName"
                :value="field.fieldName"
              >
                {{ field.displayName || field.fieldName }}
              </a-select-option>
            </a-select>
            <a-select
              v-model:value="rule.operator"
              placeholder="操作符"
              style="margin-left: 8px; width: 100px"
            >
              <a-select-option value="equals">等于</a-select-option>
              <a-select-option value="not_equals">不等于</a-select-option>
              <a-select-option value="contains">包含</a-select-option>
              <a-select-option value="not_contains">不包含</a-select-option>
              <a-select-option value="greater_than">大于</a-select-option>
              <a-select-option value="less_than">小于</a-select-option>
            </a-select>
            <a-input
              v-model:value="rule.value"
              placeholder="值"
              style="margin-left: 8px; flex: 1"
            />
            <a-select
              v-model:value="rule.action"
              placeholder="动作"
              style="margin-left: 8px; width: 80px"
            >
              <a-select-option value="show">显示</a-select-option>
              <a-select-option value="hide">隐藏</a-select-option>
            </a-select>
            <a-button
              type="text"
              danger
              size="small"
              @click="removeConditionRule(index)"
              style="margin-left: 8px"
            >
              <DeleteOutlined />
            </a-button>
          </div>
          <a-button type="dashed" block @click="addConditionRule">
            <PlusOutlined />
            添加条件规则
          </a-button>
        </div>
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, type Component } from 'vue';
import { message } from 'ant-design-vue';
import {
  PlusOutlined,
  DeleteOutlined,
  FontSizeOutlined,
  NumberOutlined,
  AlignLeftOutlined,
  CalendarOutlined,
  FieldTimeOutlined,
  SelectOutlined,
  CheckSquareOutlined,
} from '@ant-design/icons-vue';
import { FIELD_TYPE_CONFIGS } from '../../../api/templateTypes';
import type {
  TemplateFieldFormData,
  FormOption,
  ConditionRule,
} from '../../../api/templateTypes';

// Props
interface Props {
  visible: boolean;
  field?: TemplateFieldFormData | null;
  allFields?: TemplateFieldFormData[];
}

const props = withDefaults(defineProps<Props>(), {
  field: null,
  allFields: () => [],
});

// Emits
const emit = defineEmits<{
  'update:visible': [value: boolean];
  save: [field: TemplateFieldFormData];
  cancel: [];
}>();

// 响应式数据
const formRef = ref();
const loading = ref(false);

// 表单数据 - 每次弹窗打开时重新初始化
const formData = ref<TemplateFieldFormData>({
  fieldName: '',
  displayName: '',
  fieldType: 'text',
  isRequired: false,
  displayOrder: 10,
  sectionType: 'body',
  placeholder: '',
  helpText: '',
  formOptions: [],
  validationRule: '',
  conditionRule: [],
});

// 计算属性
const isEdit = computed(() => !!props.field);
const modalVisible = computed({
  get: () => props.visible,
  set: (value: boolean) => emit('update:visible', value),
});

const showOptionsConfig = computed(() => ['select', 'radio'].includes(formData.value.fieldType));

const availableFields = computed(() =>
  props.allFields.filter((field) => field.fieldName !== formData.value.fieldName),
);

// 监听props变化，更新表单数据
watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      // 每次弹窗打开时都创建新的数据对象，确保完全独立
      formData.value = {
        fieldName: '',
        displayName: '',
        fieldType: 'text',
        isRequired: false,
        displayOrder: 10,
        sectionType: 'body',
        placeholder: '',
        helpText: '',
        formOptions: [],
        validationRule: '',
        conditionRule: [],
      };

      if (props.field) {
        // 深度复制字段数据，确保每个字段都有独立的数据副本
        formData.value = {
          fieldName: props.field.fieldName || '',
          displayName: props.field.displayName || '',
          fieldType: props.field.fieldType || 'text',
          isRequired: props.field.isRequired || false,
          displayOrder: props.field.displayOrder || 0,
          sectionType: props.field.sectionType || 'body',
          placeholder: props.field.placeholder || '',
          helpText: props.field.helpText || '',
          formOptions: Array.isArray(props.field.formOptions) ? JSON.parse(JSON.stringify(props.field.formOptions)) : [],
          validationRule: props.field.validationRule || '',
          conditionRule: Array.isArray(props.field.conditionRule) ? JSON.parse(JSON.stringify(props.field.conditionRule)) : [],
        };
      }
    }
  },
);

// 方法
const resetForm = () => {
  formData.value = {
    fieldName: '',
    displayName: '',
    fieldType: 'text',
    isRequired: false,
    displayOrder: 10,
    sectionType: 'body',
    placeholder: '',
    helpText: '',
    formOptions: [],
    validationRule: '',
    conditionRule: [],
  };
  if (formRef.value) {
    formRef.value.resetFields();
  }
};

const getFieldIcon = (iconName: string) => {
  const iconMap: Record<string, Component> = {
    FontSizeOutlined,
    NumberOutlined,
    AlignLeftOutlined,
    CalendarOutlined,
    FieldTimeOutlined,
    SelectOutlined,
    CheckSquareOutlined,
  };
  return iconMap[iconName] || FontSizeOutlined;
};

const handleFieldTypeChange = () => {
  // 当字段类型改变时，清理不适用的配置
  if (!showOptionsConfig.value) {
    formData.value.formOptions = [];
  }
};

const addOption = () => {
  if (!formData.value.formOptions) {
    formData.value.formOptions = [];
  }
  const newOption: FormOption = {
    label: `选项${formData.value.formOptions.length + 1}`,
    value: `option${formData.value.formOptions.length + 1}`,
    disabled: false,
  };
  formData.value.formOptions.push(newOption);
};

const removeOption = (index: number) => {
  if (formData.value.formOptions) {
    formData.value.formOptions.splice(index, 1);
  }
};

const addConditionRule = () => {
  const newRule: ConditionRule = {
    field: '',
    operator: 'equals',
    value: '',
    action: 'show',
  };
  formData.value.conditionRule?.push(newRule);
};

const removeConditionRule = (index: number) => {
  formData.value.conditionRule?.splice(index, 1);
};

const validateForm = async (): Promise<boolean> => {
  if (!formRef.value) return false;

  try {
    await formRef.value.validate();

    // 验证字段名称
    if (!formData.value.fieldName.trim()) {
      message.error('字段名称不能为空');
      return false;
    }

    // 验证选项配置
    if (showOptionsConfig.value && (!formData.value.formOptions || formData.value.formOptions.length === 0)) {
      message.error('请至少添加一个选项');
      return false;
    }

    // 验证选项值的唯一性
    if (showOptionsConfig.value && formData.value.formOptions) {
      const values = formData.value.formOptions.map((option) => option.value);
      const uniqueValues = new Set(values);
      if (values.length !== uniqueValues.size) {
        message.error('选项值不能重复');
        return false;
      }
    }

    return true;
  } catch (error) {
    console.error('表单验证失败:', error);
    return false;
  }
};

const handleSubmit = async () => {
  if (!(await validateForm())) {
    return;
  }

  loading.value = true;

  try {
    // 构建保存数据
    const saveData: TemplateFieldFormData = {
      ...formData.value,
      validationRule: (formData.value.validationRule && formData.value.validationRule.trim()) || undefined,
    };

    emit('save', saveData);
  } catch (error) {
    console.error('保存字段失败:', error);
    message.error('保存字段失败');
  } finally {
    loading.value = false;
  }
};

const handleCancel = () => {
  emit('cancel');
};
</script>

<style scoped>
.options-config,
.validation-rules,
.condition-rules {
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  padding: 16px;
  background-color: #fafafa;
}

.options-list,
.rule-item,
.condition-item {
  margin-bottom: 8px;
}

.option-item {
  display: flex;
  align-items: center;
}

.rule-item,
.condition-item {
  display: flex;
  align-items: center;
}

.rule-item:last-child,
.condition-item:last-child,
.option-item:last-child {
  margin-bottom: 0;
}

:deep(.ant-form-item-label) {
  font-weight: 500;
}
</style>
