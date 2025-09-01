<template>
  <div class="add-container">
    <!-- 顶部装饰性横幅 -->
    <div class="decorative-banner">
      <div class="banner-content">
        <i class="fas fa-utensils"></i>
        <span>添加美味 · 分享幸福</span>
        <i class="fas fa-heart"></i>
      </div>
    </div>
    
    <div class="add-content">
      <h1 class="add-title">
        <i class="fas fa-plus-circle"></i>
        <span class="title-text">添加新内容</span>
        <div class="title-decoration"></div>
      </h1>
      
      <!-- 分类选择按钮 -->
      <div class="category-buttons">
        <button 
          v-for="category in categories" 
          :key="category" 
          @click="activeCategory = category"
          :class="{ active: activeCategory === category }"
          class="category-btn"
        >
          <i :class="getCategoryIcon(category)"></i>
          <span>添加{{ category }}</span>
          <div class="btn-decoration"></div>
        </button>
      </div>
      
      <!-- 添加表单 -->
      <div class="add-form-container" v-if="activeCategory">
        <div class="form-header">
          <h2>
            <i :class="getCategoryIcon(activeCategory)"></i>
            添加{{ activeCategory }}>
          </h2>
          <div class="form-decoration"></div>
        </div>
        
        <div class="add-form">
          <div class="form-group">
            <label for="itemName">
              <i class="fas fa-tag"></i>
              名称：
            </label>
            <div class="input-with-icon">
              <i class="fas fa-pencil-alt"></i>
              <input 
                type="text" 
                id="itemName" 
                v-model="newItem.name" 
                placeholder="请输入菜品名称..."
              />
            </div>
          </div>
          
          <div class="form-group">
            <label for="ingredients">
              <i class="fas fa-carrot"></i>
              食材：
            </label>
            <div class="textarea-with-icon">
              <i class="fas fa-list"></i>
              <textarea 
                id="ingredients" 
                v-model="newItem.ingredients" 
                placeholder="请输入食材，每行一种..."
                rows="4"
              ></textarea>
            </div>
          </div>
          
          <div class="form-group">
            <label>
              <i class="fas fa-camera"></i>
              图片：
            </label>
            <div class="image-upload">
              <label for="imageUpload" class="upload-btn">
                <div class="upload-icon">
                  <i class="fas fa-cloud-upload-alt"></i>
                </div>
                <div class="upload-text">选择图片</div>
              </label>
              <input 
                type="file" 
                id="imageUpload" 
                accept="image/*" 
                @change="handleImageUpload"
                hidden
              />
              <div class="image-preview" v-if="newItem.image">
                <img :src="newItem.image" alt="预览图" />
                <button @click="newItem.image = ''" class="remove-btn">
                  <i class="fas fa-times"></i>
                </button>
              </div>
            </div>
          </div>
          
          <button class="submit-btn" @click="addItem">
            <i class="fas fa-check"></i>
            <span style="color: black;">添加{{ activeCategory }}</span>
            <div class="btn-hover-effect"></div>
          </button>
        </div>
      </div>
      
      <!-- 添加提示 -->
      <div class="add-tips" v-else>
        <div class="tip-card">
          <div class="tip-icon">
            <i class="fas fa-lightbulb"></i>
          </div>
          <div class="tip-content">
            <h3>使用提示</h3>
            <div class="tip-item">
              <i class="fas fa-hand-point-up"></i>
              <p>点击上方按钮选择要添加的内容分类</p>
            </div>
            <div class="tip-item">
              <i class="fas fa-keyboard"></i>
              <p>每个内容需要填写名称、食材和图片</p>
            </div>
            <div class="tip-item">
              <i class="fas fa-images"></i>
              <p>添加的内容会在相应分类页面显示</p>
            </div>
            <div class="tip-item">
              <i class="fas fa-edit"></i>
              <p>长按卡片或点击详情可编辑内容</p>
            </div>
          </div>
        </div>
      </div>
       <div class="logout-section">
      <button @click="handleLogout" class="btn-logout">
        <i class="fas fa-sign-out-alt"></i>
        退出登录
      </button>
    </div>
    </div>
    
    <!-- 底部装饰 -->
    <div class="bottom-decoration"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import type { FoodItem } from '@/types/shopping-cart';
import { useRouter } from 'vue-router';
import { useContentBoxStore } from '@/store/ContentBoxStore';

const router = useRouter();
const store = useContentBoxStore();

const handleLogout = () => {
  store.logout();
  router.push('/login');
};

type CategoryType = '菜品' | '美味汤' | '水果' | '零食';

const categories: CategoryType[] = ['菜品', '美味汤', '水果', '零食'];
const activeCategory = ref<CategoryType | null>(null);
const isLoading = ref(false); // 添加加载状态

