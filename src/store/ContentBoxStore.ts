import { defineStore } from 'pinia';

// 定义分类类型
type CategoryType = 'caiping' | 'meiweitang' | 'shuiguo' | 'lingshi';

// 定义内容框项的类型
interface ContentBoxItem {
  id: number;
  imageUrl: string;
  checked: boolean;
  material: string;
}

// 定义状态类型
interface ContentBoxState {
  caipingList: ContentBoxItem[];
  meiweitangList: ContentBoxItem[];
  shuiguoList: ContentBoxItem[];
  lingshiList: ContentBoxItem[];
  isAuthenticated: boolean;
}

export const useContentBoxStore = defineStore('contentBox', {
  state: (): ContentBoxState => ({
    caipingList: [],
    meiweitangList: [],
    shuiguoList: [],
    lingshiList: [],
    isAuthenticated: localStorage.getItem('isLoggedIn') === 'true'
  }),
  actions: {
    login() {
      this.isAuthenticated = true;
      localStorage.setItem('isLoggedIn', 'true');
    },
    logout() {
      this.isAuthenticated = false;
      localStorage.removeItem('isLoggedIn');
    },
    addCaipingBox() {
      this.caipingList.push({
        id: Date.now(),
        imageUrl: '',
        checked: false,
        material: ''
      });
    },
    addMeiweitangBox() {
      this.meiweitangList.push({
        id: Date.now(),
        imageUrl: '',
        checked: false,
        material: ''
      });
    },
    addShuiguoBox() {
      this.shuiguoList.push({
        id: Date.now(),
        imageUrl: '',
        checked: false,
        material: ''
      });
    },
    addLingshiBox() {
      this.lingshiList.push({
        id: Date.now(),
        imageUrl: '',
        checked: false,
        material: ''
      });
    },

    // 更新方法（使用明确的类型）
    updateImageUrl({ category, id, imageUrl }: { category: CategoryType; id: number; imageUrl: string }) {
      const listKey = `${category}List` as keyof ContentBoxState;
      const list = this[listKey] as ContentBoxItem[];
      const item = list.find(item => item.id === id);
      if (item) {
        item.imageUrl = imageUrl;
      }
    },
    
    updateChecked({ category, id, checked }: { category: CategoryType; id: number; checked: boolean }) {
      const listKey = `${category}List` as keyof ContentBoxState;
      const list = this[listKey] as ContentBoxItem[];
      const item = list.find(item => item.id === id);
      if (item) {
        item.checked = checked;
      }
    },
    
    updateMaterial({ category, id, material }: { category: CategoryType; id: number; material: string }) {
      const listKey = `${category}List` as keyof ContentBoxState;
      const list = this[listKey] as ContentBoxItem[];
      const item = list.find(item => item.id === id);
      if (item) {
        item.material = material;
      }
    }
  }
});