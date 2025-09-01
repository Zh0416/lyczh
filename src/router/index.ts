import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import Caiping from '@/components/caiping.vue'
import Shuiguo from '@/components/shuiguo.vue'
import Lingshi from '@/components/lingshi.vue'
import Meiweitang from '@/components/meiweitang.vue'
import Tianjia from '@/components/tianjia.vue'
import Daohang from '@/components/daohang.vue'
import Login from '@/components/login.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/daohang',
    name: 'Daohang',
    component: Daohang,
    meta: { requiresAuth: true }
  },
  {
    path: '/caiping',
    name: 'Caiping',
    component: Caiping,
    meta: { requiresAuth: true }
  },
  {
    path: '/shuiguo',
    name: 'Shuiguo',
    component: Shuiguo,
    meta: { requiresAuth: true }
  },
  {
    path: '/lingshi',
    name: 'Lingshi',
    component: Lingshi,
    meta: { requiresAuth: true }
  },
  {
    path: '/meiweitang',
    name: 'Meiweitang',
    component: Meiweitang,
    meta: { requiresAuth: true }
  },
  {
    path: '/tianjia',
    name: 'Tianjia',
    component: Tianjia,
    meta: { requiresAuth: true }
  },
  {
    path: '/',
    redirect: '/daohang'
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
  
  if (to.meta.requiresAuth && !isLoggedIn) {
    next('/login')
  } else if (to.path === '/login' && isLoggedIn) {
    next('/daohang')
  } else {
    next()
  }
})

export default router