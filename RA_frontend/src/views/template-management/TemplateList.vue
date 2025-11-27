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
        <a-col :span="6">
          <a-button @click="handleResetFilter">重置</a-button>
        </a-col>
      </a-row>
    </div>

    <!-- 批量操作按钮区域 -->
    <div class="batch-action-section">
      <a-space size="middle">
        <a-button
          :type="selectAllMode !== 'none' ? 'primary' : 'default'"
          size="middle"
          @click="handleSelectAll('all')"
        >
          全选所有
        </a-button>
        <a-button
          :type="selectAllMode === 'current' ? 'primary' : 'default'"
          size="middle"
          @click="handleSelectAll('current')"
        >
          全选当前页
        </a-button>
        <a-button
          type="primary"
          size="middle"
          :disabled="selectedTemplateIds.length === 0 && selectAllMode === 'none'"
          @click="handleExportFromMenu"
        >
          <ExportOutlined /> 批量导出
        </a-button>
        <a-button type="primary" size="middle" @click="handleImport">
          <ImportOutlined /> 批量导入
        </a-button>
      </a-space>
    </div>

    <!-- 模板列表 -->
    <a-card :loading="loading">
      <a-table
        :columns="columns"
        :data-source="templates"
        :pagination="paginationConfig"
        row-key="id"
        :row-selection="rowSelection"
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
          <a-select
            v-model:value="importHospital"
            placeholder="请选择医院"
          >
            <a-select-option v-for="hospital in hospitals" :key="hospital.id" :value="hospital.id">
              {{ hospital.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="上传文件" required>
          <a-upload
            v-model:file-list="importFileList"
            :max-count="1"
            accept=".json,.zip"
            :before-upload="handleFileUpload"
          >
            <a-button>
              <UploadOutlined />
              选择文件
            </a-button>
          </a-upload>
          <div class="upload-tip">支持 JSON 和 ZIP 格式的模板文件，ZIP文件可包含多个模板。导入时请选择目标医院。</div>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 批量导入结果弹窗 -->
    <a-modal
      v-model:open="importResultsVisible"
      title="批量导入结果"
      :footer="null"
      width="800px"
      class="import-results-modal"
    >
      <a-list
        :data-source="importResults"
        size="small"
        bordered
        class="import-results-list"
      >
        <template #renderItem="{ item }">
          <a-list-item>
            <a-list-item-meta>
              <template #avatar>
                <a-avatar :style="getAvatarStyle(item.success)">
                  <CheckCircleOutlined v-if="item.success" />
                  <CloseCircleOutlined v-else />
                </a-avatar>
              </template>
              <template #title>
                {{ item.templateName }}
              </template>
              <template #description>
                <div class="result-content">
                  <div class="hospital-name">导入至：{{ item.hospitalName }}</div>
                  <div class="result-status" :class="getStatusClass(item.success)">
                    {{ item.success ? '成功' : '失败' }}
                  </div>
                  <div v-if="item.error" class="error-message">
                    {{ item.error }}
                  </div>
                </div>
              </template>
            </a-list-item-meta>
          </a-list-item>
        </template>
      </a-list>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { message, Modal, Space } from 'ant-design-vue';
import {
  PlusOutlined,
  ExportOutlined,
  ImportOutlined,
  DownOutlined,
  UploadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons-vue';
import { useTemplateStore } from '../../store/templateStore';
import { storeToRefs } from 'pinia';
import TemplateDesigner from './TemplateDesigner.vue';
import type {
  ReportTemplate,
  TemplateExportData,
  BatchTemplateImportData,
} from '../../api/templateTypes';
import { templateService } from '../../api/templateService';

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
const importData = ref<TemplateExportData | BatchTemplateImportData | null>(null);
const importResultsVisible = ref(false);
const importResults = ref<Array<{
  templateName: string;
  hospitalName?: string;
  success: boolean;
  error?: string;
}>>([]);

// 导入结果分页配置
const importResultsPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
});

// 选择功能相关数据
const selectedTemplateIds = ref<number[]>([]);
const selectedRowKeys = ref<number[]>([]);
const currentPageSelectedRowKeys = ref<number[]>([]);
const selectAllMode = ref<'none' | 'current' | 'all'>('none');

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

// 表格选择配置
const rowSelection = computed(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: number[]) => {
    selectedRowKeys.value = keys;
    currentPageSelectedRowKeys.value = keys;

    // 更新全局选中状态
    updateSelectedTemplates();
  },
  onSelectAll: (
    selected: boolean,
    _selectedRows: ReportTemplate[],
    _changeRows: ReportTemplate[],
  ) => {
    if (selected) {
      selectAllMode.value = 'current';
      currentPageSelectedRowKeys.value = templates.value.map((t) => t.id);
      selectedRowKeys.value = [...currentPageSelectedRowKeys.value];
    } else {
      selectAllMode.value = 'none';
      currentPageSelectedRowKeys.value = [];
      selectedRowKeys.value = [];
    }
    updateSelectedTemplates();
  },
}));

