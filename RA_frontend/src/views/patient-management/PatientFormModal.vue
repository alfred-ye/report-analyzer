<template>
  <a-modal
    :open="modalVisible"
    :title="isEdit ? '编辑患者' : '新增患者'"
    width="600px"
    :confirm-loading="loading"
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
      <a-form-item label="患者姓名" name="name">
        <a-input v-model:value="formData.name" placeholder="请输入患者姓名" :maxlength="50" />
      </a-form-item>

      <a-form-item label="病历号" name="medicalRecordNumber">
        <a-input
          v-model:value="formData.medicalRecordNumber"
          placeholder="请输入病历号"
          :maxlength="50"
        />
      </a-form-item>

      <a-form-item label="主要问题" name="primaryIssue">
        <a-textarea
          v-model:value="formData.primaryIssue"
          placeholder="请输入主要问题（可选）"
          :rows="4"
          :maxlength="500"
          show-count
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';
import { message, type FormInstance } from 'ant-design-vue';
import { usePatientStore } from '../../store/patientStore';
import type { Patient, CreatePatientRequest, UpdatePatientRequest } from '../../api/patientTypes';

// Props
interface Props {
  visible: boolean;
  patient?: Patient | null;
}

const props = withDefaults(defineProps<Props>(), {
  patient: null,
});

// Emits
const emit = defineEmits<{
  'update:visible': [value: boolean];
  success: [];
  cancel: [];
}>();

// Store
const patientStore = usePatientStore();

// 响应式数据
const formRef = ref<FormInstance>();
const loading = ref(false);

// 表单数据
const formData = reactive<CreatePatientRequest & { id?: number }>({
  name: '',
  medicalRecordNumber: '',
  primaryIssue: '',
});

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入患者姓名', trigger: 'blur' },
    { min: 2, max: 50, message: '姓名长度应在2-50个字符之间', trigger: 'blur' },
  ],
  medicalRecordNumber: [
    { required: true, message: '请输入病历号', trigger: 'blur' },
    { min: 2, max: 50, message: '病历号长度应在2-50个字符之间', trigger: 'blur' },
  ],
  primaryIssue: [{ max: 500, message: '主要问题描述不能超过500个字符', trigger: 'blur' }],
};

// 计算属性
const isEdit = computed(() => !!props.patient);
const modalVisible = computed({
  get: () => props.visible,
  set: (value: boolean) => emit('update:visible', value),
});

// 监听props变化，更新表单数据
watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      resetForm();
      if (props.patient) {
        // 编辑模式，填充表单数据
        formData.id = props.patient.id;
        formData.name = props.patient.name;
        formData.medicalRecordNumber = props.patient.medicalRecordNumber;
        formData.primaryIssue = props.patient.primaryIssue || '';
      }
    }
  },
);

// 方法
const resetForm = () => {
  formData.id = undefined;
  formData.name = '';
  formData.medicalRecordNumber = '';
  formData.primaryIssue = '';
  if (formRef.value) {
    formRef.value.resetFields();
  }
};

const handleSubmit = async () => {
  try {
    await formRef.value?.validate();
    loading.value = true;

    if (isEdit.value && formData.id) {
      // 编辑模式
      const updateData: UpdatePatientRequest = {
        name: formData.name,
        medicalRecordNumber: formData.medicalRecordNumber,
        primaryIssue: formData.primaryIssue || undefined,
      };
      await patientStore.editPatient(formData.id, updateData);
      message.success('更新患者成功');
    } else {
      // 新增模式
      const createData: CreatePatientRequest = {
        name: formData.name,
        medicalRecordNumber: formData.medicalRecordNumber,
        primaryIssue: formData.primaryIssue || undefined,
      };
      await patientStore.addPatient(createData);
      message.success('创建患者成功');
    }

    emit('success');
  } catch (error) {
    console.error('保存患者失败:', error);
    message.error(isEdit.value ? '更新患者失败' : '创建患者失败');
  } finally {
    loading.value = false;
  }
};

const handleCancel = () => {
  emit('cancel');
};
</script>
