<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6" v-for="stat in stats" :key="stat.title">
        <el-card class="stat-card" :class="{ 'alert-card': stat.isAlert }" @click.native="handleStatClick(stat)">
          <div class="stat-content">
            <div class="stat-info">
              <h3>{{ stat.value }}</h3>
              <p>{{ stat.title }}</p>
            </div>
            <div class="stat-icon" :style="{ backgroundColor: stat.color }">
              <i :class="`el-icon-${stat.icon}`"></i>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card>
          <template slot="header">
            <span>投递量趋势</span>
          </template>
          <div ref="trendChart" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template slot="header">
            <span>设备状态分布</span>
          </template>
          <div ref="pieChart" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 数据表格 -->
    <el-row :gutter="20" class="tables-section">
      <el-col :span="12">
        <el-card>
          <template slot="header">
            <span>最近投递记录</span>
          </template>
          <div style="height: 300px">
            <el-table :data="recentOrders" style="width: 100%;line-height: 28px" size="small" max-height="300">
              <el-table-column prop="id" label="订单号" min-width="110" />
              <el-table-column prop="user" label="用户" min-width="80" />
              <el-table-column prop="type" label="类型" min-width="80" />
              <el-table-column prop="weight" label="重量(kg)" min-width="80">
                <template slot-scope="scope">
                  <div style="line-height: 28px">
                    {{ scope.row.weight }}
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="points" label="积分" min-width="60" />
              <el-table-column prop="time" label="时间" min-width="80" />
            </el-table>
            <!-- 投递记录分页 -->
            <el-pagination :current-page.sync="ordersPagination.page" :page-size.sync="ordersPagination.size"
              :total="ordersPagination.total" :page-sizes="[5, 10, 20]" layout="total, sizes, prev, pager, next"
              size="small" style="margin-top: 16px; justify-content: center;" @size-change="handleOrdersSizeChange"
              @current-change="handleOrdersPageChange" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template slot="header">
            <span>设备状态监控</span>
          </template>
          <div style="height: 300px">

            <el-table :data="deviceStatus" style="width: 100%" size="small" max-height="300">
              <el-table-column prop="name" label="设备名称" />
              <el-table-column prop="location" label="位置" />
              <el-table-column prop="status" label="状态">
                <template slot-scope="scope">
                  <el-tag :type="getStatusType(scope.row.status)">
                    {{ scope.row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="usage" label="使用率" />
              <el-table-column prop="lastUpdate" label="最后更新" />
            </el-table>
            <!-- 设备状态分页 -->
            <el-pagination :current-page.sync="devicesPagination.page" :page-size.sync="devicesPagination.size"
              :total="devicesPagination.total" :page-sizes="[5, 10, 20]" layout="total, sizes, prev, pager, next"
              size="small" style="margin-top: 16px; justify-content: center;" @size-change="handleDevicesSizeChange"
              @current-change="handleDevicesPageChange" />
          </div>
        </el-card>
      </el-col>
    </el-row>
    <!-- 报警管理弹窗 -->
    <el-dialog :visible.sync="alertDialogVisible" title="系统报警管理" width="1200px" :close-on-click-modal="false"
      class="alert-dialog">
      <div class="alert-management">
        <!-- 顶部统计卡片 -->
        <el-row :gutter="20" class="alert-stats">
          <el-col :span="6">
            <div class="stat-item danger">
              <i class="el-icon-warning"></i>
              <div class="stat-info">
                <span class="stat-number">{{ urgentAlertsCount }}</span>
                <span class="stat-label">紧急报警</span>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item warning">
              <i class="el-icon-bell"></i>
              <div class="stat-info">
                <span class="stat-number">{{ warningAlertsCount }}</span>
                <span class="stat-label">警告报警</span>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item info">
              <i class="el-icon-info"></i>
              <div class="stat-info">
                <span class="stat-number">{{ infoAlertsCount }}</span>
                <span class="stat-label">提醒信息</span>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item success">
              <i class="el-icon-circle-check"></i>
              <div class="stat-info">
                <span class="stat-number">{{ resolvedAlertsCount }}</span>
                <span class="stat-label">已处理</span>
              </div>
            </div>
          </el-col>
        </el-row>

        <!-- 主要内容区域 -->
        <div class="alert-content">
          <!-- 左侧报警列表 -->
          <div class="alert-list-panel">
            <!-- 筛选栏 -->
            <div class="filter-bar">
              <el-row :gutter="10">
                <el-col :span="6">
                  <el-select v-model="alertFilter.level" placeholder="报警级别" size="small" clearable>
                    <el-option label="全部" value="" />
                    <el-option label="紧急" value="danger" />
                    <el-option label="警告" value="warning" />
                    <el-option label="提醒" value="info" />
                  </el-select>
                </el-col>
                <el-col :span="6">
                  <el-select v-model="alertFilter.device" placeholder="设备筛选" size="small" clearable>
                    <el-option label="全部设备" value="" />
                    <el-option label="RC001" value="RC001" />
                    <el-option label="RC002" value="RC002" />
                    <el-option label="RC003" value="RC003" />
                    <el-option label="RC004" value="RC004" />
                  </el-select>
                </el-col>
                <el-col :span="6">
                  <el-select v-model="alertFilter.status" placeholder="处理状态" size="small" clearable>
                    <el-option label="全部状态" value="" />
                    <el-option label="未读" value="unread" />
                    <el-option label="已读" value="read" />
                    <el-option label="处理中" value="processing" />
                    <el-option label="已解决" value="resolved" />
                  </el-select>
                </el-col>
                <el-col :span="6">
                  <el-input v-model="alertFilter.keyword" placeholder="搜索报警" size="small" clearable>
                    <i slot="prefix" class="el-icon-search"></i>
                  </el-input>
                </el-col>
              </el-row>
            </div>

            <!-- 报警列表 -->
            <div class="alert-list">
              <div class="list-header">
                <el-checkbox v-model="selectAll" @change="handleSelectAll">全选</el-checkbox>
                <span class="list-count">共 {{ filteredAlerts.length }} 条报警</span>
                <el-button type="primary" size="small" @click="refreshAlerts">
                  <i class="el-icon-refresh"></i>
                  刷新
                </el-button>
              </div>

              <div class="list-content">
                <div v-for="alert in filteredAlerts" :key="alert.id" class="" :class="['alert-item', {
                  active:
                    selectedAlert && selectedAlert.id === alert.id, unread: alert.status === 'unread'
                }, alert.level]" @click="selectAlert(alert)">
                  <el-checkbox v-model="selectedAlertIds" :value="alert.id" @click.native.stop />
                  <div class="alert-icon">
                    <i :class="`alert-icon-${alert.level} el-icon-${getAlertIcon(alert.type)}`"></i>
                  </div>
                  <div class="alert-info">
                    <div class="alert-title">{{ alert.title }}</div>
                    <div class="alert-meta">
                      <span class="device-name">{{ alert.deviceId }}</span>
                      <span class="alert-time">{{ alert.time }}</span>
                    </div>
                    <div class="alert-desc">{{ alert.description }}</div>
                  </div>
                  <div class="alert-status">
                    <el-tag :type="getStatusTagType(alert.status)" size="small">
                      {{ getStatusText(alert.status) }}
                    </el-tag>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧详情面板 -->
          <div class="alert-detail-panel">
            <div v-if="selectedAlert" class="alert-detail">
              <!-- 报警基本信息 -->
              <div class="detail-header">
                <div class="alert-level-badge" :class="selectedAlert.level">
                  <i :class="`el-icon-${getAlertIcon(selectedAlert.type)}`"></i>
                  {{ getLevelText(selectedAlert.level) }}
                </div>
                <div class="alert-actions">
                  <el-button v-if="selectedAlert.status === 'unread'" type="primary" size="small"
                    @click="markAsRead(selectedAlert)">
                    标记已读
                  </el-button>
                  <el-button v-if="selectedAlert.status !== 'resolved'" type="success" size="small"
                    @click="createWorkOrder(selectedAlert)">
                    派发工单
                  </el-button>
                  <el-button v-if="selectedAlert.status === 'processing'" type="warning" size="small"
                    @click="resolveAlert(selectedAlert)">
                    标记解决
                  </el-button>
                </div>
              </div>

              <!-- 详细信息 -->
              <el-descriptions :column="2" border class="alert-descriptions">
                <el-descriptions-item label="报警标题">{{ selectedAlert.title }}</el-descriptions-item>
                <el-descriptions-item label="报警级别">
                  <el-tag :type="getAlertTagType(selectedAlert.level)">
                    {{ getLevelText(selectedAlert.level) }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="设备编号">{{ selectedAlert.deviceId }}</el-descriptions-item>
                <el-descriptions-item label="设备位置">{{ getDeviceLocation(selectedAlert.deviceId)
                }}</el-descriptions-item>
                <el-descriptions-item label="报警时间">{{ selectedAlert.time }}</el-descriptions-item>
                <el-descriptions-item label="处理状态">
                  <el-tag :type="getStatusTagType(selectedAlert.status)">
                    {{ getStatusText(selectedAlert.status) }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="报警描述" :span="2">
                  {{ selectedAlert.description }}
                </el-descriptions-item>
              </el-descriptions>

              <!-- 处理建议 -->
              <div class="processing-suggestion">
                <h4>处理建议</h4>
                <div class="suggestion-content">
                  {{ getProcessingSuggestion(selectedAlert) }}
                </div>
              </div>

              <!-- 处理记录 -->
              <div class="processing-history">
                <h4>处理记录</h4>
                <el-timeline>
                  <el-timeline-item v-for="record in selectedAlert.processHistory" :key="record.id"
                    :timestamp="record.time" :type="getTimelineType(record.action)">
                    <div class="history-content">
                      <div class="history-action">{{ record.action }}</div>
                      <div class="history-operator">操作人: {{ record.operator }}</div>
                      <div v-if="record.remark" class="history-remark">备注: {{ record.remark }}</div>
                    </div>
                  </el-timeline-item>
                </el-timeline>
              </div>

              <!-- 添加备注 -->
              <div class="add-remark">
                <h4>添加备注</h4>
                <el-input v-model="newRemark" type="textarea" :rows="3" placeholder="请输入处理备注..." />
                <div class="remark-actions">
                  <el-button type="primary" size="small" @click="addRemark">添加备注</el-button>
                </div>
              </div>
            </div>

            <div v-else class="no-selection">
              <el-empty description="请选择一个报警查看详情" />
            </div>
          </div>
        </div>

        <!-- 底部操作栏 -->
        <div class="alert-footer">
          <div class="batch-actions">
            <el-button type="primary" size="small" :disabled="selectedAlertIds.length === 0" @click="batchMarkRead">
              批量已读 ({{ selectedAlertIds.length }})
            </el-button>
            <el-button type="success" size="small" :disabled="selectedAlertIds.length === 0"
              @click="batchCreateWorkOrder">
              批量派单
            </el-button>
            <el-button type="warning" size="small" :disabled="selectedAlertIds.length === 0" @click="batchResolve">
              批量解决
            </el-button>
          </div>
          <div class="pagination-info">
            显示 {{ filteredAlerts.length }} 条记录
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import * as echarts from 'echarts';
require('echarts/theme/macarons') // echarts theme

export default {
  name: 'Dashboard',
  data() {
    return {
      // 统计数据
      stats: [
        {
          title: '总用户数',
          value: '12,486',
          icon: 'user',
          color: '#409EFF'
        },
        {
          title: '在线设备',
          value: '342',
          icon: 'monitor',
          color: '#67C23A'
        },
        {
          title: '今日投递',
          value: '1,258',
          icon: 'box',
          color: '#E6A23C'
        },
        {
          title: '系统报警',
          value: '5',
          icon: 'bell',
          color: '#F56C6C',
          isAlert: true
        }
      ],
      ordersPagination: {
        page: 1,
        size: 5,
        total: 50
      },
      devicesPagination: {
        page: 1,
        size: 5,
        total: 25
      },
      allRecentOrders: [
        { id: 'R20241201001', user: '张三', type: '塑料', weight: 1.2, points: 12, time: '10:30' },
        { id: 'R20241201002', user: '李四', type: '纸类', weight: 2.5, points: 25, time: '10:25' },
        { id: 'R20241201003', user: '王五', type: '金属', weight: 0.8, points: 16, time: '10:20' },
        { id: 'R20241201004', user: '赵六', type: '塑料', weight: 1.5, points: 15, time: '10:15' },
        { id: 'R20241201005', user: '陈七', type: '纸类', weight: 3.0, points: 30, time: '10:10' },
        { id: 'R20241201006', user: '孙八', type: '金属', weight: 2.1, points: 42, time: '10:05' },
        { id: 'R20241201007', user: '周九', type: '塑料', weight: 1.8, points: 18, time: '10:00' },
        { id: 'R20241201008', user: '吴十', type: '纸类', weight: 2.8, points: 28, time: '09:55' },
        { id: 'R20241201009', user: '郑一', type: '金属', weight: 1.3, points: 26, time: '09:50' },
        { id: 'R20241201010', user: '钱二', type: '塑料', weight: 2.2, points: 22, time: '09:45' }
      ],
      allDeviceStatus: [
        { name: 'RC001', location: '天安门广场', status: '正常', usage: '78%', lastUpdate: '2分钟前' },
        { name: 'RC002', location: '王府井大街', status: '正常', usage: '85%', lastUpdate: '1分钟前' },
        { name: 'RC003', location: '三里屯商圈', status: '维护', usage: '0%', lastUpdate: '1小时前' },
        { name: 'RC004', location: '中关村科技园', status: '正常', usage: '92%', lastUpdate: '3分钟前' },
        { name: 'RC005', location: '国贸CBD', status: '故障', usage: '0%', lastUpdate: '2小时前' },
        { name: 'RC006', location: '西单商业区', status: '正常', usage: '67%', lastUpdate: '4分钟前' },
        { name: 'RC007', location: '望京SOHO', status: '正常', usage: '73%', lastUpdate: '5分钟前' },
        { name: 'RC008', location: '五道口', status: '维护', usage: '0%', lastUpdate: '30分钟前' },
        { name: 'RC009', location: '亚运村', status: '正常', usage: '89%', lastUpdate: '2分钟前' },
        { name: 'RC010', location: '奥林匹克公园', status: '正常', usage: '56%', lastUpdate: '6分钟前' }
      ],
      recentOrders: [],
      deviceStatus: [],
      // 报警管理相关数据
      alertDialogVisible: false,
      selectedAlert: null,
      selectedAlertIds: [],
      selectAll: false,
      newRemark: '',
      alertFilter: {
        level: '',
        device: '',
        status: '',
        keyword: ''
      },
      // 完整的报警数据
      alerts: [
        // 紧急报警（danger）
        {
          id: 1,
          type: 'smoke',
          level: 'danger',
          title: 'RC003设备烟雾报警',
          description: '设备检测到烟雾异常，请立即检查',
          detail: '烟雾传感器数值达到85%，超过安全阈值70%。设备周围环境需要立即检查，可能存在火灾隐患。',
          time: '2分钟前',
          deviceId: 'RC003',
          status: 'unread',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:30:00', remark: '烟雾传感器检测到异常' }
          ]
        },
        {
          id: 2,
          type: 'temperature',
          level: 'danger',
          title: 'RC002设备温度异常',
          description: '设备温度达到42°C，超过安全阈值',
          detail: '设备内部温度持续升高，当前已达42°C，超过安全阈值38°C。可能原因：设备过载运行、散热系统故障、环境温度过高。',
          time: '5分钟前',
          deviceId: 'RC002',
          status: 'read',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:25:00', remark: '温度传感器检测到异常' },
            { id: 2, action: '已确认', operator: '张技术员', time: '2024-12-01 14:26:00', remark: '已查看报警信息，正在处理' }
          ]
        },
        {
          id: 3,
          type: 'power',
          level: 'danger',
          title: 'RC005电源故障',
          description: '设备电源系统异常，即将关机',
          detail: '主电源输入异常，备用电源仅能维持30分钟运行。需要立即检修电源线路。',
          time: '8分钟前',
          deviceId: 'RC005',
          status: 'unread',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:22:00', remark: '电源系统检测到故障' }
          ]
        },
        {
          id: 4,
          type: 'fire',
          level: 'danger',
          title: 'RC008火灾报警',
          description: '检测到明火，请立即处理',
          detail: '红外传感器检测到明火，火焰高度约15cm，位置在设备后部。需要立即采取灭火措施。',
          time: '12分钟前',
          deviceId: 'RC008',
          status: 'processing',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:18:00', remark: '检测到明火' },
            { id: 2, action: '自动灭火启动', operator: '系统', time: '2024-12-01 14:18:30', remark: '自动灭火系统已启动' },
            { id: 3, action: '派发工单', operator: '运维管理员', time: '2024-12-01 14:19:00', remark: '已通知消防部门和技术人员' }
          ]
        },

        // 警告报警（warning）
        {
          id: 5,
          type: 'voltage',
          level: 'warning',
          title: 'RC003设备电压不稳',
          description: '设备电压降至195V，低于正常工作范围',
          detail: '输入电压波动较大，最低达到195V，正常范围应为220V±10%。可能影响设备正常运行。',
          time: '15分钟前',
          deviceId: 'RC003',
          status: 'processing',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:15:00', remark: '电压监测异常' },
            { id: 2, action: '派发工单', operator: '运维管理员', time: '2024-12-01 14:16:00', remark: '已派发给李技术员处理' }
          ]
        },
        {
          id: 6,
          type: 'capacity',
          level: 'warning',
          title: 'RC001容量告警',
          description: '塑料仓容量已达92%，即将满载',
          detail: '塑料回收仓当前容量92%，预计2小时内将达到100%。建议安排清运人员及时清理。',
          time: '20分钟前',
          deviceId: 'RC001',
          status: 'read',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:10:00', remark: '容量传感器检测到告警' }
          ]
        },
        {
          id: 7,
          type: 'motor',
          level: 'warning',
          title: 'RC004压缩机异常',
          description: '压缩机运行电流异常',
          detail: '压缩机运行电流达到15A，超过正常值12A。可能原因：机械卡滞、负载过大。',
          time: '25分钟前',
          deviceId: 'RC004',
          status: 'unread',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:05:00', remark: '压缩机电流异常' }
          ]
        },
        {
          id: 8,
          type: 'sensor',
          level: 'warning',
          title: 'RC006重量传感器故障',
          description: '重量传感器读数异常',
          detail: '重量传感器连续5次读数偏差超过10%，可能传感器损坏或校准失效。',
          time: '30分钟前',
          deviceId: 'RC006',
          status: 'processing',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:00:00', remark: '重量传感器数据异常' },
            { id: 2, action: '远程诊断', operator: '王工程师', time: '2024-12-01 14:10:00', remark: '初步判断为传感器故障' }
          ]
        },
        {
          id: 9,
          type: 'door',
          level: 'warning',
          title: 'RC007投递门异常',
          description: '投递门开关次数超限',
          detail: '今日投递门开关次数已达980次，接近设计极限1000次/日。建议检查门体结构。',
          time: '45分钟前',
          deviceId: 'RC007',
          status: 'read',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 13:45:00', remark: '投递门使用频次告警' }
          ]
        },

        // 提醒信息（info）
        {
          id: 10,
          type: 'network',
          level: 'info',
          title: 'RC004网络异常',
          description: '设备网络连接不稳定',
          detail: '4G网络信号强度较弱，平均信号强度-95dBm，可能导致数据上传延迟。',
          time: '1小时前',
          deviceId: 'RC004',
          status: 'resolved',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 13:30:00', remark: '网络连接异常' },
            { id: 2, action: '问题解决', operator: '网络管理员', time: '2024-12-01 13:45:00', remark: '重启网络设备，连接恢复正常' }
          ]
        },
        {
          id: 11,
          type: 'maintenance',
          level: 'info',
          title: 'RC009定期维护提醒',
          description: '设备即将到达维护周期',
          detail: '设备运行时间已达295天，距离下次维护还剩5天。建议安排维护计划。',
          time: '2小时前',
          deviceId: 'RC009',
          status: 'read',
          processHistory: [
            { id: 1, action: '维护提醒', operator: '系统', time: '2024-12-01 12:30:00', remark: '定期维护提醒' }
          ]
        },
        {
          id: 12,
          type: 'inventory',
          level: 'info',
          title: 'RC010耗材库存提醒',
          description: '打印纸库存不足',
          detail: '二维码打印纸剩余量15%，预计还可打印200张。建议补充耗材。',
          time: '3小时前',
          deviceId: 'RC010',
          status: 'unread',
          processHistory: [
            { id: 1, action: '库存提醒', operator: '系统', time: '2024-12-01 11:30:00', remark: '耗材库存不足' }
          ]
        },
        {
          id: 13,
          type: 'software',
          level: 'info',
          title: '系统软件更新可用',
          description: '新版本软件已发布',
          detail: '检测到新版本v2.1.5可用，包含性能优化和bug修复。建议在业务低峰期更新。',
          time: '4小时前',
          deviceId: 'ALL',
          status: 'read',
          processHistory: [
            { id: 1, action: '更新提醒', operator: '系统', time: '2024-12-01 10:30:00', remark: '软件更新可用' }
          ]
        },
        {
          id: 14,
          type: 'backup',
          level: 'info',
          title: '数据备份完成',
          description: '每日数据备份已成功完成',
          detail: '今日业务数据备份已完成，备份大小2.3GB，备份时间15分钟。',
          time: '5小时前',
          deviceId: 'SYSTEM',
          status: 'resolved',
          processHistory: [
            { id: 1, action: '备份完成', operator: '系统', time: '2024-12-01 09:30:00', remark: '自动备份任务完成' }
          ]
        },
        {
          id: 15,
          type: 'performance',
          level: 'info',
          title: '系统性能优化建议',
          description: '检测到系统性能可优化',
          detail: '数据库查询响应时间平均超过200ms，建议优化索引和查询语句。',
          time: '6小时前',
          deviceId: 'SYSTEM',
          status: 'read',
          processHistory: [
            { id: 1, action: '性能提醒', operator: '系统', time: '2024-12-01 08:30:00', remark: '系统性能优化建议' }
          ]
        }
      ]
    }
  },
  computed: {
    urgentAlertsCount() {
      return this.alerts.filter(alert => alert.level === 'danger' && alert.status !== 'resolved').length;
    },
    warningAlertsCount() {
      return this.alerts.filter(alert => alert.level === 'warning' && alert.status !== 'resolved').length;
    },
    infoAlertsCount() {
      return this.alerts.filter(alert => alert.level === 'info' && alert.status !== 'resolved').length;
    },
    resolvedAlertsCount() {
      return this.alerts.filter(alert => alert.status === 'resolved').length;
    },
    filteredAlerts() {
      return this.alerts.filter(alert => {
        if (this.alertFilter.level && alert.level !== this.alertFilter.level) return false;
        if (this.alertFilter.device && alert.deviceId !== this.alertFilter.device) return false;
        if (this.alertFilter.status && alert.status !== this.alertFilter.status) return false;
        if (this.alertFilter.keyword && !alert.title.includes(this.alertFilter.keyword) && !alert.description.includes(this.alertFilter.keyword)) return false;
        return true;
      });
    }
  },
  methods: {
    // 更新投递记录分页数据
    updateOrdersData() {
      const start = (this.ordersPagination.page - 1) * this.ordersPagination.size;
      const end = start + this.ordersPagination.size;
      this.recentOrders = this.allRecentOrders.slice(start, end);
    },
    // 更新设备状态分页数据
    updateDevicesData() {
      const start = (this.devicesPagination.page - 1) * this.devicesPagination.size;
      const end = start + this.devicesPagination.size;
      this.deviceStatus = this.allDeviceStatus.slice(start, end);
    },
    // 分页事件处理
    handleOrdersPageChange(page) {
      this.ordersPagination.page = page;
      this.updateOrdersData();
    },
    handleOrdersSizeChange(size) {
      this.ordersPagination.size = size;
      this.ordersPagination.page = 1;
      this.updateOrdersData();
    },
    handleDevicesPageChange(page) {
      this.devicesPagination.page = page;
      this.updateDevicesData();
    },
    handleDevicesSizeChange(size) {
      this.devicesPagination.size = size;
      this.devicesPagination.page = 1;
      this.updateDevicesData();
    },
    getStatusType(status) {
      switch (status) {
        case '正常': return 'success';
        case '维护': return 'warning';
        case '故障': return 'danger';
        default: return 'info';
      }
    },
    // 初始化趋势图
    initTrendChart() {
      if (!this.$refs.trendChart) return

      const chart = echarts.init(this.$refs.trendChart, 'macarons')
      const option = {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          top: '0%', // 或者 'top'
          data: ['塑料', '纸类', '金属']
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00']
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            name: '塑料',
            type: 'line',
            stack: 'Total',
            data: [120, 132, 101, 134, 90, 230, 210],
            smooth: true
          },
          {
            name: '纸类',
            type: 'line',
            stack: 'Total',
            data: [220, 182, 191, 234, 290, 330, 310],
            smooth: true
          },
          {
            name: '金属',
            type: 'line',
            stack: 'Total',
            data: [150, 232, 201, 154, 190, 330, 410],
            smooth: true
          }
        ]
      }

      chart.setOption(option)

      // 响应式
      window.addEventListener('resize', () => {
        chart.resize()
      })
    },

    // 初始化饼图
    initPieChart() {
      if (!this.$refs.pieChart) return

      const chart = echarts.init(this.$refs.pieChart, 'macarons')
      const option = {
        tooltip: {
          trigger: 'item'
        },
        legend: {
          orient: 'vertical',
          left: 'left'
        },
        series: [
          {
            name: '设备状态',
            type: 'pie',
            radius: '50%',
            data: [
              { value: 285, name: '正常运行' },
              { value: 42, name: '维护中' },
              { value: 15, name: '故障' }
            ],
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      }

      chart.setOption(option)

      // 响应式
      window.addEventListener('resize', () => {
        chart.resize()
      })
    },

    // 报警管理方法
    handleStatClick(stat) {
      if (stat.isAlert) {
        this.alertDialogVisible = true;
      }
    },
    getAlertIcon(type) {
      const iconMap = {
        'smoke': 'warning',
        'temperature': 'thermometer',
        'voltage': 'lightning',
        'capacity': 'box',
        'network': 'wifi',
        'warning': 'warning'
      };
      return iconMap[type] || 'bell';
    },
    getAlertTagType(level) {
      return level;
    },
    getLevelText(level) {
      const levelMap = {
        'danger': '紧急报警',
        'warning': '警告报警',
        'info': '提醒信息'
      };
      return levelMap[level] || '未知';
    },
    getStatusTagType(status) {
      const statusMap = {
        'unread': 'warning',
        'read': 'info',
        'processing': 'primary',
        'resolved': 'success'
      };
      return statusMap[status] || 'info';
    },
    getStatusText(status) {
      const statusMap = {
        'unread': '未读',
        'read': '已读',
        'processing': '处理中',
        'resolved': '已解决'
      };
      return statusMap[status] || '未知';
    },
    getDeviceLocation(deviceId) {
      const locations = {
        'RC001': '北京市东城区天安门广场东侧',
        'RC002': '北京市东城区王府井大街200号',
        'RC003': '北京市朝阳区三里屯太古里',
        'RC004': '北京市海淀区中关村科技园'
      };
      return locations[deviceId] || '未知位置';
    },
    getProcessingSuggestion(alert) {
      const suggestions = {
        'smoke': '1. 立即派遣技术人员到现场\n2. 检查设备周围是否有火源\n3. 确认烟雾传感器是否正常',
        'warning': '1. 立即派遣技术人员到现场\n2. 检查设备周围是否有火源\n3. 确认烟雾传感器是否正常'
      };
      return suggestions[alert.type] || '请联系技术人员进行检查处理';
    },
    getTimelineType(action) {
      if (action.includes('报警') || action.includes('触发')) return 'danger';
      if (action.includes('解决') || action.includes('完成')) return 'success';
      if (action.includes('派发') || action.includes('处理')) return 'primary';
      return 'info';
    },
    selectAlert(alert) {
      this.selectedAlert = alert;
      if (alert.status === 'unread') {
        alert.status = 'read';
      }
    },
    handleSelectAll(checked) {
      if (checked) {
        this.selectedAlertIds = this.filteredAlerts.map(alert => alert.id);
      } else {
        this.selectedAlertIds = [];
      }
    },
    markAsRead(alert) {
      alert.status = 'read';
      alert.processHistory.push({
        id: alert.processHistory.length + 1,
        action: '标记已读',
        operator: '管理员',
        time: new Date().toLocaleString(),
        remark: '手动标记为已读'
      });
      this.$message.success('已标记为已读');
    },
    createWorkOrder(alert) {
      alert.status = 'processing';
      alert.processHistory.push({
        id: alert.processHistory.length + 1,
        action: '派发工单',
        operator: '管理员',
        time: new Date().toLocaleString(),
        remark: '已派发工单给技术人员处理'
      });
      this.$message.success('工单已派发');
    },
    resolveAlert(alert) {
      alert.status = 'resolved';
      alert.processHistory.push({
        id: alert.processHistory.length + 1,
        action: '问题解决',
        operator: '管理员',
        time: new Date().toLocaleString(),
        remark: '问题已解决'
      });
      this.$message.success('报警已解决');
    },
    addRemark() {
      if (!this.newRemark.trim()) {
        this.$message.warning('请输入备注内容');
        return;
      }
      if (this.selectedAlert) {
        this.selectedAlert.processHistory.push({
          id: this.selectedAlert.processHistory.length + 1,
          action: '添加备注',
          operator: '管理员',
          time: new Date().toLocaleString(),
          remark: this.newRemark
        });
        this.newRemark = '';
        this.$message.success('备注已添加');
      }
    },
    refreshAlerts() {
      this.$message.success('报警数据已刷新');
    },
    batchMarkRead() {
      const count = this.selectedAlertIds.length;
      this.selectedAlertIds.forEach(id => {
        const alert = this.alerts.find(a => a.id === id);
        if (alert && alert.status === 'unread') {
          alert.status = 'read';
        }
      });
      this.selectedAlertIds = [];
      this.selectAll = false;
      this.$message.success(`已标记 ${count} 个报警为已读`);
    },
    batchCreateWorkOrder() {
      const count = this.selectedAlertIds.length;
      this.selectedAlertIds.forEach(id => {
        const alert = this.alerts.find(a => a.id === id);
        if (alert && alert.status !== 'resolved') {
          alert.status = 'processing';
        }
      });
      this.selectedAlertIds = [];
      this.selectAll = false;
      this.$message.success(`已为 ${count} 个报警创建工单`);
    },
    batchResolve() {
      const count = this.selectedAlertIds.length;
      this.selectedAlertIds.forEach(id => {
        const alert = this.alerts.find(a => a.id === id);
        if (alert) {
          alert.status = 'resolved';
        }
      });
      this.selectedAlertIds = [];
      this.selectAll = false;
      this.$message.success(`已解决 ${count} 个报警`);
    }
  },
  mounted() {
    this.$nextTick(() => {
      // 初始化分页数据
      this.ordersPagination.total = this.allRecentOrders.length;
      this.devicesPagination.total = this.allDeviceStatus.length;
      this.updateOrdersData();
      this.updateDevicesData();

      // 初始化图表
      this.initTrendChart();
      this.initPieChart();
    });
  }
}
</script>

