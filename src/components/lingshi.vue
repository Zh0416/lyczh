<template>
  <div class="category-page">
    <!-- 顶部装饰性横幅 -->
    <div class="decorative-banner">
      <div class="banner-content">
        <i class="fas fa-cookie-bite"></i>
        <span>美味零食 · 丰富多样</span>
        <i class="fas fa-heart"></i>
      </div>
    </div>
    
    <!-- 使用购物车组件 -->
    <ShoppingCart ref="shoppingCart" />
    
    <div class="content-container">
      <h1 class="category-title">
        <i class="fas fa-cookie-bite"></i>
        美味零食
        <div class="title-decoration"></div>
      </h1>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">
          <i class="fas fa-spinner fa-spin"></i>
        </div>
        <p>正在加载零食数据...</p>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <h3>加载失败</h3>
        <p>{{ error }}</p>
        <button @click="loadSnackItems" class="retry-btn">
          <i class="fas fa-redo"></i> 重新加载
        </button>
      </div>
      
      <div v-else-if="snackItems.length === 0" class="empty-state">
        <div class="empty-icon">
          <i class="fas fa-inbox"></i>
        </div>
        <h3>暂无零食</h3>
        <p>请点击添加按钮创建新零食</p>
        <router-link to="/tianjia" class="add-link">
          <span class="add-text">去添加</span>
          <i class="fas fa-plus-circle"></i>
        </router-link>
      </div>
      
      <div v-else class="food-grid">
        <div 
            v-for="item in snackItems" 
            :key="item.id"  
            class="food-card"
            :class="{ 'in-cart': isInCart(item) }"
            @click="showDetails(item)"
          >
          <div class="card-image">
            <img :src="item.image" :alt="item.name" />
            <div class="card-overlay">
              <label class="checkbox-container">
                <input 
                  type="checkbox" 
                  :checked="isInCart(item)"
                  @click.stop="toggleCartItem(item)"
                />
                <span class="checkmark"></span>
              </label>
              
              <button class="delete-btn" @click.stop="confirmDelete(item)">
                <i class="fas fa-trash-alt"></i>
              </button>
              <div class="card-name">{{ item.name }}</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 详情弹窗 -->
      <div class="modal-overlay" v-if="selectedItem" @click.self="selectedItem = null">
        <div class="modal-content">
          <button class="close-btn" @click="selectedItem = null">
            <i class="fas fa-times"></i>
          </button>
          
          <div class="modal-image">
            <img :src="selectedItem.image" :alt="selectedItem.name" />
          </div>
          
          <h2 class="modal-title">{{ selectedItem.name }}</h2>
          
          <div class="ingredients-section">
            <h3><i class="fas fa-carrot"></i> 成分：</h3>
            <ul>
              <li v-for="(ingredient, index) in selectedItem.ingredients" :key="index">
                <i class="fas fa-check-circle"></i> {{ ingredient }}
              </li>
            </ul>
          </div>
          
          <div class="modal-actions">
            <button 
              class="cart-btn" 
              @click="selectedItem && toggleCartItem(selectedItem)"
            >
              <i class="fas" :class="isInCart(selectedItem) ? 'fa-check' : 'fa-cart-plus'"></i> 
              {{ isInCart(selectedItem) ? '已在购物车' : '加入购物车' }}
            </button>
            <button class="delete-btn-large" @click="selectedItem && confirmDelete(selectedItem)">
              <i class="fas fa-trash-alt"></i> 删除零食
            </button>
          </div>
        </div>
      </div>
      
      <!-- 删除确认弹窗 -->
      <div class="confirm-modal-overlay" v-if="itemToDelete">
        <div class="confirm-modal">
          <div class="confirm-header">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>确认删除</h3>
          </div>
          
          <div class="confirm-body">
            <p>确定要删除 <strong>{{ itemToDelete.name }}</strong> 吗？</p>
            <p>此操作无法撤销！</p>
          </div>
          
          <div class="confirm-actions">
            <button class="cancel-btn" @click="itemToDelete = null">取消</button>
            <button class="confirm-delete-btn" @click="deleteItem">确认删除</button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 底部装饰 -->
    <div class="bottom-decoration"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import ShoppingCart from '@/components/ShoppingCart.vue';
