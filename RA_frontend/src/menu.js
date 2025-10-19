import {
  DashboardOutlined,
  UserOutlined,
  TeamOutlined,
  FileTextOutlined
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
        title: '仪表板'
      },
      {
        key: '/users',
        title: '用户管理'
      }
    ]
  },
  {
    key: 'sub2',
    title: '患者管理',
    icon: TeamOutlined,
    children: [
      {
        key: '/patients',
        title: '患者列表'
      }
    ]
  },
  {
    key: 'sub3',
    title: '报告管理',
    icon: FileTextOutlined,
    children: [
      {
        key: '/reports',
        title: '报告列表'
      }
    ]
  }
];

export default menuConfig;