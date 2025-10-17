<template>
  <div class="system">
    <!-- 系统概览卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <h3>5</h3>
              <p>管理员数量</p>
            </div>
            <div class="stat-icon" style="background-color: #409EFF;">
              <i class="el-icon-user" style="font-size: 24px;"></i>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <h3>1,256</h3>
              <p>今日日志</p>
            </div>
            <div class="stat-icon" style="background-color: #67C23A;">
              <i class="el-icon-document" style="font-size: 24px;"></i>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <h3>99.8%</h3>
              <p>系统稳定性</p>
            </div>
            <div class="stat-icon" style="background-color: #E6A23C;">
              <i class="el-icon-odometer" style="font-size: 24px;"></i>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <h3>256GB</h3>
              <p>存储使用</p>
            </div>
            <div class="stat-icon" style="background-color: #F56C6C;">
              <i class="el-icon-folder-opened" style="font-size: 24px;"></i>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 系统监控图表 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>系统性能监控</span>
          </template>
          <div ref="performanceChart" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>存储使用情况</span>
          </template>
          <div ref="storageChart" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 系统管理选项卡 -->
    <el-card>
      <el-tabs v-model="activeTab">
        <!-- 系统配置 -->
        <el-tab-pane label="系统配置" name="config">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-card>
                <template #header>
                  <span>基础配置</span>
                </template>
                <div style="height: 330px">
                  <el-form :model="systemConfig" label-width="120px">
                    <el-form-item label="系统名称">
                      <el-input v-model="systemConfig.systemName" />
                    </el-form-item>
                    <el-form-item label="系统描述">
                      <el-input v-model="systemConfig.systemDesc" type="textarea" rows="3" />
                    </el-form-item>
                    <el-form-item label="客服电话">
                      <el-input v-model="systemConfig.servicePhone" />
                    </el-form-item>
                    <el-form-item label="客服邮箱">
                      <el-input v-model="systemConfig.serviceEmail" />
                    </el-form-item>
                    <el-form-item>
                      <el-button type="primary" @click="saveConfig">保存配置</el-button>
                    </el-form-item>
                  </el-form>
                </div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card>
                <template #header>
                  <span>业务配置</span>
                </template>
                <div style="height: 330px">
                  <el-form :model="businessConfig" label-width="120px">
                    <el-form-item label="积分兑换比例">
                      <el-input v-model="businessConfig.pointsRatio">
                        <template slot="suffix"><span class="form-tip">1元 = X积分</span></template>
                      </el-input>

                    </el-form-item>
                    <el-form-item label="最小提现金额">
                      <el-input v-model="businessConfig.minWithdraw">
                        <template slot="suffix"><span class="form-tip">元</span></template>
                      </el-input>
                    </el-form-item>
                    <el-form-item label="提现手续费">
                      <el-input v-model="businessConfig.withdrawFee">
                        <template slot="suffix"><span class="form-tip">%</span></template>
                      </el-input>
                    </el-form-item>
                    <el-form-item label="新用户奖励">
                      <el-input v-model="businessConfig.newUserBonus">
                        <template slot="suffix"><span class="form-tip">积分</span></template>
                      </el-input>
                    </el-form-item>
                    <el-form-item>
                      <el-button type="primary" @click="saveBusinessConfig">保存配置</el-button>
                    </el-form-item>
                  </el-form>
                </div>
              </el-card>
            </el-col>
          </el-row>

          <el-card style="margin-top: 20px;">
            <template #header>
              <span>回收价格配置</span>
            </template>
            <el-table :data="tablePriceConfig">
              <el-table-column label="回收类型" min-width="120">
                <template slot-scope="scope">
                  <template v-if="editingIndex === scope.$index">
                    <el-input v-model="scope.row.type" size="small" />
                  </template>
                  <template v-else>
                    {{ scope.row.type }}
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="名称" min-width="120">
                <template slot-scope="scope">
                  <template v-if="editingIndex === scope.$index">
                    <el-input v-model="scope.row.garbageName" size="small" />
                  </template>
                  <template v-else>
                    {{ scope.row.garbageName }}
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="价格" min-width="200">
                <template slot-scope="scope">
                  <el-input-number v-model="scope.row.price" :precision="2" :step="0.1" :min="0" size="small" />
                  <span style="margin-left: 8px;">积分/kg</span>
                </template>
              </el-table-column>
              <el-table-column label="状态" min-width="100">
                <template slot-scope="scope">
                  <el-switch v-model="scope.row.status" :inactive-value="0" :active-value="1" />
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="更新时间" min-width="200">
                <template slot-scope="scope">
                  {{ scope.row.createTime || '—' }}
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="100">
                <template slot-scope="scope">
                  <template v-if="editingIndex === scope.$index">
                    <el-button type="text" size="small" @click="savePriceConfig">保存</el-button>
                    <el-button type="text" size="small" @click="cancelEdit">取消</el-button>
                  </template>
                  <template v-else>
                    <el-button type="text" text @click="editPriceRow(scope.$index)">编辑</el-button>
                  </template>
                </template>
              </el-table-column>
            </el-table>
            <div style="margin-top: 20px;">
              <el-button type="primary" @click="addPriceRow">新增价格配置</el-button>
              <!-- <el-button type="primary" @click="savePriceConfig">保存价格配置</el-button> -->
            </div>
          </el-card>
        </el-tab-pane>
        <!-- 权限管理 -->
        <el-tab-pane label="权限管理" name="permission">
          <div class="tab-header">
            <el-row :gutter="20">
              <el-col :span="16">
                <el-input prefix-icon="el-icon-search" v-model="permissionSearch" placeholder="搜索管理员名称" clearable
                  style="width: 300px;">

                </el-input>
              </el-col>
              <el-col :span="8" class="text-right">
                <el-button type="primary" @click="addAdmin">
                  <i class="el-icon-plus"></i>
                  添加管理员
                </el-button>
              </el-col>
            </el-row>
          </div>

          <el-table :data="adminList" v-loading="adminLoading">
            <el-table-column prop="id" label="ID" width="60" />
            <el-table-column label="头像" width="80">
              <template slot-scope="scope">
                <el-avatar :src="scope.row.avatar" size="small" />
              </template>
            </el-table-column>
            <el-table-column prop="username" label="用户名" min-width="120" />
            <el-table-column prop="realName" label="姓名" min-width="100" />
            <el-table-column prop="email" label="邮箱" min-width="200" />
            <el-table-column label="角色" min-width="120">
              <template slot-scope="scope">
                <el-tag :type="getRoleColor(scope.row.role)">
                  {{ getRoleText(scope.row.role) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" min-width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
                  {{ scope.row.status === 'active' ? '正常' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="lastLogin" label="最后登录" min-width="180" />
            <el-table-column prop="createTime" label="创建时间" min-width="180" />
            <el-table-column label="操作" width="200" fixed="right">
              <template slot-scope="scope">
                <el-button type="text" text @click="editAdmin(scope.row)">
                  编辑
                </el-button>
                <el-button type="text" text @click="resetPassword(scope.row)">
                  重置密码
                </el-button>
                <el-button :type="scope.row.status === 'active' ? 'text' : 'text'" text
                  @click="toggleAdminStatus(scope.row)">
                  {{ scope.row.status === 'active' ? '禁用' : '启用' }}
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 系统日志 -->
        <el-tab-pane label="系统日志" name="logs">
          <div class="tab-header">
            <el-row :gutter="20">
              <el-col :span="20">
                <el-row :gutter="20">
                  <el-col :span="6">
                    <el-input prefix-icon="el-icon-search" v-model="logSearch.keyword" placeholder="搜索操作内容" clearable>
                    </el-input>
                  </el-col>
                  <el-col :span="6">
                    <el-select v-model="logSearch.level" placeholder="日志级别" clearable>
                      <el-option label="全部" value="" />
                      <el-option label="信息" value="info" />
                      <el-option label="警告" value="warn" />
                      <el-option label="错误" value="error" />
                    </el-select>
                  </el-col>
                  <el-col :span="8">
                    <el-date-picker v-model="logSearch.dateRange" type="datetimerange" range-separator="至"
                      start-placeholder="开始时间" end-placeholder="结束时间" />
                  </el-col>
                  <el-col :span="4">
                    <el-button type="primary" @click="searchLogs">
                      <i class="el-icon-search"></i>
                      搜索
                    </el-button>
                  </el-col>
                </el-row>
              </el-col>
              <el-col :span="4" class="text-right">
                <el-button type="danger" @click="clearLogs">
                  <i class="el-icon-delete"></i>
                  清空日志
                </el-button>
              </el-col>
            </el-row>
          </div>

          <el-table :data="logsList" v-loading="logsLoading">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="operator" label="操作人" min-width="100" />
            <el-table-column label="级别" min-width="80">
              <template slot-scope="scope">
                <el-tag :type="getLogLevelColor(scope.row.level)">
                  {{ getLogLevelText(scope.row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="module" label="模块" min-width="100" />
            <el-table-column prop="operation" label="操作" min-width="200" />
            <el-table-column prop="ip" label="IP地址" min-width="140" />
            <el-table-column prop="userAgent" label="用户代理" min-width="200" show-overflow-tooltip />
            <el-table-column prop="createTime" label="时间" min-width="180" />
            <el-table-column label="操作" width="100" fixed="right">
              <template slot-scope="scope">
                <el-button type="text" text @click="viewLog(scope.row)">
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>



        <!-- 数据备份 -->
        <el-tab-pane label="数据备份" name="backup">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-card>
                <template #header>
                  <span>备份管理</span>
                </template>
                <div class="backup-actions">
                  <el-button type="primary" size="large" @click="createBackup">
                    <i class="el-icon-document-add"></i>
                    创建备份
                  </el-button>
                  <el-button type="success" size="large" @click="uploadBackup">
                    <i class="el-icon-upload"></i>
                    上传备份
                  </el-button>
                </div>
                <el-alert title="备份说明" type="info" :closable="false" show-icon style="margin-top: 20px;">
                  <p>• 建议每天进行一次数据备份</p>
                  <p>• 备份文件包含用户、订单、设备等核心数据</p>
                  <p>• 备份恢复操作请谨慎执行，建议先备份当前数据</p>
                </el-alert>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card>
                <template #header>
                  <span>系统状态</span>
                </template>
                <el-descriptions :column="1" border>
                  <el-descriptions-item label="系统版本">v1.0.0</el-descriptions-item>
                  <el-descriptions-item label="数据库版本">MySQL 8.0</el-descriptions-item>
                  <el-descriptions-item label="运行时间">15天 8小时 32分钟</el-descriptions-item>
                  <el-descriptions-item label="总用户数">12,486</el-descriptions-item>
                  <el-descriptions-item label="总设备数">342</el-descriptions-item>
                  <el-descriptions-item label="数据大小">2.56 GB</el-descriptions-item>
                </el-descriptions>
              </el-card>
            </el-col>
          </el-row>

          <el-card style="margin-top: 20px;">
            <template #header>
              <span>备份历史</span>
            </template>
            <el-table :data="backupList">
              <el-table-column prop="filename" label="备份文件" width="300" />
              <el-table-column prop="size" label="文件大小" width="120" />
              <el-table-column prop="type" label="备份类型" width="120" />
              <el-table-column prop="createTime" label="创建时间" width="180" />
              <el-table-column prop="description" label="描述" />
              <el-table-column label="操作" width="200" fixed="right">
                <template slot-scope="scope">
                  <el-button type="text" text @click="downloadBackup(scope.row)">
                    下载
                  </el-button>
                  <el-button type="text" text @click="restoreBackup(scope.row)">
                    恢复
                  </el-button>
                  <el-button type="text" text @click="deleteBackup(scope.row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
import * as echarts from 'echarts';
import { setRecycleConfig, getRecycleConfig, delDevice, addDevice, updateDevice } from '@/api/hws/system';
require('echarts/theme/macarons') // echarts theme

export default {
  name: 'SystemManagement',
  data() {
    return {
      activeTab: 'config',
      adminLoading: false,
      logsLoading: false,
      permissionSearch: '',

      // 搜索表单
      logSearch: {
        keyword: '',
        level: '',
        dateRange: null
      },

      // 管理员列表
      adminList: [
        {
          id: 1,
          username: 'admin',
          realName: '超级管理员',
          email: 'admin@example.com',
          avatar: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&fit=crop',
          role: 'super',
          status: 'active',
          lastLogin: '2024-12-01 10:30:00',
          createTime: '2024-01-01 00:00:00'
        },
        {
          id: 2,
          username: 'operator',
          realName: '运营管理员',
          email: 'operator@example.com',
          avatar: 'https://images.pexels.com/photos/3785077/pexels-photo-3785077.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&fit=crop',
          role: 'operator',
          status: 'active',
          lastLogin: '2024-11-30 15:20:00',
          createTime: '2024-01-15 10:00:00'
        },
        {
          id: 3,
          username: 'device_manager',
          realName: '设备管理员',
          email: 'device@example.com',
          avatar: 'https://images.pexels.com/photos/3201921/pexels-photo-3201921.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&fit=crop',
          role: 'device',
          status: 'active',
          lastLogin: '2024-11-29 09:45:00',
          createTime: '2024-02-01 14:30:00'
        }
      ],

      // 系统日志
      logsList: [
        {
          id: 1001,
          operator: '超级管理员',
          level: 'info',
          module: '用户管理',
          operation: '查看用户列表',
          ip: '192.168.1.100',
          userAgent: 'Chrome/120.0.0.0',
          createTime: '2024-12-01 10:30:25'
        },
        {
          id: 1002,
          operator: '运营管理员',
          level: 'warn',
          module: '订单管理',
          operation: '批量审核订单',
          ip: '192.168.1.101',
          userAgent: 'Chrome/120.0.0.0',
          createTime: '2024-12-01 10:25:16'
        },
        {
          id: 1003,
          operator: '系统',
          level: 'error',
          module: '设备管理',
          operation: '设备连接超时',
          ip: '10.0.0.1',
          userAgent: 'System',
          createTime: '2024-12-01 09:45:32'
        }
      ],

      // 系统配置
      systemConfig: {
        systemName: '猴卫士智能回收机管理系统',
        systemDesc: '专业的智能回收设备管理平台，致力于推动环保事业发展',
        servicePhone: '400-888-9999',
        serviceEmail: 'service@monkeyguard.com'
      },

      businessConfig: {
        pointsRatio: 100,
        minWithdraw: 10,
        withdrawFee: 2,
        newUserBonus: 100
      },

      // 价格配置
      priceConfig: [
      ],

      editingIndex: null, // 当前编辑行索引
      newPriceRow: null,  // 新增行对象

      // 备份列表
      backupList: [
        {
          filename: 'backup_20241201_103025.sql',
          size: '2.56 GB',
          type: '完整备份',
          createTime: '2024-12-01 10:30:25',
          description: '定时自动备份'
        },
        {
          filename: 'backup_20241130_103025.sql',
          size: '2.48 GB',
          type: '完整备份',
          createTime: '2024-11-30 10:30:25',
          description: '定时自动备份'
        }
      ]
    };
  },
  computed: {
    tablePriceConfig() {
      if (this.newPriceRow) {
        return [...this.priceConfig, this.newPriceRow];
      }
      return this.priceConfig;
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.getRecycleConfigData();
      this.initPerformanceChart();
      this.initStorageChart();
    });
  },
  methods: {
    getRecycleConfigData() {
      getRecycleConfig({}).then(res => {
        console.log('获取回收配置:', res.data)
        this.priceConfig = res;
      })
    },
    addPriceRow() {
      if (this.newPriceRow) return; // 已有新增行
      this.editingIndex = this.priceConfig.length; // 设置为最后一行
      this.newPriceRow = {
        type: '',
        garbageName: '',
        price: 0,
        status: 1,
        params: {}
      };
    },
    editPriceRow(index) {
      this.editingIndex = index;
      // 备份原数据可选
    },
    savePriceConfig() {
      // 数据完整性校验
      if (!this.validatePriceConfig()) {
        return;
      }

      // 调用接口保存
      setRecycleConfig(this.tablePriceConfig.map(item => {
        item.type = +item.type; // 转为数字
        return item;
      })).then(() => {
        this.$message.success('价格配置保存成功');
        this.editingIndex = null;
        this.newPriceRow = null;
        this.getRecycleConfigData()
      }).catch(error => {
        this.$message.error('保存失败：' + (error.message || '未知错误'));
      });
    },

    // 价格配置数据校验
    validatePriceConfig() {
      const configs = this.tablePriceConfig;

      // 检查是否有数据
      if (!configs || configs.length === 0) {
        this.$message.warning('请至少添加一条价格配置');
        return false;
      }

      for (let i = 0; i < configs.length; i++) {
        const item = configs[i];
        const rowNumber = i + 1;

        // 检查必填字段
        if (!item.type || item.type.toString().trim() === '') {
          this.$message.warning(`第${rowNumber}行的"回收类型"不能为空`);
          this.editingIndex = i;
          return false;
        }

        if (!item.garbageName || item.garbageName.trim() === '') {
          this.$message.warning(`第${rowNumber}行的"名称"不能为空`);
          this.editingIndex = i;
          return false;
        }

        // 检查价格字段
        if (item.price === null || item.price === undefined || item.price === '') {
          this.$message.warning(`第${rowNumber}行的"价格"不能为空`);
          this.editingIndex = i;
          return false;
        }

        // 检查价格是否为有效数字
        const price = Number(item.price);
        if (isNaN(price)) {
          this.$message.warning(`第${rowNumber}行的"价格"必须是有效数字`);
          this.editingIndex = i;
          return false;
        }

        // 检查价格是否为正数
        if (price < 0) {
          this.$message.warning(`第${rowNumber}行的"价格"不能为负数`);
          this.editingIndex = i;
          return false;
        }

        // 检查价格是否过大（可选，根据业务需求设置上限）
        if (price > 1000000) {
          this.$message.warning(`第${rowNumber}行的"价格"不能超过1000000`);
          this.editingIndex = i;
          return false;
        }

        // 检查状态字段
        if (item.status === null || item.status === undefined) {
          this.$message.warning(`第${rowNumber}行的"状态"不能为空`);
          this.editingIndex = i;
          return false;
        }

        // 检查状态值是否有效
        if (item.status !== 0 && item.status !== 1) {
          this.$message.warning(`第${rowNumber}行的"状态"值无效，必须为0或1`);
          this.editingIndex = i;
          return false;
        }
      }

      // 检查重复配置（可选，根据业务需求）
      if (this.hasDuplicateConfig()) {
        this.$message.warning('存在重复的回收类型配置，请检查');
        return false;
      }

      return true;
    },

    // 检查重复配置
    hasDuplicateConfig() {
      const configs = this.tablePriceConfig;
      const typeMap = new Map();

      for (let i = 0; i < configs.length; i++) {
        const item = configs[i];
        const typeKey = item.type.toString().trim();

        if (typeMap.has(typeKey)) {
          // 找到重复项，设置编辑索引为重复的行
          const firstIndex = typeMap.get(typeKey);
          this.editingIndex = firstIndex;
          return true;
        }

        typeMap.set(typeKey, i);
      }

      return false;
    },

    cancelEdit() {
      this.editingIndex = null;
      this.newPriceRow = null;
    },
    // 角色颜色映射
    getRoleColor(role) {
      switch (role) {
        case 'super': return 'danger';
        case 'operator': return 'primary';
        case 'device': return 'success';
        case 'finance': return 'warning';
        case 'service': return 'info';
        default: return 'info';
      }
    },

    getRoleText(role) {
      switch (role) {
        case 'super': return '超级管理员';
        case 'operator': return '运营管理员';
        case 'device': return '设备管理员';
        case 'finance': return '财务管理员';
        case 'service': return '客服管理员';
        default: return '未知';
      }
    },

    // 日志级别映射
    getLogLevelColor(level) {
      switch (level) {
        case 'info': return 'success';
        case 'warn': return 'warning';
        case 'error': return 'danger';
        default: return 'info';
      }
    },

    getLogLevelText(level) {
      switch (level) {
        case 'info': return '信息';
        case 'warn': return '警告';
        case 'error': return '错误';
        default: return '未知';
      }
    },

    // 管理员操作
    addAdmin() {
      this.$message.info('添加管理员功能开发中...');
    },

    editAdmin(admin) {
      this.$message.info('编辑管理员功能开发中...');
    },

    async resetPassword(admin) {
      try {
        await this.$confirm(`确定要重置管理员"${admin.realName}"的密码吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        });
        this.$message.success('密码已重置，新密码已发送到管理员邮箱');
      } catch {
        // 用户取消
      }
    },

    async toggleAdminStatus(admin) {
      const action = admin.status === 'active' ? '禁用' : '启用';
      try {
        await this.$confirm(`确定要${action}管理员"${admin.realName}"吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        });

        admin.status = admin.status === 'active' ? 'disabled' : 'active';
        this.$message.success(`${action}成功`);
      } catch {
        // 用户取消
      }
    },

    // 日志操作
    searchLogs() {
      console.log('搜索日志:', this.logSearch);
    },

    viewLog(log) {
      this.$message.info('查看日志详情功能开发中...');
    },

    async clearLogs() {
      try {
        await this.$confirm('确定要清空所有日志吗？此操作不可恢复！', '危险操作', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'error'
        });
        this.$message.success('日志清空成功');
      } catch {
        // 用户取消
      }
    },

    // 配置保存
    saveConfig() {
      this.$message.success('系统配置保存成功');
    },

    saveBusinessConfig() {
      this.$message.success('业务配置保存成功');
    },

    // 备份操作
    async createBackup() {
      try {
        await this.$confirm('确定要创建数据备份吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'info'
        });
        this.$message.success('备份创建成功');
      } catch {
        // 用户取消
      }
    },

    uploadBackup() {
      this.$message.info('上传备份功能开发中...');
    },

    downloadBackup(backup) {
      this.$message.success(`开始下载备份文件: ${backup.filename}`);
    },

    async restoreBackup(backup) {
      try {
        await this.$confirm(
          `确定要恢复备份"${backup.filename}"吗？此操作将覆盖当前数据！`,
          '危险操作',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'error'
          }
        );
        this.$message.success('备份恢复成功');
      } catch {
        // 用户取消
      }
    },

    async deleteBackup(backup) {
      try {
        await this.$confirm(`确定要删除备份"${backup.filename}"吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        });
        this.$message.success('备份删除成功');
      } catch {
        // 用户取消
      }
    },

    // 初始化图表
    initPerformanceChart() {
      if (!this.$refs.performanceChart) return;

      const chart = echarts.init(this.$refs.performanceChart, 'macarons');
      const option = {
        tooltip: { trigger: 'axis' },
        legend: { data: ['CPU使用率', '内存使用率', '网络IO'] },
        xAxis: {
          type: 'category',
          data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00']
        },
        yAxis: { type: 'value', max: 100 },
        series: [
          {
            name: 'CPU使用率',
            type: 'line',
            data: [25, 28, 35, 45, 38, 32, 28],
            smooth: true,
            itemStyle: { color: '#409EFF' }
          },
          {
            name: '内存使用率',
            type: 'line',
            data: [45, 48, 52, 58, 55, 50, 46],
            smooth: true,
            itemStyle: { color: '#67C23A' }
          },
          {
            name: '网络IO',
            type: 'line',
            data: [15, 18, 25, 35, 28, 22, 18],
            smooth: true,
            itemStyle: { color: '#E6A23C' }
          }
        ]
      };
      chart.setOption(option);
    },

    initStorageChart() {
      if (!this.$refs.storageChart) return;

      const chart = echarts.init(this.$refs.storageChart, 'macarons');
      const option = {
        tooltip: { trigger: 'item' },
        legend: { orient: 'vertical', left: 'left' },
        series: [
          {
            name: '存储使用',
            type: 'pie',
            radius: '50%',
            data: [
              { value: 256, name: '数据库' },
              { value: 128, name: '日志文件' },
              { value: 64, name: '缓存文件' },
              { value: 32, name: '其他文件' }
            ]
          }
        ]
      };
      chart.setOption(option);
    }
  }
};
</script>

<style scoped>
.system {
  padding: 10px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-info h3 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.stat-info p {
  margin: 8px 0 0;
  color: #909399;
  font-size: 14px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.charts-section {
  margin-bottom: 20px;
}

.text-right {
  text-align: right;
}

.tab-header {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.form-tip {
  color: #909399;
  font-size: 12px;
  margin-left: 8px;
}

.backup-actions {
  text-align: center;
  padding: 20px;
}

.backup-actions .el-button {
  margin: 0 10px;
}
</style>
