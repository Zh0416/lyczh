import { createRouter,createWebHashHistory } from 'vue-router'
import Caiping from '@/components/caiping.vue'
import Shuiguo from '@/components/shuiguo.vue'
import Lingshi from '@/components/lingshi.vue'
import Meiweitang from '@/components/meiweitang.vue'
import tianjia from '@/components/tianjia.vue'
import Daohang from '@/components/daohang.vue'
const router = createRouter({
    history:createWebHashHistory(),//路由器工作模式
    routes: [//路由规则
        {
            path: '/daohang',
            component:Daohang
        },
        {
            path: '/caiping',
            component:Caiping
        },
         {
            path: '/shuiguo',
            component:Shuiguo
        },
        {
            path: '/lingshi',
            component:Lingshi
        },
        {
            path: '/meiweitang',
            component:Meiweitang
        },
        {
            path: '/tianjia',
            component:tianjia,
        },

    ]
})
export default router