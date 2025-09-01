import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // 自动导入router目录下的index.js
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// 创建 Pinia 实例
const pinia = createPinia()

// 创建 Vue 应用
const app = createApp(App)

// 先使用所有插件，然后再挂载
app.use(router)
app.use(pinia)
app.use(ElementPlus)

// 最后挂载应用
app.mount('#app')