import type { ShoppingCartExpose, FoodItem } from '@/types/shopping-cart';

const snackItems = ref<FoodItem[]>([]);
const selectedItem = ref<FoodItem | null>(null);
const itemToDelete = ref<FoodItem | null>(null);
const shoppingCart = ref<ShoppingCartExpose>();
const loading = ref(true);
const error = ref<string | null>(null);

onMounted(() => {
  loadSnackItems();
});

// 修改后的加载逻辑 - 从后端API获取数据
const loadSnackItems = async () => {
  try {
    loading.value = true;
    error.value = null;
    
    const response = await fetch('https://xuh9vlc120.hzh.sealos.run/get_lingshi');
    
    if (!response.ok) {
      throw new Error(`HTTP错误! 状态码: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (result.success && result.data) {
      // 直接从API返回的数据中获取零食
      snackItems.value = result.data.filter((item: FoodItem) => item.type === '零食');
    } else {
      throw new Error(result.error || '获取数据失败');
    }
  } catch (e) {
    console.error('获取零食数据失败:', e);
    error.value = (e as Error).message || '网络请求失败';
    
    // 失败时尝试从本地存储加载
    const storedData = localStorage.getItem('foodItems');
    if (storedData) {
      try {
        const allItems: FoodItem[] = JSON.parse(storedData);
        snackItems.value = allItems.filter(item => item.type === '零食');
        error.value = null; // 清除错误，因为从本地加载成功了
      } catch (parseError) {
        console.error('解析本地数据失败:', parseError);
      }
    }
  } finally {
    loading.value = false;
  }
};

// 保持其他方法不变
const isInCart = (item: FoodItem) => {
  return shoppingCart.value?.isInCart(item) || false;
};

const toggleCartItem = (item: FoodItem) => {
  if (isInCart(item)) {
    shoppingCart.value?.removeFromCart(item);
    showNotification(`${item.name} 已从购物车移除`);
  } else {
    shoppingCart.value?.addToCart(item);
    showNotification(`${item.name} 已添加到购物车`, 'success');
  }
};

const showDetails = (item: FoodItem) => {
  selectedItem.value = item;
};

const confirmDelete = (item: FoodItem) => {
  itemToDelete.value = item;
};

// 修改后的删除逻辑 - 调用后端API删除数据
const deleteItem = async () => {
  if (!itemToDelete.value) return;
  
  try {
    const response = await fetch('https://xuh9vlc120.hzh.sealos.run/delete', {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: itemToDelete.value.id })
    });
    
    if (!response.ok) {
      throw new Error(`删除失败! 状态码: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (result.success) {
      // 从本地列表中移除已删除的项目
      snackItems.value = snackItems.value.filter(item => item.id !== itemToDelete.value?.id);
      
      // 从购物车中移除
      shoppingCart.value?.removeFromCart(itemToDelete.value);
      
      // 关闭详情弹窗（如果正在查看被删除的项目）
      if (selectedItem.value?.id === itemToDelete.value.id) {
        selectedItem.value = null;
      }
      
      // 关闭确认弹窗
      itemToDelete.value = null;
      
      showNotification('零食已删除', 'error');
    } else {
      throw new Error(result.error || '删除失败');
    }
  } catch (e) {
    console.error('删除零食失败:', e);
    showNotification('删除失败，请重试', 'error');
  }
};

const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('fade-out');
    setTimeout(() => notification.remove(), 500);
  }, 2000);
};
</script>

<style scoped>
/* 新增的加载和错误状态样式 */
.loading-state {
  text-align: center;
  padding: 60px 20px;
}

