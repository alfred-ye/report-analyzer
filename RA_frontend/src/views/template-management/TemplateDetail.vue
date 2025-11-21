<template>
  <div class="template-detail-container">
    <div class="page-header">
      <a-button type="text" @click="goBack">
        <template #icon>
          <ArrowLeftOutlined />
        </template>
        返回
      </a-button>
      <h1>模板详情</h1>
      <div class="actions">
        <a-button type="primary" @click="editTemplate">
          <template #icon>
            <EditOutlined />
          </template>
          编辑
        </a-button>
        <a-button @click="handleExport">
          <template #icon>
            <ExportOutlined />
          </template>
          导出
        </a-button>
        <a-button
          :type="currentTemplate?.isActive ? 'default' : 'primary'"
          @click="toggleTemplateStatus"
        >
          {{ currentTemplate?.isActive ? '禁用' : '启用' }}
        </a-button>
        <a-button danger @click="confirmDelete">
          <template #icon>
            <DeleteOutlined />
          </template>
          删除
        </a-button>
      </div>
    </div>

    <a-spin :spinning="templateStore.loading">
      <div v-if="currentTemplate" class="template-detail-content">
        <!-- 基本信息 -->
        <a-card title="基本信息" class="info-card">
          <a-descriptions :column="2" bordered>
            <a-descriptions-item label="模板ID">
              {{ currentTemplate.id }}
            </a-descriptions-item>
            <a-descriptions-item label="模板名称">
              {{ currentTemplate.templateName }}
            </a-descriptions-item>
            <a-descriptions-item label="所属医院">
              {{ getHospitalName(currentTemplate.hospitalId) }}
            </a-descriptions-item>
            <a-descriptions-item label="报告类型">
              {{ currentTemplate.reportType }}
            </a-descriptions-item>
            <a-descriptions-item label="模板类型">
              <a-tag :color="currentTemplate.templateType === 'form' ? 'blue' : 'green'">
                {{ currentTemplate.templateType === 'form' ? '表单模板' : 'PDF模板' }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="状态">
              <a-tag :color="currentTemplate.isActive ? 'success' : 'default'">
                {{ currentTemplate.isActive ? '启用' : '禁用' }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="字段数量">
              {{ currentTemplate.templateFields?.length || 0 }} 个
            </a-descriptions-item>
            <a-descriptions-item label="创建时间">
              {{ formatDate(currentTemplate.createdAt) }}
            </a-descriptions-item>
            <a-descriptions-item label="更新时间">
              {{ formatDate(currentTemplate.updatedAt || currentTemplate.createdAt) }}
            </a-descriptions-item>
            <a-descriptions-item label="描述" :span="2" v-if="currentTemplate.description">
              {{ currentTemplate.description }}
            </a-descriptions-item>
            <a-descriptions-item label="描述" :span="2" v-else>
              <span class="empty-text">暂无描述</span>
            </a-descriptions-item>
          </a-descriptions>
        </a-card>

        <!-- 模板字段 -->
        <a-card title="模板字段" class="fields-card">
          <template #extra>
            <a-tabs v-model:activeKey="activeTab" size="small">
              <a-tab-pane key="preview" tab="表单预览" />
              <a-tab-pane key="structure" tab="字段结构" />
            </a-tabs>
          </template>

          <!-- 表单预览 -->
          <div v-if="activeTab === 'preview'" class="preview-section">
            <TemplatePreview
              :fields="templateFields.map(convertField)"
              :readonly="true"
            />
          </div>

          <!-- 字段结构 -->
          <div v-else class="structure-section">
            <a-collapse v-model:activeKey="activeSectionKeys">
              <a-collapse-panel key="header" header="页眉字段">
                <FieldList :fields="headerFields.map(convertField)" @edit="handleEditField" readonly />
              </a-collapse-panel>
              <a-collapse-panel key="body" header="表主体字段">
                <FieldList :fields="bodyFields.map(convertField)" @edit="handleEditField" readonly />
              </a-collapse-panel>
              <a-collapse-panel key="footer" header="页脚字段">
                <FieldList :fields="footerFields.map(convertField)" @edit="handleEditField" readonly />
              </a-collapse-panel>
            </a-collapse>
          </div>
        </a-card>

        <!-- 使用统计 -->
        <a-card title="使用统计" class="stats-card">
          <a-row :gutter="16">
            <a-col :span="6">
              <a-statistic title="创建的报告数" :value="0">
                <template #prefix>
                  <FileTextOutlined />
                </template>
              </a-statistic>
            </a-col>
            <a-col :span="6">
              <a-statistic title="最近使用时间" :value="'--'">
                <template #prefix>
                  <ClockCircleOutlined />
                </template>
              </a-statistic>
            </a-col>
            <a-col :span="6">
              <a-statistic title="使用频率" :value="0" suffix="次/月">
                <template #prefix>
                  <BarChartOutlined />
                </template>
              </a-statistic>
            </a-col>
            <a-col :span="6">
              <a-statistic
                title="评分"
                :value="0"
                :precision="1"
                suffix="/5.0"
              >
                <template #prefix>
                  <StarOutlined />
                </template>
              </a-statistic>
            </a-col>
          </a-row>
        </a-card>
      </div>

      <a-empty v-else-if="!templateStore.loading" description="模板不存在或已被删除" />
    </a-spin>

    <!-- 编辑模板模态框 -->
    <TemplateDesigner
      v-model:visible="editModalVisible"
      :template="currentTemplate"
      :hospitals="templateStore.hospitals"
      @success="handleEditSuccess"
      @cancel="handleEditCancel"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { message, Modal } from 'ant-design-vue';
import {
  ArrowLeftOutlined,
  EditOutlined,
  ExportOutlined,
  DeleteOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  BarChartOutlined,
  StarOutlined,
} from '@ant-design/icons-vue';
import { useTemplateStore } from '../../store/templateStore';
import { formatDate } from '@/utils/dateUtils';
import TemplateDesigner from './TemplateDesigner.vue';
import TemplatePreview from './components/template/TemplatePreview.vue';
import FieldList from './components/template/FieldList.vue';
import type { TemplateFieldFormData } from '../../api/templateTypes';

const route = useRoute();
const router = useRouter();
const templateStore = useTemplateStore();

// 响应式数据
const editModalVisible = ref(false);
const activeTab = ref('preview');
const activeSectionKeys = ref(['header', 'body', 'footer']);

// 计算属性
const templateId = computed(() => Number(route.params.id));
const currentTemplate = computed(() => templateStore.currentTemplate);

const templateFields = computed(() => templateStore.currentTemplate?.templateFields || []);

const headerFields = computed(() =>
  templateFields.value.filter((field: any) => field.sectionType === 'header'),
);

const bodyFields = computed(() =>
  templateFields.value.filter((field: any) => field.sectionType === 'body'),
);

const footerFields = computed(() =>
  templateFields.value.filter((field: any) => field.sectionType === 'footer'),
);

// 方法
const getHospitalName = (hospitalId: number) => {
  const hospital = templateStore.hospitals?.find((h) => h.id === hospitalId);
  return hospital?.name || '未知医院';
};

const fetchTemplate = async () => {
  if (!templateId.value) {
    message.error('无效的模板ID');
    goBack();
    return;
  }

  try {
    // 同时获取模板详情和医院列表
    await Promise.all([
      templateStore.fetchTemplateById(templateId.value),
      templateStore.fetchHospitals(),
    ]);
  } catch (error) {
    console.error('获取模板详情失败:', error);
    message.error('获取模板详情失败');
    goBack();
  }
};

const convertField = (field: any): TemplateFieldFormData => {
  return {
    ...field,
    formOptions: field.formOptions ? (typeof field.formOptions === 'string' ? JSON.parse(field.formOptions) : field.formOptions) : [],
    conditionRule: field.conditionRule ? (typeof field.conditionRule === 'string' ? JSON.parse(field.conditionRule) : field.conditionRule) : [],
  };
};

const goBack = () => {
  router.push('/templates');
};

const editTemplate = () => {
  editModalVisible.value = true;
};

const handleEditSuccess = () => {
  editModalVisible.value = false;
  fetchTemplate(); // 重新获取模板数据
};

const handleEditCancel = () => {
  editModalVisible.value = false;
};

const handleExport = async () => {
  if (!currentTemplate.value) return;

  try {
    const exportData = await templateStore.exportTemplate(currentTemplate.value.id);

    // 创建下载链接
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentTemplate.value.templateName}_${new Date().getTime()}.json`;
    link.click();
    URL.revokeObjectURL(url);

    message.success('模板导出成功');
  } catch (error) {
    console.error('导出模板失败:', error);
    message.error('导出模板失败');
  }
};

const toggleTemplateStatus = async () => {
  if (!templateStore.currentTemplate) return;

  try {
    const isActive = !templateStore.currentTemplate.isActive;
    await templateStore.editTemplate(templateStore.currentTemplate.id, {
      ...templateStore.currentTemplate,
      isActive,
      templateFields: templateStore.currentTemplate.templateFields?.map((field: any) => ({
        ...field,
        formOptions: field.formOptions ? JSON.parse(field.formOptions) : undefined,
        conditionRule: field.conditionRule ? JSON.parse(field.conditionRule) : undefined,
      })) || [],
    });
    message.success(`模板已${isActive ? '启用' : '禁用'}`);
    fetchTemplate();
  } catch (error) {
    console.error('切换模板状态失败:', error);
    message.error('操作失败');
  }
};

const confirmDelete = () => {
  if (!templateStore.currentTemplate) return;

  Modal.confirm({
    title: '确认删除',
    content: `确定要删除模板 "${templateStore.currentTemplate.templateName}" 吗？此操作不可恢复。`,
    okText: '确定',
    cancelText: '取消',
    onOk: handleDelete,
  });
};

const handleDelete = async () => {
  if (!templateStore.currentTemplate) return;

  try {
    await templateStore.removeTemplate(templateStore.currentTemplate.id);
    message.success('删除模板成功');
    goBack();
  } catch (error) {
    console.error('删除模板失败:', error);
    message.error('删除模板失败');
  }
};

const handleEditField = () => {
  // 在详情页面不直接编辑字段，可以跳转到编辑页面
  message.info('请在编辑页面中修改字段');
};

// 生命周期
onMounted(() => {
  fetchTemplate();
});
</script>

<style scoped>
.template-detail-container {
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

.template-detail-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.info-card,
.fields-card,
.stats-card {
  margin-bottom: 24px;
}

.empty-text {
  color: rgba(0, 0, 0, 0.25);
}

.preview-section {
  padding: 16px;
  background: #fafafa;
  border-radius: 6px;
}

.structure-section {
  padding: 16px 0;
}

:deep(.ant-statistic-title) {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.65);
}

:deep(.ant-statistic-content) {
  font-size: 20px;
  font-weight: 600;
}
</style>
