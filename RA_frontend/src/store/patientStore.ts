import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
} from '../api/patientService';
import type {
  Patient,
  CreatePatientRequest,
  UpdatePatientRequest,
  GetPatientsRequest,
} from '../api/patientTypes';

export const usePatientStore = defineStore('patient', () => {
  // 状态
  const patients = ref<Patient[]>([]);
  const currentPatient = ref<Patient | null>(null);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);
  const pagination = ref({
    total: 0,
    page: 1,
    pageSize: 9,
  });

  // 计算属性
  const patientCount = computed(() => patients.value.length);
  const totalPages = computed(() => Math.ceil(pagination.value.total / pagination.value.pageSize));

  // 动作
  const fetchPatients = async (params?: GetPatientsRequest) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await getPatients(params);
      patients.value = response.data.data;
      pagination.value = {
        total: response.data.total,
        page: response.data.page,
        pageSize: response.data.pageSize,
      };
      console.log('获取患者列表成功:', response.data);
    } catch (err: unknown) {
      error.value = (err as Error).message || '获取患者列表失败';
      console.error('获取患者列表失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchPatient = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await getPatient(id);
      currentPatient.value = response.data;
      console.log('获取患者详情成功:', response.data);
      return response.data;
    } catch (err: unknown) {
      error.value = (err as Error).message || '获取患者详情失败';
      console.error('获取患者详情失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const addPatient = async (patientData: CreatePatientRequest) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await createPatient(patientData);
      patients.value.unshift(response.data);
      pagination.value.total += 1;
      console.log('创建患者成功:', response.data);
      return response.data;
    } catch (err: unknown) {
      error.value = (err as Error).message || '创建患者失败';
      console.error('创建患者失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const editPatient = async (id: number, patientData: UpdatePatientRequest) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await updatePatient(id, patientData);
      // 更新列表中的患者数据
      const index = patients.value.findIndex((p) => p.id === id);
      if (index !== -1) {
        patients.value[index] = response.data;
      }
      // 如果当前正在查看该患者，也更新当前患者数据
      if (currentPatient.value && currentPatient.value.id === id) {
        currentPatient.value = response.data;
      }
      console.log('更新患者成功:', response.data);
      return response.data;
    } catch (err: unknown) {
      error.value = (err as Error).message || '更新患者失败';
      console.error('更新患者失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const removePatient = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      await deletePatient(id);
      // 从列表中移除患者
      const index = patients.value.findIndex((p) => p.id === id);
      if (index !== -1) {
        patients.value.splice(index, 1);
        pagination.value.total -= 1;
      }
      // 如果当前正在查看该患者，清空当前患者数据
      if (currentPatient.value && currentPatient.value.id === id) {
        currentPatient.value = null;
      }
      console.log('删除患者成功');
    } catch (err: unknown) {
      error.value = (err as Error).message || '删除患者失败';
      console.error('删除患者失败:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const clearCurrentPatient = () => {
    currentPatient.value = null;
  };

  const clearError = () => {
    error.value = null;
  };

  return {
    // 状态
    patients,
    currentPatient,
    loading,
    error,
    pagination,

    // 计算属性
    patientCount,
    totalPages,

    // 动作
    fetchPatients,
    fetchPatient,
    addPatient,
    editPatient,
    removePatient,
    clearCurrentPatient,
    clearError,
  };
});
