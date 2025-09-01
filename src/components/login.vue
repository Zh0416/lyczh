<template>
  <div class="login-container">
    <!-- 樱花装饰 -->
    <div class="sakura-container">
      <div v-for="(sakura, index) in sakuras" :key="index" class="cherry-blossom" :style="sakura.style"></div>
    </div>
    
    <!-- 心形装饰 -->
    <i class="heart fas fa-heart" style="top: 10%; left: 5%; font-size: 40px;"></i>
    <i class="heart fas fa-heart" style="top: 15%; left: 90%; font-size: 30px;"></i>
    <i class="heart fas fa-heart" style="top: 75%; left: 7%; font-size: 50px;"></i>
    <i class="heart fas fa-heart" style="top: 70%; left: 85%; font-size: 25px;"></i>
    <i class="heart fas fa-heart" style="top: 40%; left: 3%; font-size: 35px;"></i>
    <i class="heart fas fa-heart" style="top: 35%; left: 92%; font-size: 45px;"></i>

    <div class="login-box">
      <div class="left-panel">
        <div class="couple-icon">
          <i class="fas fa-heart"></i>
        </div>
        <h2>甜蜜点餐系统</h2>
        <p>与挚爱共享美食，品味浪漫时光</p>
      </div>
      
      <div class="right-panel">
        <div class="app-title">
          <h1>情侣登录</h1>
          <p>请输入您的凭据，开启浪漫之旅</p>
        </div>
        
        <form @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="username">用户名</label>
            <div class="input-with-icon">
              <i class="fas fa-user"></i>
              <input 
                type="text" 
                id="username" 
                v-model="username" 
                placeholder="请输入用户名"
              >
            </div>
          </div>
          
          <div class="form-group">
            <label for="password">密码</label>
            <div class="input-with-icon">
              <i class="fas fa-lock"></i>
              <input 
                type="password" 
                id="password" 
                v-model="password" 
                placeholder="请输入密码"
              >
            </div>
          </div>
          
          <div class="error-message" v-if="errorMessage">
            {{ errorMessage }}
          </div>
          
          <button type="submit" class="btn-login">登录</button>
          
          <div class="love-quote">
            "美食与爱，不可辜负"
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useContentBoxStore } from '@/store/ContentBoxStore';

const username = ref('');
const password = ref('');
const errorMessage = ref('');
const sakuras = ref<any[]>([]);
const router = useRouter();
const store = useContentBoxStore();

// 模拟的用户数据
const validUsername = 'lyczh';
const validPassword = '123456789';

const handleLogin = () => {
  if (!username.value || !password.value) {
    errorMessage.value = '用户名和密码不能为空';
    return;
  }
  
  if (username.value !== validUsername || password.value !== validPassword) {
    errorMessage.value = '用户名或密码错误';
    return;
  }
  
  // 登录成功
  errorMessage.value = '';
  store.login();
  router.push('/daohang');
};

// 创建樱花效果
onMounted(() => {
  const sakuraCount = 25;
  const newSakuras = [];
  
  for (let i = 0; i < sakuraCount; i++) {
    // 随机位置和大小
    const size = Math.random() * 15 + 10;
    const left = Math.random() * 100;
    const top = -Math.random() * 20;
    
    // 随机颜色（粉色系）
    const pinkShade = Math.random() > 0.5 ? '#ffe6f2' : '#ffcce6';
    
    // 随机动画时长
    const animationDuration = Math.random() * 10 + 10;
    
    // 随机动画延迟
    const animationDelay = Math.random() * 5;
    
    newSakuras.push({
      style: {
        width: `${size}px`,
        height: `${size}px`,
        left: `${left}vw`,
        top: `${top}vh`,
        background: pinkShade,
        animationDuration: `${animationDuration}s`,
        animationDelay: `${animationDelay}s`
      }
    });
  }
  
  sakuras.value = newSakuras;
});
</script>