// 更新选中的模板
const updateSelectedTemplates = () => {
  if (selectAllMode.value === 'all') {
    // 全选模式：选中所有模板
    selectedTemplateIds.value = [];
  } else if (selectAllMode.value === 'current') {
    // 当前页选中模式：只选中当前页的模板
    selectedTemplateIds.value = [...currentPageSelectedRowKeys.value];
  } else {
    // 手动选择模式
    selectedTemplateIds.value = [...selectedRowKeys.value];
  }
};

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

// 全选功能
const handleSelectAll = (mode: 'all' | 'current') => {
  if (mode === 'all') {
    selectAllMode.value = 'all';
    // 全选模式：当前页面的所有项目都要选中
    const currentPageIds = templates.value.map((t) => t.id);
    selectedRowKeys.value = currentPageIds;
    currentPageSelectedRowKeys.value = currentPageIds;
    message.info('已选择所有页面的模板');
  } else {
    selectAllMode.value = 'current';
    const currentPageIds = templates.value.map((t) => t.id);
    selectedRowKeys.value = currentPageIds;
    currentPageSelectedRowKeys.value = currentPageIds;
    message.info(`已选择当前页面的 ${currentPageIds.length} 个模板`);
  }
  updateSelectedTemplates();
};

// 取消选择
const handleClearSelection = () => {
  selectAllMode.value = 'none';
  selectedRowKeys.value = [];
  currentPageSelectedRowKeys.value = [];
  selectedTemplateIds.value = [];
  message.info('已取消选择');
};

// 菜单中的导出功能（带检查）
const handleExportFromMenu = async () => {
  // 检查是否有选中的模板
  if (selectedTemplateIds.value.length === 0 && selectAllMode.value === 'none') {
    message.warning('请先选择要导出的模板');
    return;
  }

  await handleExport();
};

// 修复的导出功能
const handleExport = async () => {
  try {
    // 确定要导出的模板ID列表
    let templateIdsToExport: number[] = [];

    if (selectAllMode.value === 'all') {
      // 全选模式：导出所有模板（需要获取所有模板ID）
      Modal.confirm({
        title: '批量导出确认',
        content: '当前选择的是所有页面的模板，这可能包含大量数据。确定要导出所有模板吗？',
        okText: '确定',
        cancelText: '取消',
        onOk: async () => {
          // 这里应该调用获取所有模板的API，目前简化处理
          const loading = message.loading('正在获取所有模板...', 0);
          try {
            // 获取所有模板（不分页）
            const allTemplatesResponse = await templateService.getTemplates({ pageSize: 99999 });
            templateIdsToExport = allTemplatesResponse.data.map((t) => t.id);
            await performExport(templateIdsToExport);
          } catch (error) {
            console.error('获取所有模板失败:', error);
            message.error('获取所有模板失败');
          } finally {
            loading();
          }
        },
      });
      return;
    } else {
      // 其他模式：使用当前选中的模板
      templateIdsToExport = selectedTemplateIds.value;
    }

    if (templateIdsToExport.length === 0) {
      message.warning('请选择要导出的模板');
      return;
    }

    await performExport(templateIdsToExport);
  } catch (error) {
    console.error('导出启动失败:', error);
    message.error('导出失败，请稍后重试');
  }
};

