<template>
  <div class="couple-diary">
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
      >
        <!-- 浪漫装饰元素 -->
        <div class="frame-decoration top-left"></div>
        <div class="frame-decoration top-right"></div>
        <div class="frame-decoration bottom-left"></div>
        <div class="frame-decoration bottom-right"></div>
        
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
  </div>
</template>

<script>
import { ElMessageBox, ElMessage } from 'element-plus'

export default {
  name: 'CoupleDiary',
  data() {
    return {
      memories: []
    }
  },
  created() {
    this.loadMemories()
  },
  methods: {
    handleFileUpload(event) {
      const file = event.target.files[0]
      if (!file || !file.type.match('image.*')) {
        this.showToast('请选择图片文件哦~', 'warning')
        return
      }
      
      const reader = new FileReader()
      reader.onload = (e) => {
        const newMemory = {
          url: e.target.result,
          date: this.getFormattedDate()
        }
        this.memories.unshift(newMemory)
        this.saveMemories()
        this.showToast('照片添加成功！', 'success')
      }
      reader.onerror = () => {
        this.showToast('照片读取失败，请重试', 'error')
      }
      reader.readAsDataURL(file)
      
      event.target.value = ''
    },
    
    getFormattedDate() {
      const now = new Date()
      const options = { year: 'numeric', month: 'long', day: 'numeric' }
      return now.toLocaleDateString('zh-CN', options)
    },
    
    confirmDelete(index) {
      ElMessageBox.confirm('确定要删除这张珍贵的回忆吗？', '确认删除', {
        confirmButtonText: '是的',
        cancelButtonText: '再想想',
        type: 'warning',
        customClass: 'romantic-confirm-dialog',
        confirmButtonClass: 'confirm-delete-btn',
        cancelButtonClass: 'cancel-delete-btn',
        center: true
      }).then(() => {
        this.memories.splice(index, 1)
        this.saveMemories()
        this.showToast('照片已移入回忆箱', 'success')
      }).catch(() => {
        this.showToast('我们保留了这份美好', 'info')
      })
    },
    
    showToast(message, type) {
      ElMessage({
        message,
        type,
        customClass: 'romantic-message',
        duration: 2000,
        showClose: true
      })
    },
    
    saveMemories() {
      localStorage.setItem('coupleMemories', JSON.stringify(this.memories))
    },
    
    loadMemories() {
      const savedMemories = localStorage.getItem('coupleMemories')
      if (savedMemories) {
        this.memories = JSON.parse(savedMemories)
      }
    }
  }
}
</script>

<style scoped>
.couple-diary {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  font-family: 'Ma Shan Zheng', 'Arial', sans-serif;
  background-color: #fff9f9;
  min-height: 100vh;
}

.header {
  text-align: center;
  margin-bottom: 3rem;
  position: relative;
}

.title {
  color: #ff4d6d;
  font-size: 2.8rem;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(255, 77, 109, 0.2);
  position: relative;
  display: inline-block;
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
}

/* 上传按钮样式 */
.upload-area {
  text-align: center;
  margin-bottom: 3rem;
}

.romantic-upload-btn {
  display: inline-flex;
  align-items: center;
  padding: 0.8rem 1.8rem;
  background: linear-gradient(135deg, #ff8fab 0%, #ffb3c6 100%);
  color: white;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1.1rem;
  box-shadow: 0 4px 20px rgba(255, 143, 171, 0.3);
  transition: all 0.3s ease;
  border: none;
  position: relative;
  overflow: hidden;
}

.romantic-upload-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 25px rgba(255, 143, 171, 0.4);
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
  gap: 2rem;
  padding: 1rem;
}

.memory-frame {
  height: 350px;
  border-radius: 15px;
  background-size: cover;
  background-position: center;
  position: relative;
  overflow: hidden;
  box-shadow: 0 15px 30px rgba(255, 77, 109, 0.15);
  transition: all 0.4s ease;
  border: 12px solid white;
  background-color: #f8f8f8;
}

.memory-frame:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 20px 40px rgba(255, 77, 109, 0.25);
}

/* 相框装饰角 */
.frame-decoration {
  position: absolute;
  width: 40px;
  height: 40px;
  background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23ff4d6d"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>');
  background-size: contain;
  opacity: 0.8;
}

.top-left {
  top: 10px;
  left: 10px;
}

.top-right {
  top: 10px;
  right: 10px;
  transform: rotate(90deg);
}

.bottom-left {
  bottom: 10px;
  left: 10px;
  transform: rotate(270deg);
}

.bottom-right {
  bottom: 10px;
  right: 10px;
  transform: rotate(180deg);
}

/* 删除按钮改进样式 */
.memory-actions {
  position: absolute;
  top: 15px;
  right: 15px;
  z-index: 3;
}

.delete-btn {
  width: 30px;
  height: 30px;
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
}

.memory-frame:hover .delete-btn {
  opacity: 1;
  transform: scale(1);
}

.delete-btn:hover {
  background-color: rgba(255, 0, 51, 1);
  transform: scale(1.1) !important;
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

/* 响应式调整 */
@media (max-width: 768px) {
  .title {
    font-size: 2rem;
  }
  
  .memory-wall {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  }
  
  .memory-frame {
    height: 300px;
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
  background: #ff4d6d !important;
  border-color: #ff4d6d !important;
  border-radius: 20px !important;
  padding: 8px 20px !important;
  transition: all 0.3s !important;
}

.confirm-delete-btn:hover {
  background: #ff002b !important;
  transform: translateY(-2px) !important;
  box-shadow: 0 3px 10px rgba(255, 77, 109, 0.3) !important;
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
}

.romantic-message {
  border-radius: 10px !important;
  background: #fff0f3 !important;
  border: 1px solid #ffb3c6 !important;
  color: #ff4d6d !important;
  box-shadow: 0 5px 15px rgba(255, 77, 109, 0.15) !important;
}

.romantic-message .el-message__content {
  color: #ff4d6d !important;
}

.romantic-message .el-message__close {
  color: #ff8fab !important;
}
</style>