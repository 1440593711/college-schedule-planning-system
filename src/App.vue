<template>
  <!-- 路由插槽，接收当前匹配页面组件 -->
  <router-view v-slot="{ Component }">
    <!-- 页面淡入淡出过渡动画（去掉 out-in 避免懒加载+重定向时空白） -->
    <transition name="fade">
      <!-- 动态渲染路由页面组件 -->
      <component :is="Component" />
    </transition>
  </router-view>
</template>

<script setup>
// App.vue根组件：全局路由出口 + 页面切换淡入淡出动画
</script>