<template>
  <a-modal
    :open="modalVisible"
    :title="isEdit ? '编辑模板' : '新建模板'"
    width="90%"
    :confirm-loading="loading"
    @ok="handleSubmit"
    @cancel="handleCancel"
    class="template-designer-modal"
  >
    <div class="template-designer-container">
      <!-- 左侧面板 - 基本信息 -->
      <div class="designer-left-panel">
        <a-card title="基本信息" size="small">
          <a-form ref="formRef" :model="formData" layout="vertical">
            <a-form-item
              label="所属医院"
              name="hospitalId"
              :rules="[{ required: true, message: '请选择医院' }]"
            >
              <a-select
                v-model:value="formData.hospitalId"
                placeholder="请选择医院"
                :disabled="isEdit"
              >
                <a-select-option
                  v-for="hospital in props.hospitals"
                  :key="hospital.id"
                  :value="hospital.id"
                >
                  {{ hospital.name }}
                </a-select-option>
              </a-select>
            </a-form-item>

            <a-form-item
              label="模板名称"
              name="templateName"
              :rules="[{ required: true, message: '请输入模板名称' }]"
            >
              <a-input
                v-model:value="formData.templateName"
                placeholder="请输入模板名称"
                :maxlength="100"
              />
            </a-form-item>

            <a-form-item
              label="报告类型"
              name="reportType"
              :rules="[{ required: true, message: '请输入报告类型' }]"
            >
              <a-input
                v-model:value="formData.reportType"
                placeholder="如：血常规、尿常规等"
                :maxlength="100"
              />
            </a-form-item>

            <a-form-item
              label="模板类型"
              name="templateType"
              :rules="[{ required: true, message: '请选择模板类型' }]"
            >
              <a-radio-group v-model:value="formData.templateType">
                <a-radio value="form">表单模板</a-radio>
                <a-radio value="pdf">PDF模板</a-radio>
              </a-radio-group>
            </a-form-item>

            <a-form-item label="描述" name="description">
              <a-textarea
                v-model:value="formData.description"
                placeholder="请输入模板描述"
                :rows="4"
                :maxlength="500"
                show-count
              />
            </a-form-item>

            <a-form-item name="isActive">
              <a-checkbox v-model:checked="formData.isActive">启用模板</a-checkbox>
            </a-form-item>
          </a-form>
        </a-card>

        <!-- 字段类型库 -->
        <a-card title="字段类型库" size="small" class="field-types-card">
          <div class="field-types-grid">
            <div
              v-for="(config, type) in FIELD_TYPE_CONFIGS"
              :key="type"
              class="field-type-item"
              draggable="true"
              @dragstart="handleDragStart(type)"
            >
              <div class="field-type-icon">
                <component :is="getFieldIcon(config.icon)" />
              </div>
              <div class="field-type-label">{{ config.label }}</div>
            </div>
          </div>
        </a-card>
      </div>

      <!-- 中间面板 - 表单设计区域 -->
      <div class="designer-center-panel">
        <div class="designer-tabs">
          <a-tabs v-model:activeKey="activeTab">
            <a-tab-pane key="header" tab="页眉">
              <FieldDropZone
                :fields="headerFields"
                @drop="handleDrop"
                @delete="handleDeleteField"
                @edit="handleEditField"
                section-type="header"
              />
            </a-tab-pane>
            <a-tab-pane key="body" tab="表主体">
              <FieldDropZone
                :fields="bodyFields"
                @drop="handleDrop"
                @delete="handleDeleteField"
                @edit="handleEditField"
                section-type="body"
              />
            </a-tab-pane>
            <a-tab-pane key="footer" tab="页脚">
              <FieldDropZone
                :fields="footerFields"
                @drop="handleDrop"
                @delete="handleDeleteField"
                @edit="handleEditField"
                section-type="footer"
              />
            </a-tab-pane>
          </a-tabs>
        </div>
      </div>

      <!-- 右侧面板 - 预览和设置 -->
      <div class="designer-right-panel">
        <a-tabs v-model:activeKey="rightActiveTab" size="small">
          <a-tab-pane key="preview" tab="预览">
            <TemplatePreview
              :template-fields="allFields"
              :readonly="true"
              class="preview-container"
            />
          </a-tab-pane>
          <a-tab-pane key="settings" tab="设置">
            <div class="settings-container">
              <a-empty description="暂无全局设置" />
            </div>
          </a-tab-pane>
        </a-tabs>
      </div>
    </div>

    <!-- 字段编辑模态框 -->
    <FieldEditModal
      v-model:visible="fieldEditModalVisible"
      :field="editingField"
      :all-fields="allFields"
      @save="handleSaveField"
      @cancel="handleCancelEdit"
    />
  </a-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, type Component } from 'vue';
