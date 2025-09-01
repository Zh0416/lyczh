<template>
  <div class="couple-diary">
    <!-- 浪漫背景装饰 -->
    <div class="romantic-bg">
      <div class="floating-hearts">
        <span class="heart">💖</span>
        <span class="heart">💗</span>
        <span class="heart">💓</span>
        <span class="heart">💞</span>
        <span class="heart">💕</span>
      </div>
    </div>
    
    <!-- 浪漫标题 -->
    <div class="header">
      <h1 class="title">❤️ 我们的美好记忆 ❤️</h1>
      <p class="subtitle">记录每一个甜蜜瞬间</p>
    </div>
    
    <!-- 上传按钮 -->
    <div class="upload-area">
      <input 
        type="file" 
        id="memory-upload" 
        accept="image/*" 
        @change="handleFileUpload" 
        hidden
      />
      <label for="memory-upload" class="romantic-upload-btn">
        <span class="heart-icon">💖</span>
        <span class="btn-text">上传幸福时刻</span>
      </label>
    </div>
    
    <!-- 照片墙 -->
    <div class="memory-wall">
      <div 
        v-for="(memory, index) in memories" 
        :key="index" 
        class="memory-frame"
        :style="{ backgroundImage: `url(${memory.url})` }"
        @click="togglePreview(memory.url)"
      >
        <!-- 浪漫装饰元素 - 修复了朝向问题 -->
        <div class="frame-decoration top-left">❤</div>
        <div class="frame-decoration top-right">❤</div>
        <div class="frame-decoration bottom-left">❤</div>
        <div class="frame-decoration bottom-right">❤</div>
        
        <!-- 删除按钮 -->
        <div class="memory-actions" @click.stop>
          <button 
            class="delete-btn"
            @click="confirmDelete(index)"
            aria-label="删除照片"
          >
            <span class="delete-icon">×</span>
            <span class="delete-tooltip">删除这张照片</span>
          </button>
        </div>
        
        <!-- 照片信息 -->
        <div class="memory-info">
          <span class="memory-date">{{ memory.date }}</span>
          <span class="memory-heart">💗</span>
        </div>
      </div>
    </div>
    
    <!-- 照片预览模态框 - 修改后的版本 -->
    <div v-if="previewVisible" class="preview-modal" @click="closePreview">
      <div class="preview-container" @click.stop>
        <img :src="previewImage" alt="预览图" class="preview-image" />
        <button class="close-preview-btn" @click="closePreview" aria-label="关闭预览">
          <span class="close-icon">×</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'

const memories = ref([])
const previewVisible = ref(false)
const previewImage = ref('')
const API_BASE_URL = 'http://localhost:3000/api' // 后端地址

onMounted(() => {
  loadMemories()
})

const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  if (!file || !file.type.match('image.*')) {
    showToast('请选择图片文件哦~', 'warning')
    return
  }

  try {
    const formData = new FormData()
    formData.append('photo', file)
    
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData
    })
    
    const result = await response.json()
    
    if (response.ok) {
      const newMemory = {
        url: result.photo.url,
        date: getFormattedDate(),
        id: result.photo._id // 存储数据库ID以便后续删除
      }
      memories.value.unshift(newMemory)
      saveMemories()
      showToast('照片添加成功！', 'success')
    } else {
      showToast('上传失败: ' + result.error, 'error')
    }
  } catch (error) {
    showToast('上传失败，请检查网络连接', 'error')
  }
  
  event.target.value = ''
}

const getFormattedDate = () => {
  const now = new Date()
  const options = { year: 'numeric', month: 'long', day: 'numeric' }
  return now.toLocaleDateString('zh-CN', options)
}