const getCategoryIcon = (category: CategoryType): string => {
  const icons = {
    '菜品': 'fas fa-utensils',
    '美味汤': 'fas fa-mug-hot',
    '水果': 'fas fa-apple-alt',
    '零食': 'fas fa-cookie'
  };
  return icons[category];
};

interface NewItem {
  name: string;
  ingredients: string;
  image: string;
}

const newItem = reactive<NewItem>({
  name: '',
  ingredients: '',
  image: ''
});

const handleImageUpload = (event: Event): void => {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        newItem.image = e.target.result as string;
      }
    };
    reader.readAsDataURL(input.files[0]);
  }
};

// 修改后的添加函数 - 发送到后端
const addItem = async (): Promise<void> => {
  if (!activeCategory.value) {
    alert('请选择分类！');
    return;
  }
  
  if (!newItem.name || !newItem.ingredients || !newItem.image) {
    alert('请填写完整信息！');
    return;
  }
  
  isLoading.value = true; // 开始加载
  
  try {
    const foodItem: FoodItem = {
      id: Date.now(),
      type: activeCategory.value,
      name: newItem.name,
      ingredients: newItem.ingredients.split('\n').filter(line => line.trim()),
      image: newItem.image
    };
    
    // 发送POST请求到后端
    const response = await fetch('https://xuh9vlc120.hzh.sealos.run/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(foodItem),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP错误! 状态: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('添加成功:', result);
    
    // 重置表单
    newItem.name = '';
    newItem.ingredients = '';
    newItem.image = '';
    
    alert(`${activeCategory.value}添加成功！`);
  } catch (error) {
    console.error('添加失败:', error);
    
    // 安全的错误消息处理
    let errorMessage = '添加失败，请检查网络连接后重试';
    if (error instanceof Error) {
      errorMessage = `添加失败: ${error.message}`;
    } else if (typeof error === 'string') {
      errorMessage = `添加失败: ${error}`;
    }
    
    alert(errorMessage);
  } finally {
    isLoading.value = false; // 结束加载
  }
};
</script>
<style scoped>
/* 基础样式 */
:root {
  --primary: #ff6b6b;
  --secondary: #4ecdc4;
  --accent: #ffbe0b;
  --light: #f7f9fc;
  --dark: #2d3436;
  --success: #1dd1a1;
}

.add-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 20px 40px;
  position: relative;
  overflow: hidden;
}

/* 顶部装饰横幅 */
.decorative-banner {
  background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);
  height: 80px;
  border-radius: 0 0 50% 50% / 0 0 100% 100%;
  margin-bottom: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 5px 15px rgba(255, 107, 107, 0.2);
}

.banner-content {
  display: flex;
  align-items: center;
  color: white;
  font-size: 1.4rem;
  font-weight: 500;
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.banner-content i {
  margin: 0 15px;
  font-size: 1.8rem;
}

/* 标题样式 */
.add-title {
  text-align: center;
  color: var(--dark);
  margin-bottom: 35px;
  font-size: 2.2rem;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.add-title i {
  font-size: 2.8rem;
  color: var(--primary);
  margin-bottom: 15px;
}

.title-text {
  position: relative;
  z-index: 2;
}

.title-decoration {
  position: absolute;
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, rgba(255, 107, 107, 0.15) 0%, rgba(78, 205, 196, 0.15) 100%);
  border-radius: 50%;
  top: -30px;
  z-index: 1;
}

/* 分类按钮样式 */
.category-buttons {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.category-btn {
  position: relative;
  padding: 20px 15px;
  border: none;
  border-radius: 15px;
  background: var(--light);
  color: var(--dark);
  font-size: 1.1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 5px 15px rgba(0,0,0,0.05);
  overflow: hidden;
  z-index: 1;
}

.category-btn i {
  font-size: 2rem;
  margin-bottom: 10px;
  color: var(--primary);
  transition: all 0.3s ease;
}

.category-btn span {
  position: relative;
  z-index: 2;
}

.btn-decoration {
  position: absolute;
  width: 100%;
  height: 0;
  bottom: 0;
  left: 0;
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  transition: height 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  z-index: 0;
}

.category-btn:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
}

.category-btn:hover i {
  color: white;
  transform: scale(1.1);
}

.category-btn:hover .btn-decoration {
  height: 100%;
}

.category-btn.active {
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  color: white;
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(255, 107, 107, 0.3);
}

.category-btn.active i {
  color: white;
}

.category-btn.active .btn-decoration {
  height: 100%;
}

/* 表单容器 */
.add-form-container {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 15px 40px rgba(0,0,0,0.08);
  position: relative;
  overflow: hidden;
}

.form-header {
  margin-bottom: 30px;
  position: relative;
}

.form-header h2 {
  color: var(--dark);
  margin: 0 0 15px;
  font-size: 1.8rem;
  display: flex;
  align-items: center;
}

.form-header h2 i {
  color: var(--primary);
  margin-right: 15px;
  font-size: 1.8rem;
}

.form-decoration {
  position: absolute;
  width: 80px;
  height: 4px;
  background: linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%);
  border-radius: 2px;
  bottom: 0;
  left: 0;
}

