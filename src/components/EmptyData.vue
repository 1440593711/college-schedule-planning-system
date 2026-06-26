<!-- 全局通用空数据占位组件 -->
<template>
  <!-- 外层容器 -->
  <div class="empty-wrap">
    <!-- ElementPlus空状态组件，绑定提示文字 -->
    <el-empty :description="description">
      <!-- 插槽：外部可自定义底部按钮/额外内容 -->
      <slot />
    </el-empty>
  </div>
</template>

<script setup>
// 定义父组件可传参数：空状态提示文案
defineProps({
  description: { 
    type: String, 
    default: '暂无数据' // 默认提示文字
  }
})
</script>