const confirmDelete = async (index) => {
  ElMessageBox.confirm('确定要删除这张珍贵的回忆吗？', '确认删除', {
    confirmButtonText: '是的',
    cancelButtonText: '再想想',
    type: 'warning',
    customClass: 'romantic-confirm-dialog',
    confirmButtonClass: 'confirm-delete-btn',
    cancelButtonClass: 'cancel-delete-btn',
    center: true
  }).then(async () => {
    const memory = memories.value[index]
    
    try {
      const response = await fetch(`${API_BASE_URL}/photos/${memory.id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        memories.value.splice(index, 1)
        saveMemories()
        showToast('照片已移入回忆箱', 'success')
      } else {
        const result = await response.json()
        showToast('删除失败: ' + result.error, 'error')
      }
    } catch (error) {
      showToast('删除失败，请检查网络连接', 'error')
    }
  }).catch(() => {
    showToast('我们保留了这份美好', 'info')
  })
}

const showToast = (message, type) => {
  ElMessage({
    message,
    type,
    customClass: 'romantic-message',
    duration: 2000,
    showClose: true
  })
}

const saveMemories = () => {
  localStorage.setItem('coupleMemories', JSON.stringify(memories.value))
}

const loadMemories = async () => {
  try {
    // 首先尝试从后端API加载照片
    const response = await fetch(`${API_BASE_URL}/photos`)
    if (response.ok) {
      const photos = await response.json()
      memories.value = photos.map(photo => ({
        url: photo.url,
        date: new Date(photo.uploadDate).toLocaleDateString('zh-CN', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        }),
        id: photo._id
      }))
      // 保存到本地存储作为备份
      saveMemories()
    } else {
      // 如果后端不可用，尝试从本地存储加载
      fallbackToLocalStorage()
    }
  } catch (error) {
    // 如果后端不可用，尝试从本地存储加载
    fallbackToLocalStorage()
  }
}

const fallbackToLocalStorage = () => {
  const savedMemories = localStorage.getItem('coupleMemories')
  if (savedMemories) {
    memories.value = JSON.parse(savedMemories)
    showToast('已从本地缓存加载照片', 'info')
  }
}

const togglePreview = (imageUrl) => {
  previewImage.value = imageUrl
  previewVisible.value = true
  document.body.style.overflow = 'hidden'
}

const closePreview = () => {
  previewVisible.value = false
  document.body.style.overflow = 'auto'
}
</script>
<style scoped>
.couple-diary {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  font-family: 'Ma Shan Zheng', 'Arial', sans-serif;
  background: linear-gradient(135deg, #fff9f9 0%, #ffeef0 100%);
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

/* 浪漫背景装饰 */
.romantic-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.floating-hearts {
  position: relative;
  width: 100%;
  height: 100%;
}

.heart {
  position: absolute;
  font-size: 1.5rem;
  opacity: 0.3;
  animation: float-heart 15s infinite linear;
}

.heart:nth-child(1) {
  top: 10%;
  left: 5%;
  animation-delay: 0s;
  font-size: 1.2rem;
}

.heart:nth-child(2) {
  top: 25%;
  right: 10%;
  animation-delay: 2s;
  font-size: 1.8rem;
}

.heart:nth-child(3) {
  top: 60%;
  left: 8%;
  animation-delay: 4s;
  font-size: 1.4rem;
}

.heart:nth-child(4) {
  top: 40%;
  right: 5%;
  animation-delay: 6s;
  font-size: 1.6rem;
}

.heart:nth-child(5) {
  top: 75%;
  right: 15%;
  animation-delay: 8s;
  font-size: 1.3rem;
}

@keyframes float-heart {
  0% {
    transform: translateY(0) rotate(0deg);
    opacity: 0.3;
  }
  50% {
    opacity: 0.5;
  }
  100% {
    transform: translateY(-100vh) rotate(360deg);
    opacity: 0;
  }
}

.header {
  text-align: center;
  margin-bottom: 3rem;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.title {
  color: #ff4d6d;
  font-size: 2.8rem;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(255, 77, 109, 0.2);
  position: relative;
  display: inline-block;
  background: linear-gradient(45deg, #ff4d6d, #ff8fab);
  /* 修复：添加标准属性在前，浏览器前缀在后 */
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  padding: 0.5rem 1.5rem;
  border-radius: 20px;
}

.title::before, .title::after {
  content: '✨';
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
}

.title::before {
  left: -2rem;
}

.title::after {
  right: -2rem;
}

.subtitle {
  color: #ff8fab;
  font-size: 1.2rem;
  font-weight: 300;
  background-color: rgba(255, 255, 255, 0.7);
  display: inline-block;
  padding: 0.5rem 1.5rem;
  border-radius: 15px;
  backdrop-filter: blur(5px);
  margin-top: 0.5rem;
}

/* 上传按钮样式 */
.upload-area {
  text-align: center;
  margin-bottom: 3rem;
  position: relative;
  z-index: 1;
}

.romantic-upload-btn {
  display: inline-flex;
  align-items: center;
  padding: 1rem 2.2rem;
  background: linear-gradient(135deg, #ff8fab 0%, #ffb3c6 100%);
  color: white;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1.1rem;
  box-shadow: 0 6px 20px rgba(255, 143, 171, 0.4);
  transition: all 0.3s ease;
  border: none;
  position: relative;
  overflow: hidden;
  z-index: 1;
}

.romantic-upload-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  transition: all 0.6s ease;
  z-index: -1;
}

.romantic-upload-btn:hover::before {
  left: 100%;
}

.romantic-upload-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 25px rgba(255, 143, 171, 0.5);
  background: linear-gradient(135deg, #ff7597 0%, #ff8fab 100%);
}

.romantic-upload-btn:active {
  transform: translateY(1px);
}

.heart-icon {
  margin-right: 0.8rem;
  font-size: 1.3rem;
  animation: float 2s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

/* 照片墙样式 */
.memory-wall {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2.5rem;
  padding: 1.5rem;
  position: relative;
  z-index: 1;
}

.memory-frame {
  height: 350px;
  border-radius: 20px;
  background-size: cover;
  background-position: center;
  position: relative;
  overflow: hidden;
  box-shadow: 0 15px 30px rgba(255, 77, 109, 0.2);
  transition: all 0.4s ease;
  border: 10px solid white;
  background-color: #f8f8f8;
  transform-style: preserve-3d;
  perspective: 1000px;
  cursor: pointer;
}

.memory-frame::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(45deg, rgba(255, 77, 109, 0.1) 0%, transparent 70%);
  opacity: 0;
  transition: all 0.4s ease;
  z-index: 1;
}

.memory-frame:hover {
  transform: translateY(-8px) scale(1.03) rotate(1deg);
  box-shadow: 0 25px 50px rgba(255, 77, 109, 0.3);
}

.memory-frame:hover::before {
  opacity: 1;
}

/* 相框装饰角 - 修复了朝向问题 */
.frame-decoration {
  position: absolute;
  width: 30px;
  height: 30px;
  color: #ff4d6d;
  font-size: 1.5rem;
  opacity: 0.8;
  z-index: 2;
  text-shadow: 0 0 5px rgba(255, 255, 255, 0.8);
}

.top-left {
  top: 5px;
  left: 5px;
  transform: rotate(-45deg);
}

.top-right {
  top: 5px;
  right: 5px;
  transform: rotate(45deg);
}

.bottom-left {
  bottom: 5px;
  left: 5px;
  transform: rotate(-135deg);
}

.bottom-right {
  bottom: 5px;
  right: 5px;
  transform: rotate(135deg);
}

/* 删除按钮改进样式 */
.memory-actions {
  position: absolute;
  top: 15px;
  right: 15px;
  z-index: 3;
}

.delete-btn {
  width: 32px;
  height: 32px;
  background-color: rgba(255, 77, 109, 0.9);
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  position: relative;
  opacity: 0;
  transform: scale(0.8);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
}

.memory-frame:hover .delete-btn {
  opacity: 1;
  transform: scale(1);
}

.delete-btn:hover {
  background-color: rgba(255, 0, 51, 1);
  transform: scale(1.15) !important;
}

.delete-icon {
  display: block;
  font-weight: bold;
  transform: translateY(-1px);
}

.delete-tooltip {
  position: absolute;
  top: -35px;
  right: 50%;
  transform: translateX(50%);
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 5px 10px;
  border-radius: 5px;
  font-size: 0.8rem;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: all 0.3s ease;
}

.delete-btn:hover .delete-tooltip {
  opacity: 1;
  top: -40px;
}

/* 照片信息 */
.memory-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 1.2rem;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 2;
  transform: translateY(100%);
  transition: all 0.3s ease;
}

.memory-frame:hover .memory-info {
  transform: translateY(0);
}

.memory-date {
  font-size: 0.95rem;
  letter-spacing: 0.5px;
}

.memory-heart {
  font-size: 1.3rem;
  animation: heartbeat 1.5s infinite;
}

@keyframes heartbeat {
  0% { transform: scale(1); }
  25% { transform: scale(1.1); }
  50% { transform: scale(1); }
  75% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

/* 照片预览模态框 - 修改后的样式 */
.preview-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(10px);
  animation: fadeIn 0.3s ease;
  cursor: pointer;
}

.preview-container {
  position: relative;
  width: 90%;
  height: 90%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: default;
}

.preview-image {
  width: 70vw;
  height: 60wh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  animation: zoomIn 0.3s ease;
}

.close-preview-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 50px;
  height: 50px;
  background-color: rgba(0, 0, 0, 0.6);
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 2rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  z-index: 1001;
}

.close-preview-btn:hover {
  background-color: rgba(0, 0, 0, 0.8);
  transform: scale(1.1);
}

.close-icon {
  display: block;
  line-height: 1;
  transform: translateY(-1px);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes zoomIn {
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

/* 响应式调整 */
@media (max-width: 768px) {
  .title {
    font-size: 2rem;
  }
  
  .memory-wall {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 1.5rem;
  }
  
  .memory-frame {
    height: 300px;
  }
  
  .romantic-upload-btn {
    padding: 0.8rem 1.8rem;
  }
  
  .header {
    margin-bottom: 2rem;
  }
  
  .preview-container {
    width: 95%;
    height: 85%;
  }
  
  .close-preview-btn {
    top: 10px;
    right: 10px;
    width: 40px;
    height: 40px;
    font-size: 1.5rem;
  }
}
</style>

<style>
/* 全局弹窗样式 */
.romantic-confirm-dialog {
  border-radius: 15px !important;
  background: linear-gradient(135deg, #fff0f3 0%, #ffffff 100%) !important;
  border: none !important;
  box-shadow: 0 10px 30px rgba(255, 77, 109, 0.2) !important;
}

.romantic-confirm-dialog .el-message-box__title {
  color: #ff4d6d !important;
  font-size: 1.2rem !important;
}

.romantic-confirm-dialog .el-message-box__content {
  color: #666 !important;
  font-size: 1rem !important;
}

.confirm-delete-btn {
  background: linear-gradient(135deg, #ff4d6d 0%, #ff8fab 100%) !important;
  border: none !important;
  border-radius: 20px !important;
  padding: 8px 20px !important;
  transition: all 0.3s !important;
  box-shadow: 0 3px 10px rgba(255, 77, 109, 0.3) !important;
}

.confirm-delete-btn:hover {
  background: linear-gradient(135deg, #ff002b 0%, #ff4d6d 100%) !important;
  transform: translateY(-2px) !important;
  box-shadow: 0 5px 15px rgba(255, 77, 109, 0.4) !important;
}

.cancel-delete-btn {
  border-radius: 20px !important;
  padding: 8px 20px !important;
  transition: all 0.3s !important;
  border: 1px solid #ddd !important;
}

.cancel-delete-btn:hover {
  border-color: #ff4d6d !important;
  color: #ff4d6d !important;
  transform: translateY(-2px) !important;
  box-shadow: 0 3px 10px rgba(255, 77, 109, 0.2) !important;
}

.romantic-message {
  border-radius: 10px !important;
  background: #fff0f3 !important;
  border: 1px solid #ffb3c6 !important;
  color: #ff4d6d !important;
  box-shadow: 0 5px 15px rgba(255, 77, 109, 0.15) !important;
  backdrop-filter: blur(5px);
}

.romantic-message .el-message__content {
  color: #ff4d6d !important;
}

.romantic-message .el-message__close {
  color: #ff8fab !important;
}
</style>