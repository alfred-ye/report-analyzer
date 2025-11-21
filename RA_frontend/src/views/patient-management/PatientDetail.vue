<template>
  <div class="patient-detail-container">
    <div class="page-header">
      <a-button type="text" @click="goBack">
        <template #icon>
          <ArrowLeftOutlined />
        </template>
        返回
      </a-button>
      <h1>患者详情</h1>
      <div class="actions">
        <a-button type="primary" @click="showEditModal">
          <template #icon>
            <EditOutlined />
          </template>
          编辑
        </a-button>
        <a-button danger @click="confirmDelete">
          <template #icon>
            <DeleteOutlined />
          </template>
          删除
        </a-button>
      </div>
    </div>

    <a-spin :spinning="loading">
      <div class="patient-detail-content" v-if="currentPatient">
        <a-card title="基本信息" class="info-card">
          <a-descriptions :column="2" bordered>
            <a-descriptions-item label="患者ID">
              {{ currentPatient.id }}
            </a-descriptions-item>
            <a-descriptions-item label="患者姓名">
              {{ currentPatient.name }}
            </a-descriptions-item>
            <a-descriptions-item label="病历号">
              {{ currentPatient.medicalRecordNumber }}
            </a-descriptions-item>
            <a-descriptions-item label="创建时间">
              {{ formatDate(currentPatient.createdAt) }}
            </a-descriptions-item>
            <a-descriptions-item label="更新时间">
              {{ formatDate(currentPatient.updatedAt) }}
            </a-descriptions-item>
            <a-descriptions-item label="主要问题" :span="2" v-if="currentPatient.primaryIssue">
              {{ currentPatient.primaryIssue }}
            </a-descriptions-item>
            <a-descriptions-item label="主要问题" :span="2" v-else>
              <span class="empty-text">暂无记录</span>
            </a-descriptions-item>
          </a-descriptions>
        </a-card>

        <!-- 这里可以添加更多卡片，如报告记录等 -->
        <a-card title="报告记录" class="info-card">
          <a-empty description="暂无报告记录" />
        </a-card>
      </div>

      <a-empty v-else-if="!loading" description="患者不存在或已被删除" />
    </a-spin>

    <!-- 编辑患者模态框 -->
    <PatientFormModal
      v-model:visible="editModalVisible"
      :patient="currentPatient"
      @success="handleEditSuccess"
      @cancel="handleEditCancel"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { message, Modal } from 'ant-design-vue';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons-vue';
import { usePatientStore } from '../../store/patientStore';
import { formatDate } from '@/utils/dateUtils';
import PatientFormModal from './PatientFormModal.vue';

const route = useRoute();
const router = useRouter();
const patientStore = usePatientStore();

// 响应式数据
const editModalVisible = ref(false);

// 计算属性
const loading = computed(() => patientStore.loading);
const currentPatient = computed(() => {
  // 确保当前患者ID与路由参数一致
  if (patientStore.currentPatient && patientStore.currentPatient.id === patientId.value) {
    return patientStore.currentPatient;
  }
  return null;
});
const patientId = computed(() => Number(route.params.id));

// 方法
const fetchPatient = async () => {
  if (!patientId.value) {
    message.error('无效的患者ID');
    goBack();
    return;
  }

  // 先清除当前患者数据，避免显示缓存数据
  patientStore.clearCurrentPatient();

  try {
    await patientStore.fetchPatient(patientId.value);
  } catch (error) {
    console.error('获取患者详情失败:', error);
    message.error('获取患者详情失败');
    goBack();
  }
};

const goBack = () => {
  router.push('/patients');
};

const showEditModal = () => {
  editModalVisible.value = true;
};

const handleEditSuccess = () => {
  editModalVisible.value = false;
  fetchPatient(); // 重新获取患者数据
};

const handleEditCancel = () => {
  editModalVisible.value = false;
};

const confirmDelete = () => {
  if (!currentPatient.value) return;

  Modal.confirm({
    title: '确认删除',
    content: `确定要删除患者 "${currentPatient.value.name}" 吗？此操作不可恢复。`,
    okText: '确定',
    cancelText: '取消',
    onOk: handleDelete,
  });
};

const handleDelete = async () => {
  if (!currentPatient.value) return;

  try {
    await patientStore.removePatient(currentPatient.value.id);
    message.success('删除患者成功');
    goBack();
  } catch (error) {
    console.error('删除患者失败:', error);
    message.error('删除患者失败');
  }
};

// 监听路由参数变化
watch(
  () => route.params.id,
  (newId, oldId) => {
    // 如果ID发生变化，重新获取数据
    if (newId && newId !== oldId) {
      fetchPatient();
    }
  },
  { immediate: false },
);

// 生命周期
onMounted(() => {
  fetchPatient();
});
</script>

<style scoped>
.patient-detail-container {
  padding: 24px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  flex: 1;
}

.actions {
  display: flex;
  gap: 8px;
}

.patient-detail-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.info-card {
  margin-bottom: 24px;
}

.empty-text {
  color: rgba(0, 0, 0, 0.25);
}
</style>