<style scoped>
.dashboard {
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

.charts-section,
.tables-section {
  margin-bottom: 20px;
}

.el-card {
  border-radius: 8px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  cursor: pointer;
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

.stat-icon i {
  font-size: 24px;
}

.charts-section,
.tables-section {
  margin-bottom: 20px;
}

.el-card {
  border-radius: 8px;
}

/* 报警卡片样式 */
.alert-card {
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
}

.alert-card:hover {
  border-color: #F56C6C;
  box-shadow: 0 4px 20px rgba(245, 108, 108, 0.2);
  transform: translateY(-2px);
}

.alert-card .stat-icon {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(245, 108, 108, 0.7);
  }

  70% {
    box-shadow: 0 0 0 10px rgba(245, 108, 108, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(245, 108, 108, 0);
  }
}

.alert-dialog .el-dialog__body {
  padding: 0;
}

.alert-management {
  height: 700px;
  display: flex;
  flex-direction: column;
}

.alert-stats {
  padding: 20px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 8px;
  color: white;
  gap: 12px;
}

.stat-item.danger {
  background: linear-gradient(135deg, #ff6b6b, #ee5a52);
}

.stat-item.warning {
  background: linear-gradient(135deg, #feca57, #ff9ff3);
}

.stat-item.info {
  background: linear-gradient(135deg, #74b9ff, #0984e3);
}

.stat-item.success {
  background: linear-gradient(135deg, #00b894, #00a085);
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-number {
  font-size: 24px;
  font-weight: 600;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
  margin-top: 4px;
}

.alert-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.alert-list-panel {
  width: 400px;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
}

.filter-bar {
  padding: 16px;
  border-bottom: 1px solid #e4e7ed;
  background: #fafafa;
}

.alert-list {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
  background: #f9f9f9;
}

.list-count {
  font-size: 12px;
  color: #909399;
}

.list-content {
  overflow-y: auto;
  height: 419px;
}

.alert-item {
  display: flex;
  align-items: flex-start;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: all 0.3s;
  gap: 12px;
}

.alert-item:hover {
  background: #f5f7fa;
}

.alert-item.active {
  background: #e6f7ff;
  border-left: 3px solid #409EFF;
}

.alert-item.unread {
  background: #fff7e6;
}

.alert-item.danger {
  border-left: 3px solid #F56C6C;
}

.alert-item.warning {
  border-left: 3px solid #E6A23C;
}

.alert-item.info {
  border-left: 3px solid #409EFF;
}

.alert-icon {
  margin-top: 2px;
}

.alert-icon-danger {
  color: #F56C6C;
}

.alert-icon-warning {
  color: #E6A23C;
}

.alert-icon-info {
  color: #409EFF;
}

.alert-info {
  flex: 1;
  min-width: 0;
}

.alert-title {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.alert-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.device-name {
  font-size: 12px;
  color: #409EFF;
  background: #e6f7ff;
  padding: 2px 6px;
  border-radius: 3px;
}

.alert-time {
  font-size: 12px;
  color: #909399;
}

.alert-desc {
  font-size: 12px;
  color: #606266;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.alert-status {
  margin-top: 2px;
}

.alert-detail-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.alert-detail {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.alert-level-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: 500;
  color: white;
}

.alert-level-badge.danger {
  background: #F56C6C;
}

.alert-level-badge.warning {
  background: #E6A23C;
}

.alert-level-badge.info {
  background: #409EFF;
}

.alert-descriptions {
  margin-bottom: 24px;
}

.processing-suggestion {
  margin-bottom: 24px;
}

.processing-suggestion h4 {
  margin: 0 0 12px;
  color: #303133;
  font-size: 16px;
}

.suggestion-content {
  background: #f0f9ff;
  border: 1px solid #b3d8ff;
  border-radius: 4px;
  padding: 16px;
  color: #0c4a6e;
  line-height: 1.6;
  white-space: pre-line;
}

.processing-history {
  margin-bottom: 24px;
}

.processing-history h4 {
  margin: 0 0 16px;
  color: #303133;
  font-size: 16px;
}

.history-content {
  padding: 8px 0;
}

.history-action {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.history-operator {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.history-remark {
  font-size: 13px;
  color: #606266;
  background: #f5f7fa;
  padding: 8px;
  border-radius: 4px;
}

.add-remark h4 {
  margin: 0 0 12px;
  color: #303133;
  font-size: 16px;
}

.remark-actions {
  margin-top: 12px;
  text-align: right;
}

.no-selection {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.alert-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-top: 1px solid #e4e7ed;
  background: #fafafa;
}

.batch-actions {
  display: flex;
  gap: 8px;
}

.pagination-info {
  font-size: 12px;
  color: #909399;
  color: #303133;
}
</style>
