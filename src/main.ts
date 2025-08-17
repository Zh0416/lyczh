import {createApp} from 'vue'
import App from './App.vue'
import router from './router' // 自动导入router目录下的index.js
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
const pinia =createPinia()
const app = createApp(App)
app.use(router)
app.mount('#app')
app.use(pinia)
app.use(ElementPlus)