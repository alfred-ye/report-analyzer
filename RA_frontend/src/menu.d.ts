import type { DefineComponent } from 'vue';

export interface MenuItem {
  key: string;
  title: string;
  icon?: DefineComponent;
  children?: ChildMenuItem[];
}

export interface ChildMenuItem {
  key: string;
  title: string;
}

declare const menuConfig: MenuItem[];

export default menuConfig;
