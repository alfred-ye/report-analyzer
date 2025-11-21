<template>
  <div class="template-list-container">
    <div class="page-header">
      <h1>模板管理</h1>
      <a-button type="primary" @click="showCreateModal">
        <template #icon>
          <PlusOutlined />
        </template>
        新建模板
      </a-button>
    </div>

    <!-- 搜索和筛选区域 -->
    <div class="filter-section">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-input-search
            v-model:value="searchText"
            placeholder="搜索模板名称或报告类型"
            @search="handleSearch"
            allow-clear
          />
        </a-col>
        <a-col :span="4">
          <a-select
            v-model:value="filterHospital"
            placeholder="选择医院"
            style="width: 100%"
            allow-clear
            @change="handleFilterChange"
          >
            <a-select-option v-for="hospital in hospitals" :key="hospital.id" :value="hospital.id">
              {{ hospital.name }}
            </a-select-option>
          </a-select>
        </a-col>
        <a-col :span="4">
          <a-select
            v-model:value="filterType"
            placeholder="模板类型"
            style="width: 100%"
            allow-clear
            @change="handleFilterChange"
          >
            <a-select-option value="form">表单模板</a-select-option>
            <a-select-option value="pdf">PDF模板</a-select-option>
          </a-select>
        </a-col>
        <a-col :span="4">
          <a-select
            v-model:value="filterStatus"
            placeholder="状态"
            style="width: 100%"
            allow-clear
            @change="handleFilterChange"
          >
            <a-select-option :value="true">启用</a-select-option>
            <a-select-option :value="false">禁用</a-select-option>
          </a-select>
        </a-col>
        <a-col :span="4">
          <a-button @click="handleResetFilter">重置</a-button>
        </a-col>
        <a-col :span="2">
          <a-dropdown>
            <template #overlay>
              <a-menu>
                <a-menu-item key="export" @click="handleExport">
                  <ExportOutlined /> 批量导出
                </a-menu-item>
                <a-menu-item key="import" @click="handleImport">
                  <ImportOutlined /> 批量导入
                </a-menu-item>
              </a-menu>
            </template>
            <a-button> 更多 <DownOutlined /> </a-button>
          </a-dropdown>
        </a-col>
      </a-row>
    </div>

    <!-- 模板列表 -->
    <a-card :loading="loading">
      <a-table
        :columns="columns"
        :data-source="templates"
        :pagination="paginationConfig"
        row-key="id"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'templateName'">
            <a @click="viewTemplate(record.id)">{{ record.templateName }}</a>
          </template>
          <template v-if="column.key === 'hospital'">
            <span>{{ getHospitalName(record.hospitalId) }}</span>
          </template>
          <template v-if="column.key === 'templateType'">
            <a-tag :color="record.templateType === 'form' ? 'blue' : 'green'">
              {{ record.templateType === 'form' ? '表单模板' : 'PDF模板' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'isActive'">
            <a-tag :color="record.isActive ? 'success' : 'default'">
              {{ record.isActive ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'actions'">
            <a-space>
              <a-button type="link" size="small" @click="viewTemplate(record.id)"> 查看 </a-button>
              <a-button type="link" size="small" @click="editTemplate(record)"> 编辑 </a-button>
              <a-button type="link" size="small" @click="handleExportTemplate(record)">
                导出
              </a-button>
              <a-dropdown>
                <template #overlay>
                  <a-menu>
                    <a-menu-item
                      v-if="record.isActive"
                      key="disable"
                      @click="handleDisableTemplate(record)"
                    >
                      禁用
                    </a-menu-item>
                    <a-menu-item v-else key="enable" @click="handleEnableTemplate(record)">
                      启用
                    </a-menu-item>
                    <a-menu-item key="delete" @click="confirmDelete(record)"> 删除 </a-menu-item>
                  </a-menu>
                </template>
                <a-button type="link" size="small"> 更多 <DownOutlined /> </a-button>
              </a-dropdown>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 创建/编辑模板模态框 -->
    <TemplateDesigner
      v-model:visible="designerVisible"
      :template="editingTemplate"
      :hospitals="hospitals"
      @success="handleDesignerSuccess"
      @cancel="handleDesignerCancel"
    />

    <!-- 导入模态框 -->
    <a-modal
      v-model:open="importModalVisible"
      title="导入模板"
      :confirm-loading="importLoading"
      @ok="handleImportConfirm"
      @cancel="handleImportCancel"
    >
      <a-form layout="vertical">
        <a-form-item label="选择医院" required>
          <a-select v-model:value="importHospital" placeholder="请选择医院">
            <a-select-option v-for="hospital in hospitals" :key="hospital.id" :value="hospital.id">
              {{ hospital.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="上传文件" required>
          <a-upload
            v-model:file-list="importFileList"
            :max-count="1"
            accept=".json"
            :before-upload="handleFileUpload"
          >
            <a-button>
              <UploadOutlined />
              选择文件
            </a-button>
          </a-upload>
          <div class="upload-tip">支持 JSON 格式的模板文件</div>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { message, Modal } from 'ant-design-vue';
import {
  PlusOutlined,
  ExportOutlined,
  ImportOutlined,
  DownOutlined,
  UploadOutlined,
} from '@ant-design/icons-vue';
import { useTemplateStore } from '../../store/templateStore';
import { storeToRefs } from 'pinia';
import TemplateDesigner from './TemplateDesigner.vue';
import type { ReportTemplate, TemplateExportData } from '../../api/templateTypes';

const router = useRouter();
const templateStore = useTemplateStore();

// 响应式数据
const searchText = ref('');
const filterHospital = ref<number | undefined>();
const filterType = ref<'form' | 'pdf' | undefined>();
const filterStatus = ref<boolean | undefined>();
const designerVisible = ref(false);
const editingTemplate = ref<ReportTemplate | null>(null);
const importModalVisible = ref(false);
const importHospital = ref<number>();
const importFileList = ref<File[]>([]);
const importLoading = ref(false);
const importData = ref<TemplateExportData | null>(null);

// 使用 storeToRefs 保持响应性
const { templates, hospitals, loading, templatePagination } = storeToRefs(templateStore);

// 表格列配置
const columns = [
  {
    title: '模板名称',
    key: 'templateName',
    width: 200,
  },
  {
    title: '医院',
    key: 'hospital',
    width: 150,
  },
  {
    title: '报告类型',
    dataIndex: 'reportType',
    key: 'reportType',
    width: 150,
  },
  {
    title: '模板类型',
    key: 'templateType',
    width: 100,
  },
  {
    title: '字段数量',
    key: 'fieldCount',
    width: 100,
    customRender: ({ record }: { record: ReportTemplate }) => {
      return record.templateFields?.length || 0;
    },
  },
  {
    title: '状态',
    key: 'isActive',
    width: 80,
  },
  {
    title: '创建时间',
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 150,
    customRender: ({ text }: { text: string }) => {
      return new Date(text).toLocaleDateString();
    },
  },
  {
    title: '操作',
    key: 'actions',
    width: 200,
  },
];

// 分页配置
const paginationConfig = computed(() => ({
  current: templatePagination.value.page,
  pageSize: templatePagination.value.pageSize,
  total: templatePagination.value.total,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条记录`,
}));

// 方法
const fetchTemplates = () => {
  templateStore.fetchTemplates({
    hospitalId: filterHospital.value,
    templateType: filterType.value,
    isActive: filterStatus.value,
    search: searchText.value || undefined,
    page: templatePagination.value.page,
    pageSize: templatePagination.value.pageSize,
  });
};

const fetchHospitals = () => {
  templateStore.fetchHospitals();
};

const handleSearch = () => {
  templatePagination.value.page = 1;
  fetchTemplates();
};

const handleFilterChange = () => {
  templatePagination.value.page = 1;
  fetchTemplates();
};

const handleResetFilter = () => {
  searchText.value = '';
  filterHospital.value = undefined;
  filterType.value = undefined;
  filterStatus.value = undefined;
  templatePagination.value.page = 1;
  fetchTemplates();
};

const handleTableChange = (pagination: { current: number; pageSize: number }) => {
  templatePagination.value.page = pagination.current;
  templatePagination.value.pageSize = pagination.pageSize;
  fetchTemplates();
};

const getHospitalName = (hospitalId: number) => {
  const hospital = hospitals.value.find((h) => h.id === hospitalId);
  return hospital?.name || '未知医院';
};

const viewTemplate = (id: number) => {
  router.push(`/templates/${id}`);
};

const showCreateModal = () => {
  // 检查是否有医院数据
  if (!hospitals.value || hospitals.value.length === 0) {
    message.warning('暂无医院数据，请先新增医院');
    router.push('/hospitals');
    return;
  }

  editingTemplate.value = null;
  designerVisible.value = true;
};

const editTemplate = (template: ReportTemplate) => {
  editingTemplate.value = template;
  designerVisible.value = true;
};

const handleDesignerSuccess = () => {
  designerVisible.value = false;
  editingTemplate.value = null;
  fetchTemplates();
};

const handleDesignerCancel = () => {
  designerVisible.value = false;
  editingTemplate.value = null;
};

const handleExport = () => {
  // 批量导出逻辑
  message.info('批量导出功能开发中...');
};

const handleImport = () => {
  importModalVisible.value = true;
  importHospital.value = undefined;
  importFileList.value = [];
  importData.value = null;
};

const handleFileUpload = (file: File) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const content = e.target?.result as string;
      importData.value = JSON.parse(content);
      message.success('文件解析成功');
    } catch {
      message.error('文件格式错误，请上传有效的 JSON 文件');
      importFileList.value = [];
    }
  };
  reader.readAsText(file);
  return false; // 阻止自动上传
};

const handleImportConfirm = async () => {
  if (!importHospital.value) {
    message.error('请选择医院');
    return;
  }

  if (!importData.value) {
    message.error('请上传有效的模板文件');
    return;
  }

  try {
    importLoading.value = true;
    await templateStore.importTemplate(importHospital.value, importData.value);
    message.success('模板导入成功');
    importModalVisible.value = false;
    fetchTemplates();
  } catch (err) {
    console.error('导入模板失败:', err);
    message.error('导入模板失败');
  } finally {
    importLoading.value = false;
  }
};

const handleImportCancel = () => {
  importModalVisible.value = false;
};

const handleExportTemplate = async (template: ReportTemplate) => {
  try {
    const exportData = await templateStore.exportTemplate(template.id);

    // 创建下载链接
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${template.templateName}_${new Date().getTime()}.json`;
    link.click();
    URL.revokeObjectURL(url);

    message.success('模板导出成功');
  } catch (error) {
    console.error('导出模板失败:', error);
    message.error('导出模板失败');
  }
};

const handleDisableTemplate = async (template: ReportTemplate) => {
  try {
    const updateData = {
      ...template,
      isActive: false,
      templateFields: template.templateFields?.map(field => ({
        ...field,
        formOptions: field.formOptions ? JSON.parse(field.formOptions) : undefined,
        conditionRule: field.conditionRule ? JSON.parse(field.conditionRule) : undefined,
      })) || [],
    };
    await templateStore.editTemplate(template.id, updateData);
    message.success('模板已禁用');
    fetchTemplates();
  } catch (error) {
    console.error('禁用模板失败:', error);
    message.error('禁用模板失败');
  }
};

const handleEnableTemplate = async (template: ReportTemplate) => {
  try {
    const updateData = {
      ...template,
      isActive: true,
      templateFields: template.templateFields?.map(field => ({
        ...field,
        formOptions: field.formOptions ? JSON.parse(field.formOptions) : undefined,
        conditionRule: field.conditionRule ? JSON.parse(field.conditionRule) : undefined,
      })) || [],
    };
    await templateStore.editTemplate(template.id, updateData);
    message.success('模板已启用');
    fetchTemplates();
  } catch (error) {
    console.error('启用模板失败:', error);
    message.error('启用模板失败');
  }
};

const confirmDelete = (template: ReportTemplate) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除模板 "${template.templateName}" 吗？此操作不可恢复。`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      handleDelete(template.id);
    },
  });
};

const handleDelete = async (id: number) => {
  try {
    await templateStore.removeTemplate(id);
    message.success('删除模板成功');
    fetchTemplates();
  } catch (error) {
    console.error('删除模板失败:', error);
    message.error('删除模板失败');
  }
};

// 生命周期
onMounted(() => {
  fetchHospitals();
  fetchTemplates();
});
</script>

<style scoped>
.template-list-container {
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

.filter-section {
  margin-bottom: 24px;
  padding: 16px;
  background: #fafafa;
  border-radius: 6px;
}

.upload-tip {
  color: rgba(0, 0, 0, 0.45);
  font-size: 12px;
  margin-top: 4px;
}
</style>
