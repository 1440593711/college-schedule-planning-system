// 项目入口main.js，全局初始化Vue、插件、组件
import { createApp } from 'vue'
// 引入Pinia状态管理库
import { createPinia } from 'pinia'
// 引入ElementPlus完整UI组件库
import ElementPlus from 'element-plus'
// 引入ElementPlus全局样式文件
import 'element-plus/dist/index.css'
// 引入ElementPlus中文语言包
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
// 导入全部ElementPlus图标集合
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 根组件
import App from './App.vue'
// 导入路由实例
import router from './router'
// 全局自定义公共样式
import './styles/global.css'

// 创建Vue应用实例
const app = createApp(App)

// 1. 循环批量全局注册所有Element Plus图标，页面直接使用无需单独引入
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 2. 按顺序挂载全局插件
app.use(createPinia())                           // Pinia全局状态仓库
app.use(router)                                   // VueRouter路由系统
app.use(ElementPlus, { locale: zhCn })            // 注册UI库并配置中文

// 将Vue实例挂载到页面id为app的DOM节点
app.mount('#app')