.loading-spinner {
  font-size: 3rem;
  color: var(--primary);
  margin-bottom: 20px;
}

.loading-state p {
  color: #666;
  font-size: 1.2rem;
}

.error-state {
  text-align: center;
  padding: 40px 20px;
  background: #fff8f8;
  border-radius: 15px;
  border: 2px solid #ffebee;
}

.error-icon {
  font-size: 3rem;
  color: #ff4757;
  margin-bottom: 20px;
}

.error-state h3 {
  color: #d32f2f;
  margin-bottom: 15px;
}

.error-state p {
  color: #666;
  margin-bottom: 25px;
}

.retry-btn {
  padding: 12px 25px;
  background: var(--primary);
  color: black;
  border: none;
  border-radius: 25px;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.3s;
  display: inline-flex;
  align-items: center;
}

.retry-btn i {
  margin-right: 8px;
}

.retry-btn:hover {
  background: #ff7f50;
  transform: translateY(-2px);
}

/* 修改主题色 */
:root {
  --primary: #ff9a76;
  --secondary: #ff6b6b;
  --accent: #ffbe0b;
  --light: #f7f9fc;
  --dark: #2d3436;
  --success: #1dd1a1;
}

.category-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px 40px;
  position: relative;
  overflow: hidden;
}

.decorative-banner {
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  height: 80px;
  border-radius: 0 0 50% 50% / 0 0 100% 100%;
  margin-bottom: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 5px 15px rgba(255, 107, 107, 0.2);
  position: relative;
}
.fa-cookie-bite, .fa-heart {
    font-size: 1.1rem;
}

.banner-content {
  display: flex;
  align-items: center;
  color:#6f4e37;
  font-size: 1.4rem;
  font-weight: 500;
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.banner-content i {
  margin: 0 15px;
  font-size: 1.8rem;
}

.content-container {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 15px 40px rgba(0,0,0,0.08);
  position: relative;
  overflow: hidden;
}

.category-title {
  text-align: center;
  color: var(--dark);
  margin-bottom: 35px;
  font-size: 2.2rem;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.category-title i {
  font-size: 2.8rem;
  color: var(--primary);
  margin-bottom: 15px;
}

.title-decoration {
  position: absolute;
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, rgba(255, 107, 107, 0.15) 0%, rgba(255, 154, 158, 0.15) 100%);
  border-radius: 50%;
  top: -30px;
  z-index: 1;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  background: linear-gradient(135deg, #f9f9f9 0%, #f0f0f0 100%);
  border-radius: 20px;
  max-width: 500px;
  margin: 0 auto;
}

.empty-icon {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

.empty-icon i {
  font-size: 3rem;
  color: #ccc;
}

.empty-state h3 {
  color: #555;
  font-size: 1.6rem;
  margin-bottom: 15px;
}

.empty-state p {
  color: #888;
  font-size: 1.1rem;
  margin-bottom: 25px;
}

.add-link {
  display: inline-flex;
  align-items: center;
  padding: 12px 25px;
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  color: white;
  border-radius: 30px;
  text-decoration: none;
  font-weight: 500;
  font-size: 1.1rem;
  transition: all 0.3s;
  box-shadow: 0 5px 15px rgba(255, 107, 107, 0.3);
}

.add-link .add-text,
.add-link i {
  color: black;
}

.add-link i {
  margin-right: 0;
  margin-left: 10px;
}

.add-link:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(255, 107, 107, 0.4);
}

.food-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 30px;
}

.food-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 20px rgba(0,0,0,0.08);
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  cursor: pointer;
  position: relative;
  height: 250px;
  border: 2px solid transparent;
}

.food-card.in-cart {
  border: 3px solid var(--primary);
  box-shadow: 0 8px 25px rgba(255, 154, 118, 0.4);
}