/* 表单元素 */
.add-form {
  display: grid;
  gap: 25px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  font-weight: 500;
  color: var(--dark);
  font-size: 1.1rem;
}

.form-group label i {
  margin-right: 10px;
  color: var(--primary);
  width: 25px;
  text-align: center;
}

.input-with-icon,
.textarea-with-icon {
  position: relative;
}

.input-with-icon i,
.textarea-with-icon i {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: #aaa;
  font-size: 1.1rem;
}

.input-with-icon input,
.textarea-with-icon textarea {
  width: 100%;
  padding: 15px 15px 15px 45px;
  border: 1px solid #e0e6ed;
  border-radius: 12px;
  font-size: 1rem;
  transition: all 0.3s;
  background: #f9fbfd;
}

.textarea-with-icon textarea {
  padding-top: 15px;
  min-height: 120px;
  resize: vertical;
}

.input-with-icon input:focus,
.textarea-with-icon textarea:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(255, 107, 107, 0.2);
  background: white;
}

/* 图片上传 */
.image-upload {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
}

.upload-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 150px;
  height: 150px;
  background: #f8f9ff;
  border: 2px dashed #d1d8ff;
  border-radius: 15px;
  cursor: pointer;
  transition: all 0.3s;
}

.upload-btn:hover {
  background: #edf0ff;
  border-color: var(--primary);
}

.upload-icon {
  font-size: 2.5rem;
  color: #a5b4fc;
  margin-bottom: 10px;
  transition: all 0.3s;
}

.upload-btn:hover .upload-icon {
  color: var(--primary);
  transform: translateY(-5px);
}

.upload-text {
  color: #5a67d8;
  font-weight: 500;
}

.image-preview {
  position: relative;
  width: 150px;
  height: 150px;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(255, 107, 107, 0.9);
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}

.remove-btn:hover {
  background: #ff4757;
  transform: scale(1.1);
}

/* 提交按钮 */
.submit-btn {
  position: relative;
  display: block;
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1.2rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  overflow: hidden;
  margin-top: 15px;
  box-shadow: 0 5px 15px rgba(255, 107, 107, 0.3);
}

.submit-btn i {
  margin-right: 10px;
}

.btn-hover-effect {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: all 0.6s;
}

.submit-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
}

.submit-btn:hover .btn-hover-effect {
  left: 100%;
}

/* 提示卡片 */
.add-tips {
  display: flex;
  justify-content: center;
}

.tip-card {
  background: linear-gradient(135deg, #e0f7fa 0%, #f5f5f5 100%);
  border-radius: 20px;
  padding: 30px;
  width: 100%;
  max-width: 600px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.tip-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4db6ac 0%, #80deea 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.tip-icon i {
  color: white;
  font-size: 2.5rem;
}

.tip-content {
  width: 100%;
}

.tip-content h3 {
  text-align: center;
  color: #00897b;
  margin-top: 0;
  margin-bottom: 25px;
  font-size: 1.6rem;
}

.tip-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 18px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 12px;
  transition: all 0.3s;
}

.tip-item:hover {
  transform: translateX(5px);
  background: rgba(255, 255, 255, 0.9);
}

.tip-item i {
  font-size: 1.4rem;
  color: #4db6ac;
  margin-right: 15px;
  min-width: 30px;
  text-align: center;
  padding-top: 3px;
}

.tip-item p {
  color: #555;
  margin: 0;
  font-size: 1.1rem;
  line-height: 1.5;
}

/* 底部装饰 */
.bottom-decoration {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 30px;
  background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
  z-index: -1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .category-buttons {
    grid-template-columns: 1fr 1fr;
  }
  
  .add-form-container {
    padding: 20px;
  }
  
  .tip-card {
    padding: 20px;
  }
}

@media (max-width: 480px) {
  .category-buttons {
    grid-template-columns: 1fr;
  }
  
  .banner-content {
    font-size: 1.1rem;
  }
  
  .add-title {
    font-size: 1.8rem;
  }
}
.logout-section {
  margin-top: 30px;
  padding: 20px;
  border-top: 1px solid #eee;
  text-align: center;
}

.btn-logout {
  padding: 10px 20px;
  background: linear-gradient(to right, #ff6b6b, #ee5a52);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-logout:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(255, 107, 107, 0.4);
}

.btn-logout i {
  margin-right: 8px;
}
</style>
