<template>
  <div class="shopping-cart">
    <!-- 购物车图标和数量指示器 -->
    <div class="cart-icon" @click="toggleCart">
      <i class="fas fa-shopping-cart"></i>
      <span class="item-count">{{ cartItems.length }}</span>
    </div>
    
    <!-- 购物车内容弹出层 -->
    <div class="cart-dropdown" v-if="isOpen">
      <div class="cart-header">
        <h3>购物车</h3>
        <button @click="toggleCart" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="cart-items">
        <div v-if="cartItems.length === 0" class="empty-cart">
          <i class="fas fa-shopping-basket"></i>
          <p>购物车是空的</p>
        </div>
        
        <div v-else>
          <div v-for="item in cartItems" :key="item.id" class="cart-item">
            <img :src="item.image" :alt="item.name" class="item-image">
            <div class="item-details">
              <h4>{{ item.name }}</h4>
              <p class="ingredients" v-if="item.ingredients">食材: {{ item.ingredients }}</p>
              <button @click="removeFromCart(item)" class="remove-btn">
                <i class="fas fa-trash-alt"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div class="cart-footer" v-if="cartItems.length > 0">
        <div class="email-input">
          <input 
            type="email" 
            v-model="recipientEmail" 
            placeholder="输入接收邮箱"
            required
          >
        </div>
        <button class="checkout-btn" @click="sendCartItems">提交订单</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { onClickOutside } from '@vueuse/core';

interface FoodItem {
  id: string;
  name: string;
  ingredients?: string;
  image?: string;
  price?: number;
}

// 购物车状态
const isOpen = ref(false);
const cartItems = ref<FoodItem[]>([]);
const recipientEmail = ref('376610034@qq.com'); // 默认接收邮箱

// DOM引用
const cartDropdown = ref(null);

// 点击外部关闭购物车
onClickOutside(cartDropdown, () => {
  isOpen.value = false;
});

// 加载本地存储的购物车数据
onMounted(() => {
  const storedCart = localStorage.getItem('shoppingCart');
  if (storedCart) {
    cartItems.value = JSON.parse(storedCart);
  }
});

// 切换购物车显示状态
const toggleCart = () => {
  isOpen.value = !isOpen.value;
};

// 从购物车移除商品
const removeFromCart = (item: FoodItem) => {
  cartItems.value = cartItems.value.filter(cartItem => cartItem.id !== item.id);
  saveCartToLocalStorage();
};

// 保存购物车到本地存储
const saveCartToLocalStorage = () => {
  localStorage.setItem('shoppingCart', JSON.stringify(cartItems.value));
};

// 提交购物车数据
const sendCartItems = async () => {
  if (cartItems.value.length === 0) {
    alert('购物车为空！');
    return;
  }

  if (!recipientEmail.value || !/^\S+@\S+\.\S+$/.test(recipientEmail.value)) {
    alert('请输入有效的邮箱地址');
    return;
  }

  try {
    // 构造邮件内容 - 只包含名称和食材
    const emailContent = {
      items: cartItems.value.map(item => ({
        name: item.name,
        ingredients: item.ingredients || '无'
      })),
      orderTime: new Date().toLocaleString()
    };

    // 使用 FormSubmit.co 发送数据
    const response = await fetch('https://formsubmit.co/ajax/376610034@qq.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        _replyto: recipientEmail.value,
        _subject: `购物车订单 - ${new Date().toLocaleDateString()}`,
        message: `
          🛒 购物车订单详情 🛒
          ======================
          ${emailContent.items.map(item => `
          🍽️ **${item.name}**
          🥗 食材：${item.ingredients}
          `).join('\n')}
          ======================
          ⏰ 订单时间：${emailContent.orderTime}
        `,
        _template: 'table' // 仍然使用 table 模板，但内容已经是优化后的文本
      })
    });

    const result = await response.json();
    
    if (result.success) {
      alert('订单已成功提交至邮箱！');
      // 清空购物车
      cartItems.value = [];
      localStorage.removeItem('shoppingCart');
      isOpen.value = false;
    } else {
      throw new Error(result.message || '提交失败');
    }
  } catch (error) {
    console.error('提交失败:', error);
    alert(`提交失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
};

// 暴露方法给父组件
defineExpose({
  cartItems,
  isInCart: (item: FoodItem) => cartItems.value.some(cartItem => cartItem.id === item.id),
  addToCart: (item: FoodItem) => {
    if (!cartItems.value.some(cartItem => cartItem.id === item.id)) {
      cartItems.value.push(item);
      saveCartToLocalStorage();
    }
  },
  removeFromCart,
  getCartItems: () => [...cartItems.value]
});
</script>

<style scoped>
.shopping-cart {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 999;
}

.cart-icon {
  right: 3vw;
  top: 45px;
  position: relative;
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: pink;
  font-size: 1.5rem;
  cursor: pointer;
  box-shadow: 0 5px 15px rgba(0,0,0,0.2);
  transition: all 0.3s;
}

.cart-icon:hover {
  transform: scale(1.1);
}

.item-count {
  position: absolute;
  top: -5px;
  right: -5px;
  background: white;
  color: var(--primary);
  width: 25px;
  height: 25px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: bold;
}

.cart-dropdown {
  position: absolute;
  top: 15vh;
  right: 0;
  width: 350px;
  max-height: 50vh;
  background: white;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.15);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  color: white;
}

.cart-header h3 {
  margin: 0;
  font-size: 1.2rem;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 1.2rem;
  cursor: pointer;
}

.cart-items {
  padding: 10px;
  overflow-y: auto;
  flex-grow: 1;
}

.empty-cart {
  text-align: center;
  padding: 30px;
  color: #888;
}

.empty-cart i {
  font-size: 3rem;
  margin-bottom: 15px;
  opacity: 0.5;
}

.empty-cart p {
  margin: 0;
  font-size: 1rem;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid #eee;
  gap: 15px;
}

.item-image {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
}

.item-details {
  flex: 1;
}

.item-details h4 {
  margin: 0 0 5px;
  font-size: 1rem;
}

.ingredients {
  margin: 0;
  font-size: 0.8rem;
  color: #666;
}

.remove-btn {
  background: none;
  border: none;
  color: #ff6b6b;
  cursor: pointer;
  font-size: 1rem;
  padding: 5px;
}

.cart-footer {
  padding: 15px;
  background: #f9f9f9;
  border-top: 1px solid #eee;
}

.email-input {
  margin-bottom: 10px;
}

.email-input input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
}

.checkout-btn {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  color: pink;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s;
}

.checkout-btn:hover {
  opacity: 0.9;
  transform: translateY(-2px);
}

@media (max-width: 480px) {
  .cart-dropdown {
    width: 300px;
    right: -20px;
  }
  
  .cart-icon {
    width: 45px;
    height: 45px;
  }
}
</style>