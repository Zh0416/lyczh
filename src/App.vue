<template>
  <div>
    <!-- 顶部滚动文字 -->
    <div class="scrolling-banner" v-if="isAuthenticated">
      <div class="scrolling-text">
        <i class="fas fa-utensils"></i>
        欢迎包被来点餐，快把想要吃的告诉我吧！
        <i class="fas fa-heart"></i>
        欢迎包被来点餐，快把想要吃的告诉我吧！
      </div>
    </div>
    
    <div class="daohang" v-if="isAuthenticated">
      <router-link to="/daohang" active-class="active">照片墙</router-link>
      <router-link to="/caiping" active-class="active">菜品</router-link>
      <router-link to="/meiweitang" active-class="active">美味汤</router-link>
      <router-link to="/shuiguo" active-class="active">水果</router-link>
      <router-link to="/lingshi" active-class="active">零食</router-link>
      <router-link to="/tianjia" active-class="active">添加</router-link>
    </div>
    
    <div class="main-content">
      <router-view></router-view>      
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useContentBoxStore } from '@/store/ContentBoxStore';

const store = useContentBoxStore();
const isAuthenticated = computed(() => store.isAuthenticated);
</script>

<style scoped>
/* 整体布局 */
div {
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* 顶部滚动文字 */
.scrolling-banner {
  background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);
  padding: 12px 0;
  overflow: hidden;
  position: relative;
  box-shadow: 0 2px 10px rgba(255, 105, 97, 0.2);
}

.scrolling-text {
  display: inline-block;
  white-space: nowrap;
  color: #fff;
  font-weight: 600;
  font-size: 1.1rem;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
  animation: scrollText 20s linear infinite;
}

.scrolling-text i {
  margin: 0 12px;
  color: #ffeb3b;
  text-shadow: 0 0 3px rgba(0,0,0,0.3);
}

/* 导航菜单 */
.daohang {
  display: flex;
  justify-content: center;
  background: #fff;
  padding: 15px 0;
  box-shadow: 0 2px 15px rgba(0,0,0,0.08);
  position: sticky;
  top: 0;
  z-index: 100;
}

.daohang a {
  text-decoration: none;
  color: #666;
  font-weight: 500;
  font-size: 1rem;
  padding: 8px 20px;
  margin: 0 5px;
  border-radius: 25px;
  transition: all 0.3s ease;
  position: relative;
}

.daohang a:hover {
  color: #ff6b6b;
  background: rgba(255, 107, 107, 0.08);
}

.daohang a.active {
  color: #fff;
  background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);
  box-shadow: 0 4px 10px rgba(255, 105, 97, 0.3);
}

.daohang a.active:after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 6px;
  height: 6px;
  background: #ff6b6b;
  border-radius: 50%;
}

/* 主内容区 */
.main-content {
  max-width: 1200px;
  margin: 30px auto;
  padding: 0 20px;
  min-height: calc(100vh - 200px);
}

/* 滚动文字动画 */
@keyframes scrollText {
  0% {
    transform: translateX(100%);
  }
  100% {
    transform: translateX(-100%);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .daohang {
    flex-wrap: wrap;
    padding: 10px;
  }
  
  .daohang a {
    padding: 6px 12px;
    margin: 4px;
    font-size: 0.9rem;
  }
  
  .scrolling-text {
    font-size: 0.95rem;
    animation-duration: 15s;
  }
}
</style>npm