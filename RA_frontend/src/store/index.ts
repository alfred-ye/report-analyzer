import { createPinia } from 'pinia';
import type { App } from 'vue';
import { useUserStore } from './userStore';

const pinia = createPinia();

export default pinia;

export { useUserStore };

export function setupStore(app: App) {
  app.use(pinia);
}
