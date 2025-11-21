import {
  DashboardOutlined,
  TeamOutlined,
  FileTextOutlined,
  SettingOutlined,
  BankOutlined,
} from '@ant-design/icons-vue';

// 菜单配置文件
export const menuConfig = [
  {
    key: 'sub1',
    title: '系统管理',
    icon: DashboardOutlined,
    children: [
      {
        key: '/dashboard',
        title: '仪表板',
      },
    ],
  },
  {
    key: 'sub2',
    title: '患者管理',
    icon: TeamOutlined,
    children: [
      {
        key: '/patients',
        title: '患者列表',
      },
    ],
  },
  {
    key: 'sub3',
    title: '医院管理',
    icon: BankOutlined,
    children: [
      {
        key: '/hospitals',
        title: '医院列表',
      },
    ],
  },
  {
    key: 'sub4',
    title: '模板管理',
    icon: SettingOutlined,
    children: [
      {
        key: '/templates',
        title: '模板列表',
      },
    ],
  },
  {
    key: 'sub5',
    title: '报告管理',
    icon: FileTextOutlined,
    children: [
      {
        key: '/reports',
        title: '报告列表',
      },
    ],
  },
];

export default menuConfig;