.food-card.in-cart .card-overlay {
  background: linear-gradient(0deg, rgba(255, 154, 118, 0.7) 0%, transparent 100%);
}

.food-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 15px 35px rgba(0,0,0,0.15);
}

.card-image {
  width: 100%;
  height: 100%;
  position: relative;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.8s;
}

.food-card:hover .card-image img {
  transform: scale(1.1);
}

.card-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(0deg, rgba(0,0,0,0.8) 0%, transparent 100%);
  padding: 20px 15px 15px;
  transition: all 0.4s;
}

.food-card:hover .card-overlay {
  background: linear-gradient(0deg, rgba(0,0,0,0.9) 0%, transparent 100%);
}

.card-name {
  color: white;
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 10px;
  text-shadow: 0 2px 4px rgba(0,0,0,0.5);
  transition: all 0.3s;
}

.food-card:hover .card-name {
  transform: translateY(-5px);
}

.delete-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: var(--primary);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  opacity: 0;
  transform: translateY(10px);
  box-shadow: 0 3px 10px rgba(0,0,0,0.2);
}

.food-card:hover .delete-btn {
  opacity: 1;
  transform: translateY(0);
}

.delete-btn:hover {
  background: var(--primary);
  color: white;
  transform: scale(1.1) translateY(0);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
}

.modal-content {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  padding: 30px;
  box-shadow: 0 20px 50px rgba(0,0,0,0.3);
  animation: modalAppear 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes modalAppear {
  0% {
    opacity: 0;
    transform: translateY(30px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.close-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background: #f5f5f5;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  z-index: 10;
  box-shadow: 0 3px 10px rgba(0,0,0,0.1);
}

.close-btn:hover {
  background: var(--primary);
  color: white;
  transform: rotate(90deg);
}

.modal-image {
  width: 100%;
  height: 300px;
  border-radius: 15px;
  overflow: hidden;
  margin-bottom: 25px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.15);
}

.modal-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.modal-title {
  text-align: center;
  color: var(--primary);
  margin-bottom: 25px;
  font-size: 2.2rem;
  position: relative;
  padding-bottom: 15px;
}

.modal-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100px;
  height: 4px;
  background: linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%);
  border-radius: 2px;
}

.ingredients-section {
  background: #f9f9f9;
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 25px;
}

.ingredients-section h3 {
  color: #555;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  font-size: 1.4rem;
}

.ingredients-section h3 i {
  margin-right: 10px;
  color: var(--primary);
}

.ingredients-section ul {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
}

.ingredients-section li {
  padding: 12px 15px;
  background: white;
  border-radius: 10px;
  display: flex;
  align-items: center;
  box-shadow: 0 3px 10px rgba(0,0,0,0.05);
  transition: all 0.3s;
}

.ingredients-section li:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.ingredients-section li i {
  color: #4caf50;
  margin-right: 12px;
  font-size: 1.2rem;
}

.modal-actions {
  display: flex;
  justify-content: space-between;
}

.cart-btn {
  position: relative;
  padding: 14px 35px;
  background: var(--primary);
  color:black;
  border: none;
  border-radius: 50px;
  font-size: 1.1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(255, 107, 107, 0.3);
  flex: 1;
  margin-right: 15px;
  justify-content: center;
}

.cart-btn i {
  margin-right: 10px;
}

.cart-btn:hover {
  background: #ff7f50;
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
}

.delete-btn-large {
  position: relative;
  padding: 14px 35px;
  background: #ff4757;
  color: white;
  border: none;
  border-radius: 50px;
  font-size: 1.1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(255, 107, 107, 0.3);
  flex: 1;
}

.delete-btn-large:hover {
  background: #ff6b81;
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
}

.delete-btn-large i {
  margin-right: 10px;
  font-size: 1.2rem;
}

.confirm-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1010;
}

.confirm-modal {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 500px;
  overflow: hidden;
  box-shadow: 0 15px 40px rgba(0,0,0,0.2);
  animation: modalAppear 0.4s;
}