import { message, type FormInstance } from 'ant-design-vue';
import {
  FontSizeOutlined,
  NumberOutlined,
  AlignLeftOutlined,
  CalendarOutlined,
  FieldTimeOutlined,
  SelectOutlined,
  CheckSquareOutlined,
} from '@ant-design/icons-vue';
import { useTemplateStore } from '../../store/templateStore';
import {
  FIELD_TYPE_CONFIGS,
  type ReportTemplate,
  type Hospital,
  type TemplateFormData,
  type TemplateFieldFormData,
  type FieldType,
  type SectionType,
} from '../../api/templateTypes';
import FieldDropZone from './components/FieldDropZone.vue';
import TemplatePreview from './components/TemplatePreview.vue';
import FieldEditModal from './components/FieldEditModal.vue';

// Props
interface Props {
  visible: boolean;
  template?: ReportTemplate | null;
  hospitals?: Hospital[];
}

const props = withDefaults(defineProps<Props>(), {
  template: null,
  hospitals: () => [],
});

// Emits
const emit = defineEmits<{
  'update:visible': [value: boolean];
  success: [];
  cancel: [];
}>();

// Store
const templateStore = useTemplateStore();

// 响应式数据
const formRef = ref<FormInstance>();
const loading = ref(false);
const activeTab = ref('header');
const rightActiveTab = ref('preview');
const fieldEditModalVisible = ref(false);
const editingField = ref<TemplateFieldFormData | null>(null);

// 表单数据
const formData = reactive<TemplateFormData>({
  hospitalId: 0,
  templateName: '',
  templateType: 'form',
  reportType: '',
  description: '',
  isActive: true,
  templateFields: [],
});

// 计算属性
const isEdit = computed(() => !!props.template);
const modalVisible = computed({
  get: () => props.visible,
  set: (value: boolean) => emit('update:visible', value),
});

const headerFields = computed(() =>
  formData.templateFields.filter((field) => field.sectionType === 'header'),
);

const bodyFields = computed(() =>
  formData.templateFields.filter((field) => field.sectionType === 'body'),
);

const footerFields = computed(() =>
  formData.templateFields.filter((field) => field.sectionType === 'footer'),
);

const allFields = computed(() => formData.templateFields);

// 监听props变化，更新表单数据
watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      resetForm();
      if (props.template) {
        // 编辑模式，填充表单数据
        Object.assign(formData, {
          hospitalId: props.template.hospitalId,
          templateName: props.template.templateName,
          templateType: props.template.templateType,
          reportType: props.template.reportType,
          description: props.template.description || '',
          isActive: props.template.isActive,
          templateFields:
            props.template.templateFields?.map((field, index) => ({
              ...field,
              displayOrder: field.displayOrder ?? (index + 1) * 10,
            })) || [],
        });
      }
    }
  },
);

// 方法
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

const resetForm = () => {
  // 自动选择第一个医院
  const defaultHospitalId = props.hospitals.length > 0 ? props.hospitals[0].id : 0;

  Object.assign(formData, {
    hospitalId: defaultHospitalId,
    templateName: '',
    templateType: 'form',
    reportType: '',
    description: '',
    isActive: true,
    templateFields: [],
  });
  if (formRef.value) {
    formRef.value.resetFields();
  }
};

const handleDragStart = (type: FieldType) => {
  const config = FIELD_TYPE_CONFIGS[type];
  const newField: TemplateFieldFormData = {
    fieldName: `field_${Date.now()}`,
    fieldType: type,
    displayName: config.label,
    isRequired: false,
    displayOrder: formData.templateFields.length * 10 + 10,
    sectionType: activeTab.value as SectionType,
    formOptions: config.hasOptions ? [{ label: '选项1', value: 'option1' }] : [],
    conditionRule: [],
  };

  // 存储到拖拽数据中
  sessionStorage.setItem('dragFieldData', JSON.stringify(newField));
};

const handleDrop = (dropData: { index?: number; section: SectionType }) => {
  const dragFieldData = sessionStorage.getItem('dragFieldData');
  if (!dragFieldData) return;

  try {
    const field = JSON.parse(dragFieldData) as TemplateFieldFormData;

    // 更新字段位置和类型
    field.sectionType = dropData.section;

    if (dropData.index !== undefined) {
      // 插入到指定位置
      formData.templateFields.splice(dropData.index, 0, field);
      // 重新排序显示顺序
      formData.templateFields.forEach((f, index) => {
        f.displayOrder = (index + 1) * 10;
      });
    } else {
      // 添加到末尾
      formData.templateFields.push(field);
    }

    sessionStorage.removeItem('dragFieldData');
    message.success('字段添加成功');
  } catch (error) {
    console.error('解析拖拽数据失败:', error);
    message.error('添加字段失败');
  }
};

const handleDeleteField = (index: number) => {
  // 获取当前激活的标签页对应的字段数组
  let fields = [];
  if (activeTab.value === 'header') {
    fields = headerFields.value;
  } else if (activeTab.value === 'body') {
    fields = bodyFields.value;
  } else if (activeTab.value === 'footer') {
    fields = footerFields.value;
  }

  const field = fields[index];
  if (!field) return;

  // 在完整的 templateFields 数组中找到对应的字段并删除
  const actualIndex = formData.templateFields.findIndex(
    (f) => f.fieldName === field.fieldName
  );

  if (actualIndex !== -1) {
    formData.templateFields.splice(actualIndex, 1);
    // 重新排序显示顺序
    formData.templateFields.forEach((f, i) => {
      f.displayOrder = (i + 1) * 10;
    });
    message.success('字段删除成功');
  }
};

