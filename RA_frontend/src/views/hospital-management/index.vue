<template>
  <div class="hospital-management">
    <div class="page-header">
      <h1>医院管理</h1>
      <a-button type="primary" @click="showCreateModal">
        <template #icon><PlusOutlined /></template>
        添加医院
      </a-button>
    </div>

    <div class="content">
      <a-table
        :columns="columns"
        :data-source="hospitals"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'active' ? 'green' : 'red'">
              {{ record.status === 'active' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="editHospital(record)">
                编辑
              </a-button>
              <a-popconfirm
                title="确定要删除这个医院吗？"
                @confirm="deleteHospital(record.id)"
                ok-text="确定"
                cancel-text="取消"
              >
                <a-button type="link" size="small" danger>删除</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 创建/编辑医院弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="editingHospital ? '编辑医院' : '添加医院'"
      @ok="handleSubmit"
      @cancel="handleCancel"
      :confirm-loading="submitLoading"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        layout="vertical"
      >
        <a-form-item label="医院名称" name="name">
          <a-input v-model:value="formData.name" placeholder="请输入医院名称" />
        </a-form-item>
        <a-form-item label="医院编码" name="code">
          <a-input v-model:value="formData.code" placeholder="请输入医院编码" />
        </a-form-item>
        <a-form-item label="联系电话" name="phone">
          <a-input v-model:value="formData.phone" placeholder="请输入联系电话" />
        </a-form-item>
        <a-form-item label="邮箱地址" name="email">
          <a-input v-model:value="formData.email" placeholder="请输入邮箱地址" />
        </a-form-item>
        <a-form-item label="详细地址" name="address">
          <a-textarea
            v-model:value="formData.address"
            placeholder="请输入详细地址"
            :rows="3"
          />
        </a-form-item>
        <a-form-item label="状态" name="status">
          <a-select v-model:value="formData.status" placeholder="请选择状态">
            <a-select-option value="active">启用</a-select-option>
            <a-select-option value="inactive">禁用</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="备注" name="description">
          <a-textarea
            v-model:value="formData.description"
            placeholder="请输入备注信息"
            :rows="2"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { PlusOutlined } from '@ant-design/icons-vue';
import type { FormInstance, TableProps } from 'ant-design-vue';
import { templateService } from '@/api/templateService';
import type { Hospital, CreateHospitalRequest, UpdateHospitalRequest } from '@/api/templateTypes';

// 定义组件名称
defineOptions({
  name: 'HospitalManagement',
});

// 响应式数据
const loading = ref(false);
const submitLoading = ref(false);
const hospitals = ref<Hospital[]>([]);
const modalVisible = ref(false);
const editingHospital = ref<Hospital | null>(null);
const formRef = ref<FormInstance>();

// 表格配置
const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    width: 80,
  },
  {
    title: '医院名称',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '医院编码',
    dataIndex: 'code',
    key: 'code',
  },
  {
    title: '联系电话',
    dataIndex: 'phone',
    key: 'phone',
  },
  {
    title: '邮箱地址',
    dataIndex: 'email',
    key: 'email',
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 100,
  },
  {
    title: '创建时间',
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
    fixed: 'right',
  },
];

// 分页配置
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条记录`,
});

// 表单数据
const formData = reactive<CreateHospitalRequest | UpdateHospitalRequest>({
  name: '',
  code: '',
  phone: '',
  email: '',
  address: '',
  status: 'active',
  description: '',
});

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入医院名称', trigger: 'blur' },
    { min: 2, max: 100, message: '医院名称长度在2-100个字符', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入医院编码', trigger: 'blur' },
    { min: 2, max: 50, message: '医院编码长度在2-50个字符', trigger: 'blur' },
    { pattern: /^[A-Za-z0-9_-]+$/, message: '医院编码只能包含字母、数字、下划线和连字符', trigger: 'blur' },
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' },
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' },
  ],
};

// 获取医院列表
const fetchHospitals = async () => {
  try {
    loading.value = true;
    const response = await templateService.getHospitals();
    // response.data 就是后端返回的完整数据结构
    hospitals.value = response.data;
    pagination.total = response.data.length;
  } catch (error) {
    console.error('获取医院列表失败:', error);
    message.error('获取医院列表失败');
  } finally {
    loading.value = false;
  }
};

// 表格变化处理
const handleTableChange: TableProps['onChange'] = (pag) => {
  if (pag) {
    pagination.current = pag.current || 1;
    pagination.pageSize = pag.pageSize || 10;
  }
  fetchHospitals();
};

// 显示创建弹窗
const showCreateModal = () => {
  editingHospital.value = null;
  resetForm();
  modalVisible.value = true;
};

// 编辑医院
const editHospital = (hospital: Hospital) => {
  editingHospital.value = hospital;
  Object.assign(formData, {
    name: hospital.name,
    code: hospital.code,
    phone: hospital.phone || '',
    email: hospital.email || '',
    address: hospital.address || '',
    status: hospital.status,
    description: hospital.description || '',
  });
  modalVisible.value = true;
};

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    name: '',
    code: '',
    phone: '',
    email: '',
    address: '',
    status: 'active',
    description: '',
  });
  formRef.value?.resetFields();
};

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value?.validate();
    submitLoading.value = true;

    if (editingHospital.value) {
      // 编辑医院
      await templateService.updateHospital(editingHospital.value.id, formData as UpdateHospitalRequest);
      message.success('医院更新成功');
    } else {
      // 创建医院
      await templateService.createHospital(formData as CreateHospitalRequest);
      message.success('医院创建成功');
    }

    modalVisible.value = false;
    fetchHospitals();
  } catch (error) {
    console.error('提交失败:', error);
    message.error(editingHospital.value ? '医院更新失败' : '医院创建失败');
  } finally {
    submitLoading.value = false;
  }
};

// 取消操作
const handleCancel = () => {
  modalVisible.value = false;
  resetForm();
};

// 删除医院
const deleteHospital = async (id: number) => {
  try {
    await templateService.deleteHospital(id);
    message.success('医院删除成功');
    fetchHospitals();
  } catch (error) {
    console.error('删除医院失败:', error);
    message.error('医院删除失败');
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchHospitals();
});
</script>

<style scoped>
.hospital-management {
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

.content {
  background: #fff;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>