// 执行导出操作
const performExport = async (templateIds: number[]) => {
  const loading = message.loading('正在导出模板...', 0);

  try {
    if (templateIds.length === 1) {
      // 单个模板导出
      const templateId = templateIds[0]!;
      const exportData = await templateService.exportTemplate(templateId);

      // 生成文件名
      const template = templates.value.find((t) => t.id === templateId);
      const fileName = `${template?.templateName || 'template'}_${new Date().toISOString().slice(0, 10)}.json`;

      // 下载文件
      downloadJSON(exportData, fileName);

      message.success('模板导出成功');
    } else {
      // 批量模板导出
      const exportPromises = templateIds.map(async (id) => {
        const exportData = await templateService.exportTemplate(id);
        // 从当前页面或所有数据中查找模板信息
        const template = templates.value.find((t) => t.id === id);
        return {
          fileName: `${template?.templateName || 'template'}_${id}.json`,
          data: exportData,
        };
      });

      const exportResults = await Promise.all(exportPromises);

      if (exportResults.length === 1) {
        // 单个文件
        downloadJSON(exportResults[0]!.data, exportResults[0]!.fileName);
      } else {
        // 多个文件打包成ZIP
        await downloadMultipleFilesAsZip(exportResults);
      }

      message.success(`成功导出 ${exportResults.length} 个模板`);
    }
  } catch (error) {
    console.error('导出失败:', error);
    message.error('导出失败，请稍后重试');
  } finally {
    loading();
  }
};