const handleEditField = (index: number) => {
  // 获取当前激活的标签页对应的字段数组
  let fields = [];
  if (activeTab.value === 'header') {
    fields = headerFields.value;
  } else if (activeTab.value === 'body') {
    fields = bodyFields.value;
  } else if (activeTab.value === 'footer') {
    fields = footerFields.value;
  }

  const field = fields[index];
  if (!field) return;

  // 在完整的 templateFields 数组中找到对应的字段
  const actualIndex = formData.templateFields.findIndex(
    (f) => f.fieldName === field.fieldName
  );

  const actualField = actualIndex !== -1 ? formData.templateFields[actualIndex] : field;

  editingField.value = {
    fieldName: actualField.fieldName || '',
    fieldType: actualField.fieldType || 'text',
    displayName: actualField.displayName || '',
    isRequired: actualField.isRequired || false,
    displayOrder: actualField.displayOrder || 0,
    sectionType: actualField.sectionType || 'body',
    placeholder: actualField.placeholder || '',
    helpText: actualField.helpText || '',
    formOptions: Array.isArray(actualField.formOptions) ? JSON.parse(JSON.stringify(actualField.formOptions)) : [],
    validationRule: actualField.validationRule || '',
    conditionRule: Array.isArray(actualField.conditionRule) ? JSON.parse(JSON.stringify(actualField.conditionRule)) : [],
  };
  fieldEditModalVisible.value = true;
};

const handleSaveField = (field: TemplateFieldFormData) => {
  if (editingField.value) {
    // 更新现有字段
    const index = formData.templateFields.findIndex(
      (f) => f.fieldName === editingField.value!.fieldName,
    );
    if (index !== -1) {
      formData.templateFields[index] = field;
    }
  } else {
    // 添加新字段
    formData.templateFields.push(field);
  }

  fieldEditModalVisible.value = false;
  editingField.value = null;
  message.success('字段保存成功');
};

const handleCancelEdit = () => {
  fieldEditModalVisible.value = false;
  editingField.value = null;
};

const validateForm = async (): Promise<boolean> => {
  if (!formRef.value) return false;

  try {
    await formRef.value.validate();

    // 验证模板字段
    if (formData.templateFields.length === 0) {
      message.error('请至少添加一个字段');
      return false;
    }

    // 验证字段名称唯一性
    const fieldNames = formData.templateFields.map((f) => f.fieldName);
    const uniqueFieldNames = new Set(fieldNames);
    if (fieldNames.length !== uniqueFieldNames.size) {
      message.error('字段名称不能重复');
      return false;
    }

    // 验证必填字段
    const invalidFields = formData.templateFields.filter(
      (field) => field.isRequired && !field.fieldName,
    );
    if (invalidFields.length > 0) {
      message.error('必填字段不能为空');
      return false;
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
    if (isEdit.value && props.template) {
      await templateStore.editTemplate(props.template.id, formData);
      message.success('模板更新成功');
    } else {
      await templateStore.addTemplate(formData);
      message.success('模板创建成功');
    }

    emit('success');
  } catch (error) {
    console.error('保存模板失败:', error);
    // 显示后端返回的错误信息
    const errorMessage = (error as any)?.response?.data?.message || (error as Error).message || '保存模板失败';
    message.error(errorMessage);
  } finally {
    loading.value = false;
  }
};

const handleCancel = () => {
  emit('cancel');
};
</script>

<style scoped>
.template-designer-modal :deep(.ant-modal-body) {
  padding: 0;
}

.template-designer-container {
  display: flex;
  height: 70vh;
  min-height: 500px;
}

.designer-left-panel {
  width: 300px;
  border-right: 1px solid #f0f0f0;
  overflow-y: auto;
}

.designer-center-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.designer-tabs {
  flex: 1;
  overflow: hidden;
}

.designer-tabs :deep(.ant-tabs-content-holder) {
  height: calc(100% - 46px);
  overflow: auto;
}

.designer-tabs :deep(.ant-tabs-tabpane) {
  height: 100%;
  padding: 16px;
}

.designer-right-panel {
  width: 350px;
  border-left: 1px solid #f0f0f0;
  overflow: hidden;
}

.designer-right-panel :deep(.ant-tabs-content-holder) {
  height: calc(100% - 46px);
  overflow: auto;
}

.designer-right-panel :deep(.ant-tabs-tabpane) {
  height: 100%;
  padding: 16px;
}

.field-types-card {
  margin-top: 16px;
}

.field-types-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.field-type-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: grab;
  transition: all 0.3s;
}

.field-type-item:hover {
  border-color: #1890ff;
  background-color: #f6ffed;
}

.field-type-item:active {
  cursor: grabbing;
}

.field-type-icon {
  font-size: 20px;
  color: #1890ff;
  margin-bottom: 4px;
}

.field-type-label {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.65);
}

.preview-container {
  height: 100%;
  overflow: auto;
}

.settings-container {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
