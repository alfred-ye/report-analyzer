<template>
  <div class="patient-management-container">
    <a-card title="患者管理">
      <p>这里是患者管理页面</p>
      <p>您可以在此页面查看、添加、编辑患者信息</p>
    </a-card>
  </div>
</template>

<script setup lang="ts">
// 定义组件名称
defineOptions({
  name: 'PatientManagementPage',
});

// 患者管理页面逻辑
</script>

<style scoped>
.patient-management-container {
  padding: 16px;
}
</style>