// 下载JSON文件
const downloadJSON = (data: any, fileName: string) => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// 下载多个文件为ZIP
const downloadMultipleFilesAsZip = async (files: { fileName: string; data: any }[]) => {
  // 动态导入JSZip
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();

  // 添加文件到ZIP
  files.forEach((file) => {
    const jsonString = JSON.stringify(file.data, null, 2);
    zip.file(file.fileName, jsonString);
  });

  // 生成ZIP文件并下载
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(zipBlob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `templates_${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const handleImport = () => {
  importModalVisible.value = true;
  importHospital.value = undefined;
  importFileList.value = [];
  importData.value = null;
};

const handleFileUpload = async (file: File) => {
  try {
    if (file.type === 'application/zip' || file.name.endsWith('.zip')) {
      // 处理ZIP文件
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          // 动态导入JSZip
          const JSZip = (await import('jszip')).default;
          const zip = await JSZip.loadAsync(e.target?.result as ArrayBuffer);

          const templateList: TemplateExportData[] = [];
          let jsonFileCount = 0;

          // 遍历ZIP中的文件
          for (const [filename, fileData] of Object.entries(zip.files)) {
            if (filename.endsWith('.json')) {
              jsonFileCount++;
              const jsonContent = await fileData.async('string');
              const templateData = JSON.parse(jsonContent);

              // 验证模板数据格式
              if (templateData.template && templateData.templateFields) {
                templateList.push(templateData);
              }
            }
          }

          if (templateList.length > 0) {
            importData.value = {
              batch: true,
              templates: templateList,
            };
            message.success(`成功解析 ${templateList.length} 个模板文件`);
          } else {
            message.error('ZIP文件中未找到有效的模板文件');
            importFileList.value = [];
          }
        } catch (error) {
          console.error('ZIP文件解析失败:', error);
          message.error('ZIP文件解析失败，请上传有效的文件');
          importFileList.value = [];
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      // 处理JSON文件
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const templateData = JSON.parse(content);

          if (templateData.template && templateData.templateFields) {
            importData.value = templateData;
            message.success('文件解析成功');
          } else {
            message.error('文件格式错误，请上传有效的模板文件');
            importFileList.value = [];
          }
        } catch (error) {
          console.error('JSON文件解析失败:', error);
          message.error('文件格式错误，请上传有效的 JSON 文件');
          importFileList.value = [];
        }
      };
      reader.readAsText(file);
    }
  } catch (error) {
    console.error('文件处理失败:', error);
    message.error('文件处理失败，请重新选择文件');
    importFileList.value = [];
  }

  return false; // 阻止自动上传
};


const handleImportConfirm = async () => {
  if (!importData.value) {
    message.error('请上传有效的模板文件');
    return;
  }

  if (!importHospital.value) {
    message.error('请选择目标医院');
    return;
  }

  try {
    importLoading.value = true;

    if (importData.value.batch) {
      // 批量导入
      const templates = importData.value.templates;
      const results: Array<{
        templateName: string;
        hospitalName?: string;
        success: boolean;
        error?: string;
      }> = [];

      for (const templateData of templates) {
        try {
          // 优先使用模板中的医院信息，如果没有则使用用户选择的医院
          const targetHospitalId = templateData.template?.hospitalId || importHospital.value;
          const hospitalName = hospitals.value.find(h => h.id === targetHospitalId)?.name;

          await templateStore.importTemplate(targetHospitalId, templateData);

          results.push({
            templateName: templateData.template?.templateName || '未知模板',
            hospitalName,
            success: true,
          });
        } catch (error) {
          console.error(`导入模板失败 (${templateData.template?.templateName}):`, error);
          const hospitalName = hospitals.value.find(h => h.id === (templateData.template?.hospitalId || importHospital.value))?.name;

          // 处理错误信息：可能是标准Error对象，或者是API返回的{success: false, message: 'xxx'}结构
          let errorMessage = '导入失败';
          if (error && typeof error === 'object') {
            if ('message' in error) {
              errorMessage = String(error.message);
            } else if ('success' in error && 'message' in error) {
              errorMessage = String((error as any).message);
            }
          } else if (typeof error === 'string') {
            errorMessage = error;
          }

          results.push({
            templateName: templateData.template?.templateName || '未知模板',
            hospitalName,
            success: false,
            error: errorMessage,
          });
        }
      }

      // 显示导入结果
      importResults.value = results;
      importResultsVisible.value = true;
    } else {
      // 单个导入
      try {
        // 优先使用模板中的医院信息，如果没有则使用用户选择的医院
        const targetHospitalId = importData.value.template?.hospitalId || importHospital.value;
        const hospitalName = hospitals.value.find(h => h.id === targetHospitalId)?.name;

        if (!targetHospitalId) {
          throw new Error('模板缺少医院信息');
        }

        await templateStore.importTemplate(targetHospitalId, importData.value);
        message.success('模板导入成功');
      } catch (error) {
        console.error('导入模板失败:', error);

        // 处理错误信息：可能是标准Error对象，或者是API返回的{success: false, message: 'xxx'}结构
        let errorMessage = '导入模板失败';
        if (error && typeof error === 'object') {
          if ('message' in error) {
            errorMessage = String(error.message);
          } else if ('success' in error && 'message' in error) {
            errorMessage = String((error as any).message);
          }
        } else if (typeof error === 'string') {
          errorMessage = error;
        }

        message.error(errorMessage);
      }
    }

    importModalVisible.value = false;
    fetchTemplates();
  } catch (err) {
    console.error('导入模板失败:', err);
    message.error(err instanceof Error ? err.message : '导入模板失败');
  } finally {
    importLoading.value = false;
  }
};

const handleImportCancel = () => {
  importModalVisible.value = false;
};

// 工具函数：获取头像样式
const getAvatarStyle = (success: boolean) => {
  return {
    backgroundColor: success ? '#f6ffed' : '#fff2f0',
    color: success ? '#52c41a' : '#ff4d4f',
  };
};

// 工具函数：获取状态样式
const getStatusClass = (success: boolean) => {
  return success ? 'status-success' : 'status-error';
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
      templateFields:
        template.templateFields?.map((field) => ({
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
      templateFields:
        template.templateFields?.map((field) => ({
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

// 监听模板数据变化，保持选中状态
watch(
  templates,
  (newTemplates) => {
    // 如果是全选模式，当前页面的所有项目都要选中
    if (selectAllMode.value === 'all') {
      const currentPageIds = newTemplates.map((t) => t.id);
      selectedRowKeys.value = currentPageIds;
      currentPageSelectedRowKeys.value = currentPageIds;
    } else if (selectAllMode.value === 'current') {
      // 当前页全选模式，自动选中新页面的所有模板
      const currentPageIds = newTemplates.map((t) => t.id);
      selectedRowKeys.value = currentPageIds;
      currentPageSelectedRowKeys.value = currentPageIds;
    } else {
      // 手动选择模式，只保留当前页面存在的选中项
      const currentPageIds = newTemplates.map((t) => t.id);
      selectedRowKeys.value = selectedRowKeys.value.filter((id) => currentPageIds.includes(id));
      currentPageSelectedRowKeys.value = [...selectedRowKeys.value];
    }
    updateSelectedTemplates();
  },
  { immediate: true },
);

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
  margin-bottom: 16px;
  padding: 16px;
  background: #fafafa;
  border-radius: 6px;
}

.batch-action-section {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px;
  background: #f0f2f5;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
}


.upload-tip {
  color: rgba(0, 0, 0, 0.45);
  font-size: 12px;
  margin-top: 4px;
}

.status-success {
  color: #52c41a;
  font-weight: 500;
}

.status-error {
  color: #ff4d4f;
  font-weight: 500;
}

.hospital-info {
  margin-top: 8px;
}

.batch-hospital-info,
.single-hospital-info {
  margin-top: 4px;
  padding: 8px;
  background: #f6f8fa;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 12px;
  color: #595959;
}
</style>
