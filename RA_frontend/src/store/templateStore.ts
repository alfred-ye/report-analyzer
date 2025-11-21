import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { templateService } from '../api/templateService';
import type {
  Hospital,
  ReportTemplate,
  GetTemplatesRequest,
  TemplateFormData,
  CreateHospitalRequest,
  UpdateHospitalRequest,
  CreateTemplateRequest,
  TemplateExportData,
} from '../api/templateTypes';

export const useTemplateStore = defineStore('template', () => {
  // 状态
  const hospitals = ref<Hospital[]>([]);
  const templates = ref<ReportTemplate[]>([]);
  const currentTemplate = ref<ReportTemplate | null>(null);
  const currentHospital = ref<Hospital | null>(null);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  // 分页状态
  const templatePagination = ref({
    total: 0,
    page: 1,
    pageSize: 10,
  });

  // 计算属性
  const hospitalCount = computed(() => hospitals.value.length);
  const templateCount = computed(() => templates.value.length);
  const templateTotalPages = computed(() =>
    Math.ceil(templatePagination.value.total / templatePagination.value.pageSize),
  );

  // 医院管理相关动作
  const fetchHospitals = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await templateService.getHospitals();
      hospitals.value = response.data;
      console.log('获取医院列表成功:', response.data);
    } catch (err: unknown) {
      error.value = (err as Error).message || '获取医院列表失败';
      console.error('获取医院列表失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchHospitalById = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      const hospital = await templateService.getHospitalById(id);
      currentHospital.value = hospital;
      console.log('获取医院详情成功:', hospital);
      return hospital;
    } catch (err: unknown) {
      error.value = (err as Error).message || '获取医院详情失败';
      console.error('获取医院详情失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const addHospital = async (hospitalData: CreateHospitalRequest) => {
    loading.value = true;
    error.value = null;

    try {
      const hospital = await templateService.createHospital(hospitalData);
      hospitals.value.unshift(hospital);
      console.log('创建医院成功:', hospital);
      return hospital;
    } catch (err: unknown) {
      error.value = (err as Error).message || '创建医院失败';
      console.error('创建医院失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const editHospital = async (id: number, hospitalData: UpdateHospitalRequest) => {
    loading.value = true;
    error.value = null;

    try {
      const hospital = await templateService.updateHospital(id, hospitalData);
      // 更新列表中的医院数据
      const index = hospitals.value.findIndex((h) => h.id === id);
      if (index !== -1) {
        hospitals.value[index] = hospital;
      }
      // 如果当前正在查看该医院，也更新当前医院数据
      if (currentHospital.value && currentHospital.value.id === id) {
        currentHospital.value = hospital;
      }
      console.log('更新医院成功:', hospital);
      return hospital;
    } catch (err: unknown) {
      error.value = (err as Error).message || '更新医院失败';
      console.error('更新医院失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const removeHospital = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      await templateService.deleteHospital(id);
      // 从列表中移除医院
      const index = hospitals.value.findIndex((h) => h.id === id);
      if (index !== -1) {
        hospitals.value.splice(index, 1);
      }
      // 如果当前正在查看该医院，清空当前医院数据
      if (currentHospital.value && currentHospital.value.id === id) {
        currentHospital.value = null;
      }
      console.log('删除医院成功');
    } catch (err: unknown) {
      error.value = (err as Error).message || '删除医院失败';
      console.error('删除医院失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 模板管理相关动作
  const fetchTemplates = async (params?: GetTemplatesRequest) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await templateService.getTemplates(params);
      templates.value = response.data;
      templatePagination.value = {
        total: response.total,
        page: response.page,
        pageSize: response.pageSize,
      };
      console.log('获取模板列表成功:', response.data);
    } catch (err: unknown) {
      error.value = (err as Error).message || '获取模板列表失败';
      console.error('获取模板列表失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchTemplateById = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      const template = await templateService.getTemplateById(id);
      currentTemplate.value = template;
      console.log('获取模板详情成功:', template);
      return template;
    } catch (err: unknown) {
      error.value = (err as Error).message || '获取模板详情失败';
      console.error('获取模板详情失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const addTemplate = async (templateData: TemplateFormData) => {
    loading.value = true;
    error.value = null;

    try {
      const template = await templateService.createTemplate(templateData as CreateTemplateRequest);
      templates.value.unshift(template);
      templatePagination.value.total += 1;
      console.log('创建模板成功:', template);
      return template;
    } catch (err: unknown) {
      error.value = (err as Error).message || '创建模板失败';
      console.error('创建模板失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const editTemplate = async (id: number, templateData: TemplateFormData) => {
    loading.value = true;
    error.value = null;

    try {
      const template = await templateService.updateTemplate(id, templateData);
      // 更新列表中的模板数据
      const index = templates.value.findIndex((t) => t.id === id);
      if (index !== -1) {
        templates.value[index] = template;
      }
      // 如果当前正在查看该模板，也更新当前模板数据
      if (currentTemplate.value && currentTemplate.value.id === id) {
        currentTemplate.value = template;
      }
      console.log('更新模板成功:', template);
      return template;
    } catch (err: unknown) {
      error.value = (err as Error).message || '更新模板失败';
      console.error('更新模板失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const removeTemplate = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      await templateService.deleteTemplate(id);
      // 从列表中移除模板
      const index = templates.value.findIndex((t) => t.id === id);
      if (index !== -1) {
        templates.value.splice(index, 1);
        templatePagination.value.total -= 1;
      }
      // 如果当前正在查看该模板，清空当前模板数据
      if (currentTemplate.value && currentTemplate.value.id === id) {
        currentTemplate.value = null;
      }
      console.log('删除模板成功');
    } catch (err: unknown) {
      error.value = (err as Error).message || '删除模板失败';
      console.error('删除模板失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const softRemoveTemplate = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      await templateService.softDeleteTemplate(id);
      // 从列表中移除模板（软删除不在列表中显示）
      const index = templates.value.findIndex((t) => t.id === id);
      if (index !== -1) {
        templates.value.splice(index, 1);
        templatePagination.value.total -= 1;
      }
      // 如果当前正在查看该模板，清空当前模板数据
      if (currentTemplate.value && currentTemplate.value.id === id) {
        currentTemplate.value = null;
      }
      console.log('软删除模板成功');
    } catch (err: unknown) {
      error.value = (err as Error).message || '软删除模板失败';
      console.error('软删除模板失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const restoreTemplate = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      const template = await templateService.restoreTemplate(id);
      templates.value.unshift(template);
      templatePagination.value.total += 1;
      console.log('恢复模板成功:', template);
      return template;
    } catch (err: unknown) {
      error.value = (err as Error).message || '恢复模板失败';
      console.error('恢复模板失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 导入导出相关动作
  const exportTemplate = async (id: number): Promise<TemplateExportData> => {
    loading.value = true;
    error.value = null;

    try {
      const exportData = await templateService.exportTemplate(id);
      console.log('导出模板成功:', exportData);
      return exportData;
    } catch (err: unknown) {
      error.value = (err as Error).message || '导出模板失败';
      console.error('导出模板失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const importTemplate = async (hospitalId: number, exportData: TemplateExportData) => {
    loading.value = true;
    error.value = null;

    try {
      const template = await templateService.importTemplate(hospitalId, exportData);
      templates.value.unshift(template);
      templatePagination.value.total += 1;
      console.log('导入模板成功:', template);
      return template;
    } catch (err: unknown) {
      error.value = (err as Error).message || '导入模板失败';
      console.error('导入模板失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 状态管理动作
  const clearCurrentTemplate = () => {
    currentTemplate.value = null;
  };

  const clearCurrentHospital = () => {
    currentHospital.value = null;
  };

  const clearError = () => {
    error.value = null;
  };

  const resetTemplatePagination = () => {
    templatePagination.value = {
      total: 0,
      page: 1,
      pageSize: 10,
    };
  };

  return {
    // 状态
    hospitals,
    templates,
    currentTemplate,
    currentHospital,
    loading,
    error,
    templatePagination,

    // 计算属性
    hospitalCount,
    templateCount,
    templateTotalPages,

    // 医院管理动作
    fetchHospitals,
    fetchHospitalById,
    addHospital,
    editHospital,
    removeHospital,

    // 模板管理动作
    fetchTemplates,
    fetchTemplateById,
    addTemplate,
    editTemplate,
    removeTemplate,
    softRemoveTemplate,
    restoreTemplate,

    // 导入导出动作
    exportTemplate,
    importTemplate,

    // 状态管理动作
    clearCurrentTemplate,
    clearCurrentHospital,
    clearError,
    resetTemplatePagination,
  };
});
