<template>
  <div class="patient-list-container">
    <div class="page-header">
      <h1>患者管理</h1>
      <a-button type="primary" @click="showCreateModal">
        <template #icon>
          <PlusOutlined />
        </template>
        新增患者
      </a-button>
    </div>

    <div class="search-section">
      <a-input-search
        v-model:value="searchText"
        placeholder="搜索患者姓名或病历号"
        style="width: 300px"
        @search="handleSearch"
        allow-clear
      />
    </div>

    <div class="patient-grid" v-if="!loading && patients.length > 0">
      <a-card
        v-for="patient in patients"
        :key="patient.id"
        class="patient-card"
        :hoverable="true"
        @click="viewPatient(patient.id)"
      >
        <template #title>
          <div class="patient-title">
            {{ patient.name }}
          </div>
        </template>
        <template #extra>
          <a-dropdown>
            <template #overlay>
              <a-menu>
                <a-menu-item key="edit" @click.stop="editPatient(patient)">
                  <EditOutlined /> 编辑
                </a-menu-item>
                <a-menu-item key="delete" @click.stop="confirmDelete(patient)">
                  <DeleteOutlined /> 删除
                </a-menu-item>
              </a-menu>
            </template>
            <a-button type="text" size="small" @click.stop>
              <MoreOutlined />
            </a-button>
          </a-dropdown>
        </template>

        <div class="patient-info">
          <div class="info-item">
            <span class="label">病历号:</span>
            <span class="value">{{ patient.medicalRecordNumber }}</span>
          </div>
          <div class="info-item" v-if="patient.primaryIssue">
            <span class="label">主要问题:</span>
            <span class="value">{{ patient.primaryIssue }}</span>
          </div>
          <div class="info-item">
            <span class="label">创建时间:</span>
            <span class="value">{{ formatDate(patient.createdAt) }}</span>
          </div>
        </div>
      </a-card>
    </div>

    <a-empty v-if="!loading && patients.length === 0" description="暂无患者数据" />

    <div class="loading-container" v-if="loading">
      <a-spin size="large" />
    </div>

    <div class="pagination-container" v-if="pagination.total > 0">
      <a-pagination
        v-model:current="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :show-quick-jumper="true"
        :show-total="(total: number) => `共 ${total} 条记录`"
        @change="handlePageChange"
        @show-size-change="handlePageSizeChange"
      />
    </div>

    <!-- 创建/编辑患者模态框 -->
    <PatientFormModal
      v-model:visible="formModalVisible"
      :patient="editingPatient"
      @success="handleFormSuccess"
      @cancel="handleFormCancel"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { message, Modal } from 'ant-design-vue';
import { PlusOutlined, EditOutlined, DeleteOutlined, MoreOutlined } from '@ant-design/icons-vue';
import { usePatientStore } from '../../store/patientStore';
import { storeToRefs } from 'pinia';
import { formatDate } from '@/utils/dateUtils';
import PatientFormModal from './PatientFormModal.vue';
import type { Patient } from '../../api/patientTypes';

const router = useRouter();
const patientStore = usePatientStore();

// 响应式数据
const searchText = ref('');
const formModalVisible = ref(false);
const editingPatient = ref<Patient | null>(null);

// 使用 storeToRefs 保持响应性
const { patients, loading, pagination } = storeToRefs(patientStore);

// 方法
const fetchPatients = () => {
  patientStore.fetchPatients({
    page: pagination.value.page,
    pageSize: pagination.value.pageSize,
    search: searchText.value || undefined,
  });
};

const handleSearch = () => {
  pagination.value.page = 1;
  fetchPatients();
};

const handlePageChange = (page: number, pageSize: number) => {
  pagination.value.page = page;
  pagination.value.pageSize = pageSize;
  fetchPatients();
};

const handlePageSizeChange = (_current: number, size: number) => {
  pagination.value.page = 1;
  pagination.value.pageSize = size;
  fetchPatients();
};

const viewPatient = (id: number) => {
  router.push(`/patients/${id}`);
};

const showCreateModal = () => {
  editingPatient.value = null;
  formModalVisible.value = true;
};

const editPatient = (patient: Patient) => {
  editingPatient.value = patient;
  formModalVisible.value = true;
};

const confirmDelete = (patient: Patient) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除患者 "${patient.name}" 吗？此操作不可恢复。`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      handleDelete(patient.id);
    },
  });
};

const handleDelete = async (id: number) => {
  try {
    await patientStore.removePatient(id);
    message.success('删除患者成功');
    fetchPatients();
  } catch (err) {
    console.error('删除患者失败:', err);
    message.error('删除患者失败');
  }
};

const handleFormSuccess = () => {
  formModalVisible.value = false;
  editingPatient.value = null;
  fetchPatients();
};

const handleFormCancel = () => {
  formModalVisible.value = false;
  editingPatient.value = null;
};

// 生命周期
onMounted(() => {
  fetchPatients();
});
</script>

<style scoped>
.patient-list-container {
  padding: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.search-section {
  margin-bottom: 24px;
}

.patient-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.patient-card {
  cursor: pointer;
}

.patient-title {
  font-weight: 600;
  font-size: 16px;
}

.patient-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-item {
  display: flex;
  justify-content: space-between;
}

.label {
  color: rgba(0, 0, 0, 0.45);
  font-size: 14px;
}

.value {
  font-weight: 500;
  font-size: 14px;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}
</style>