.confirm-header {
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  padding: 25px;
  text-align: center;
  color: white;
}

.confirm-header i {
  font-size: 3rem;
  margin-bottom: 15px;
}

.confirm-header h3 {
  margin: 0;
  font-size: 1.6rem;
}

.confirm-body {
  padding: 30px;
  text-align: center;
}

.confirm-body p {
  font-size: 1.2rem;
  margin: 12px 0;
  color: #555;
}

.confirm-body p strong {
  color: var(--primary);
}

.confirm-actions {
  display: flex;
  padding: 0 25px 30px;
  gap: 20px;
}

.cancel-btn, .confirm-delete-btn {
  flex: 1;
  padding: 16px;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-btn {
  background: #f8f9fa;
  color: #555;
  border: 1px solid #e9ecef;
  box-shadow: 0 3px 10px rgba(0,0,0,0.05);
}

.cancel-btn:hover {
  background: #e9ecef;
  transform: translateY(-2px);
}

.confirm-delete-btn {
  background: var(--primary);
  color: white;
  border: none;
  box-shadow: 0 5px 15px rgba(255, 107, 107, 0.3);
}

.confirm-delete-btn:hover {
  background: #ff4757;
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(255, 107, 107, 0.4);
}

.bottom-decoration {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 30px;
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
  z-index: -1;
}

/* 自定义勾选框样式 */
.checkbox-container {
  position: absolute;
  top: 15px;
  left: 15px;
  display: block;
  cursor: pointer;
  font-size: 22px;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
  z-index: 10;
}

.checkbox-container input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}

.checkmark {
  position: relative;
  height: 28px;
  width: 28px;
  background-color: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  transition: all 0.3s;
  box-shadow: 0 2px 5px rgba(0,0,0,0.2);
}

.checkbox-container:hover input ~ .checkmark {
  background-color: rgba(255, 255, 255, 0.95);
}

.checkbox-container input:checked ~ .checkmark {
  background-color: var(--primary);
}

.checkmark:after {
  content: "";
  position: absolute;
  display: none;
}

.checkbox-container input:checked ~ .checkmark:after {
  display: block;
}

.checkbox-container .checkmark:after {
  left: 10px;
  top: 6px;
  width: 8px;
  height: 12px;
  border: solid white;
  border-width: 0 3px 3px 0;
  -webkit-transform: rotate(45deg);
  -ms-transform: rotate(45deg);
  transform: rotate(45deg);
}

/* 通知样式 */
.notification {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  padding: 15px 25px;
  border-radius: 30px;
  background: var(--primary);
  color: white;
  box-shadow: 0 5px 20px rgba(0,0,0,0.2);
  z-index: 10000;
  animation: slideUp 0.3s ease-out;
}

.notification.success {
  background: var(--primary);
}

.notification.error {
  background: #ff4757;
}

.fade-out {
  animation: fadeOut 0.5s ease-out forwards;
}

@keyframes slideUp {
  from { bottom: -50px; opacity: 0; }
  to { bottom: 30px; opacity: 1; }
}

@keyframes fadeOut {
  from { opacity: 1; }
  to { opacity: 0; }
}

@media (max-width: 768px) {
  .content-container {
    padding: 20px;
  }
  
  .food-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 20px;
  }
  
  .food-card {
    height: 220px;
  }
  
  .modal-content {
    padding: 20px;
  }
  
  .modal-image {
    height: 250px;
  }
  
  .modal-actions {
    flex-direction: column;
  }
  
  .cart-btn, .delete-btn-large {
    width: 100%;
    margin-bottom: 15px;
    margin-right: 0;
  }
}

@media (max-width: 480px) {
  .food-grid {
    grid-template-columns: 1fr;
  }
  
  .banner-content {
    font-size: 1.1rem;
  }
  
  .category-title {
    font-size: 1.8rem;
  }
}
</style>