<style scoped>
.login-container {
  background: linear-gradient(135deg, #ffe6f2 0%, #ffcce6 25%, #ffb3d9 50%, #ff99cc 100%);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
  overflow: hidden;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100vw;
  height: 100vh;
}

/* 樱花装饰 */
.sakura-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.cherry-blossom {
  position: absolute;
  border-radius: 50% 0 50% 50%;
  transform: rotate(45deg);
  opacity: 0.7;
  animation: fall linear infinite;
}

@keyframes fall {
  to {
    transform: translateY(100vh) rotate(360deg);
    opacity: 0;
  }
}

.heart {
  position: absolute;
  opacity: 0.1;
  color: #ff66b2;
  animation: float 15s infinite ease-in-out;
  z-index: 1;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  25% {
    transform: translate(20px, 40px) rotate(5deg);
  }
  50% {
    transform: translate(-10px, 70px) rotate(-5deg);
  }
  75% {
    transform: translate(30px, 40px) rotate(5deg);
  }
}

.login-box {
  width: 90%;
  max-width: 1000px;
  height: 85%;
  max-height: 600px;
  display: flex;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
  border-radius: 20px;
  overflow: hidden;
  z-index: 10;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.left-panel {
  flex: 1;
  background: linear-gradient(120deg, rgba(255, 182, 193, 0.85) 0%, rgba(255, 105, 180, 0.85) 100%);
  color: white;
  padding: 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  position: relative;
  overflow: hidden;
  border-radius: 20px 0 0 20px;
}

.left-panel::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 60%);
  transform: rotate(30deg);
}

.left-panel h2 {
  font-size: 32px;
  margin-bottom: 25px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
  position: relative;
}

.left-panel p {
  font-size: 18px;
  line-height: 1.6;
  position: relative;
  max-width: 300px;
}

.couple-icon {
  font-size: 80px;
  margin-bottom: 30px;
  color: #fff;
  text-shadow: 0 0 20px rgba(255, 105, 180, 0.5);
  position: relative;
}

.right-panel {
  flex: 1;
  background: white;
  padding: 40px;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-radius: 0 20px 20px 0;
}

.app-title {
  text-align: center;
  margin-bottom: 30px;
}

/* 修复background-clip兼容性问题 */
.app-title h1 {
  font-size: 32px;
  margin-bottom: 10px;
  background: linear-gradient(to right, #ff66b2, #ff99cc);
  color: transparent;
  -webkit-background-clip: text;
  background-clip: text;
  font-weight: 700;
}

.app-title p {
  color: #888;
  font-size: 16px;
}

.form-group {
  margin-bottom: 20px;
  width: 100%;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #555;
}

.input-with-icon {
  position: relative;
  width: 100%;
}

.input-with-icon i {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: #ff66b2;
  font-size: 16px;
  z-index: 2;
}

.input-with-icon input {
  width: 100%;
  padding: 14px 15px 14px 45px;
  border: 2px solid #ffd6e6;
  border-radius: 12px;
  font-size: 16px;
  transition: all 0.3s;
  background: #fff;
  box-sizing: border-box;
}

.input-with-icon input:focus {
  border-color: #ff66b2;
  outline: none;
  box-shadow: 0 0 0 3px rgba(255, 102, 178, 0.2);
}

.btn-login {
  width: 100%;
  padding: 14px;
  background: linear-gradient(to right, #ff66b2, #ff99cc);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 5px 15px rgba(255, 102, 178, 0.3);
  margin-top: 10px;
}

.btn-login:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(255, 102, 178, 0.4);
}

.btn-login:active {
  transform: translateY(0);
}

.error-message {
  color: #ff3366;
  font-size: 14px;
  margin-top: 15px;
  text-align: center;
  font-weight: 500;
  padding: 10px;
  background: rgba(255, 102, 178, 0.1);
  border-radius: 8px;
  width: 100%;
  box-sizing: border-box;
}

.love-quote {
  text-align: center;
  margin-top: 20px;
  font-style: italic;
  color: #ff66b2;
  font-size: 14px;
}

@media (max-width: 768px) {
  .login-box {
    flex-direction: column;
    max-height: none;
    height: auto;
    border-radius: 20px;
    margin: 20px;
  }
  
  .left-panel {
    padding: 30px 20px;
    border-radius: 20px 20px 0 0;
  }
  
  .right-panel {
    border-radius: 0 0 20px 20px;
  }
  
  .couple-icon {
    font-size: 60px;
    margin-bottom: 20px;
  }
}

@media (max-width: 480px) {
  .login-box {
    width: 95%;
    margin: 10px;
  }
  
  .left-panel, .right-panel {
    padding: 25px 15px;
  }
  
  .left-panel h2 {
    font-size: 26px;
  }
  
  .app-title h1 {
    font-size: 28px;
  }
}
</style>