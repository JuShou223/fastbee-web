<template>
  <div class="alert-management">
    <!-- 统计卡片区域 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card danger">
          <div class="stat-content">
            <div class="stat-info">
              <h3>{{ urgentCount }}</h3>
              <p>紧急报警</p>
            </div>
            <div class="stat-icon">
              <i class="el-icon-warning"></i>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card warning">
          <div class="stat-content">
            <div class="stat-info">
              <h3>{{ warningCount }}</h3>
              <p>警告报警</p>
            </div>
            <div class="stat-icon">
              <i class="el-icon-bell"></i>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card info">
          <div class="stat-content">
            <div class="stat-info">
              <h3>{{ infoCount }}</h3>
              <p>提醒信息</p>
            </div>
            <div class="stat-icon">
              <i class="el-icon-info"></i>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card success">
          <div class="stat-content">
            <div class="stat-info">
              <h3>{{ resolvedCount }}</h3>
              <p>已处理</p>
            </div>
            <div class="stat-icon">
              <i class="el-icon-circle-check"></i>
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
            <span>报警趋势分析</span>
          </template>
          <div ref="trendChart" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template slot="header">
            <span>设备报警分布</span>
          </template>
          <div ref="deviceChart" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选工具栏 -->
    <el-card class="filter-card">
      <el-row :gutter="20">
        <el-col :span="20">
          <el-row :gutter="20">
            <el-col :span="5">
              <el-date-picker v-model="filterForm.dateRange" type="datetimerange" range-separator="至"
                start-placeholder="开始时间" end-placeholder="结束时间" format="yyyy-MM-dd HH:mm"
                value-format="yyyy-MM-dd HH:mm:ss" />
            </el-col>
            <el-col :span="4">
              <el-select v-model="filterForm.level" placeholder="报警级别" clearable>
                <el-option label="全部级别" value="" />
                <el-option label="紧急报警" value="danger" />
                <el-option label="警告报警" value="warning" />
                <el-option label="提醒信息" value="info" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="filterForm.device" placeholder="设备筛选" clearable>
                <el-option label="全部设备" value="" />
                <el-option label="RC001" value="RC001" />
                <el-option label="RC002" value="RC002" />
                <el-option label="RC003" value="RC003" />
                <el-option label="RC004" value="RC004" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="filterForm.status" placeholder="处理状态" clearable>
                <el-option label="全部状态" value="" />
                <el-option label="未读" value="unread" />
                <el-option label="已读" value="read" />
                <el-option label="处理中" value="processing" />
                <el-option label="已解决" value="resolved" />
              </el-select>
            </el-col>
            <el-col :span="5">
              <el-input v-model="filterForm.keyword" placeholder="搜索报警内容" clearable>
                <i slot="prefix" class="el-icon-search"></i>
              </el-input>
            </el-col>
            <el-col :span="2">
              <el-button type="primary" @click="handleSearch">
                <i class="el-icon-search"></i>
              </el-button>
            </el-col>
          </el-row>
        </el-col>
        <el-col :span="4" class="text-right">
          <el-button type="success" @click="exportData">
            <i class="el-icon-download"></i>
            导出数据
          </el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 报警表格 -->
    <el-card>
      <template slot="header">
        <div class="table-header">
          <span>报警列表</span>
          <div class="header-actions">
            <el-button type="primary" size="small" @click="refreshData">
              <i class="el-icon-refresh"></i>
              刷新
            </el-button>
            <el-button type="warning" size="small" @click="showRuleDialog">
              <i class="el-icon-setting"></i>
              报警规则
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="alertList" v-loading="loading" @selection-change="handleSelectionChange" row-key="id">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="报警ID" width="80" />
        <el-table-column label="报警级别" width="100">
          <template slot-scope="scope">
            <el-tag :type="getAlertTagType(scope.row.level)" size="small">
              <i :class="`el-icon-${getAlertIcon(scope.row.type)}`" style="margin-right: 4px;"></i>
              {{ getLevelText(scope.row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="deviceId" label="设备编号" width="100" />
        <el-table-column prop="deviceLocation" label="设备位置" width="200" />
        <el-table-column prop="title" label="报警标题" width="200" />
        <el-table-column prop="description" label="报警描述" show-overflow-tooltip />
        <el-table-column label="处理状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="getStatusTagType(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="报警时间" width="180" />
        <el-table-column prop="processTime" label="处理时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button v-if="scope.row.status === 'unread'" type="primary" text size="small"
              @click="markAsRead(scope.row)">
              标记已读
            </el-button>
            <el-button v-if="scope.row.status !== 'resolved'" type="success" text size="small"
              @click="createWorkOrder(scope.row)">
              派发工单
            </el-button>
            <el-button v-if="scope.row.status === 'processing'" type="warning" text size="small"
              @click="resolveAlert(scope.row)">
              标记解决
            </el-button>
            <el-button type="info" text size="small" @click="viewDetail(scope.row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 批量操作栏 -->
      <div class="batch-actions" v-if="selectedAlerts.length > 0">
        <div class="batch-info">
          已选择 <strong>{{ selectedAlerts.length }}</strong> 条报警
        </div>
        <div class="batch-buttons">
          <el-button type="primary" size="small" @click="batchMarkRead">
            批量已读
          </el-button>
          <el-button type="success" size="small" @click="batchCreateWorkOrder">
            批量派单
          </el-button>
          <el-button type="warning" size="small" @click="batchResolve">
            批量解决
          </el-button>
          <el-button type="danger" size="small" @click="batchDelete">
            批量删除
          </el-button>
        </div>
      </div>

      <!-- 分页 -->
      <el-pagination :current-page.sync="pagination.page" :page-size.sync="pagination.size" :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; text-align: right;" @size-change="handleSizeChange"
        @current-change="handleCurrentChange" />
    </el-card>

    <!-- 报警详情弹窗 -->
    <el-dialog :visible.sync="detailDialogVisible" title="报警详情" width="800px">
      <div v-if="currentAlert" class="alert-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="报警ID">{{ currentAlert.id }}</el-descriptions-item>
          <el-descriptions-item label="报警级别">
            <el-tag :type="getAlertTagType(currentAlert.level)">
              {{ getLevelText(currentAlert.level) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="设备编号">{{ currentAlert.deviceId }}</el-descriptions-item>
          <el-descriptions-item label="设备位置">{{ currentAlert.deviceLocation }}</el-descriptions-item>
          <el-descriptions-item label="报警类型">{{ getTypeText(currentAlert.type) }}</el-descriptions-item>
          <el-descriptions-item label="处理状态">
            <el-tag :type="getStatusTagType(currentAlert.status)">
              {{ getStatusText(currentAlert.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="报警时间">{{ currentAlert.createTime }}</el-descriptions-item>
          <el-descriptions-item label="处理时间">{{ currentAlert.processTime || '未处理' }}</el-descriptions-item>
          <el-descriptions-item label="报警描述" :span="2">
            {{ currentAlert.description }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 处理建议 -->
        <div class="processing-suggestion">
          <h4>处理建议</h4>
          <div class="suggestion-content">
            {{ getProcessingSuggestion(currentAlert) }}
          </div>
        </div>

        <!-- 处理记录 -->
        <div class="processing-history">
          <h4>处理记录</h4>
          <el-timeline>
            <el-timeline-item v-for="record in currentAlert.processHistory" :key="record.id" :timestamp="record.time"
              :type="getTimelineType(record.action)">
              <div class="history-content">
                <div class="history-action">{{ record.action }}</div>
                <div class="history-operator">操作人: {{ record.operator }}</div>
                <div v-if="record.remark" class="history-remark">{{ record.remark }}</div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>
    </el-dialog>

    <!-- 报警规则配置弹窗 -->
    <el-dialog :visible.sync="ruleDialogVisible" title="报警规则配置" width="1000px">
      <el-tabs v-model="activeRuleTab">
        <el-tab-pane label="阈值设置" name="threshold">
          <el-table :data="thresholdRules">
            <el-table-column prop="type" label="监控项目" width="120" />
            <el-table-column prop="name" label="项目名称" width="150" />
            <el-table-column label="警告阈值" width="200">
              <template slot-scope="scope">
                <el-input-number v-model="scope.row.warningThreshold" :precision="scope.row.precision"
                  :step="scope.row.step" size="small" />
                <span style="margin-left: 8px;">{{ scope.row.unit }}</span>
              </template>
            </el-table-column>
            <el-table-column label="紧急阈值" width="200">
              <template slot-scope="scope">
                <el-input-number v-model="scope.row.dangerThreshold" :precision="scope.row.precision"
                  :step="scope.row.step" size="small" />
                <span style="margin-left: 8px;">{{ scope.row.unit }}</span>
              </template>
            </el-table-column>
            <el-table-column label="启用状态" width="100">
              <template slot-scope="scope">
                <el-switch v-model="scope.row.enabled" />
              </template>
            </el-table-column>
            <el-table-column prop="updateTime" label="更新时间" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="通知设置" name="notification">
          <el-form :model="notificationConfig" label-width="120px">
            <el-form-item label="邮件通知">
              <el-switch v-model="notificationConfig.email.enabled" />
              <el-input v-if="notificationConfig.email.enabled" v-model="notificationConfig.email.recipients"
                placeholder="多个邮箱用逗号分隔" style="margin-left: 10px; width: 300px;" />
            </el-form-item>
            <el-form-item label="短信通知">
              <el-switch v-model="notificationConfig.sms.enabled" />
              <el-input v-if="notificationConfig.sms.enabled" v-model="notificationConfig.sms.phones"
                placeholder="多个手机号用逗号分隔" style="margin-left: 10px; width: 300px;" />
            </el-form-item>
            <el-form-item label="微信通知">
              <el-switch v-model="notificationConfig.wechat.enabled" />
            </el-form-item>
            <el-form-item label="通知频率">
              <el-select v-model="notificationConfig.frequency">
                <el-option label="立即通知" value="immediate" />
                <el-option label="5分钟内最多1次" value="5min" />
                <el-option label="15分钟内最多1次" value="15min" />
                <el-option label="1小时内最多1次" value="1hour" />
              </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="自动处理" name="auto">
          <el-table :data="autoRules">
            <el-table-column prop="condition" label="触发条件" />
            <el-table-column prop="action" label="自动操作" />
            <el-table-column label="启用状态" width="100">
              <template slot-scope="scope">
                <el-switch v-model="scope.row.enabled" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template slot-scope="scope">
                <el-button type="primary" text size="small" @click="editAutoRule(scope.row)">
                  编辑
                </el-button>
                <el-button type="danger" text size="small" @click="deleteAutoRule(scope.row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <div style="margin-top: 20px;">
            <el-button type="primary" @click="addAutoRule">添加自动处理规则</el-button>
          </div>
        </el-tab-pane>
      </el-tabs>

      <template slot="footer">
        <el-button @click="ruleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRules">保存配置</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import * as echarts from 'echarts';
require('echarts/theme/macarons') // echarts theme

export default {
  name: 'AlertManagement',
  data() {
    return {
      loading: false,
      detailDialogVisible: false,
      ruleDialogVisible: false,
      activeRuleTab: 'threshold',
      currentAlert: null,
      selectedAlerts: [],
      filterForm: {
        dateRange: null,
        level: '',
        device: '',
        status: '',
        keyword: ''
      },
      pagination: {
        page: 1,
        size: 20,
        total: 500
      },
      alerts: [
        {
          id: 1,
          type: 'smoke',
          level: 'danger',
          title: 'RC003设备烟雾报警',
          description: '三里屯太古里设备检测到烟雾异常，请立即检查设备周围环境',
          deviceId: 'RC003',
          deviceLocation: '北京市朝阳区三里屯太古里',
          status: 'unread',
          createTime: '2024-12-01 14:30:00',
          processTime: '',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:30:00', remark: '烟雾传感器检测到异常' }
          ]
        },
        {
          id: 2,
          type: 'temperature',
          level: 'danger',
          title: 'RC002设备温度异常',
          description: '王府井设备温度达到42°C，超过安全阈值',
          deviceId: 'RC002',
          deviceLocation: '北京市东城区王府井大街200号',
          status: 'read',
          createTime: '2024-12-01 14:25:00',
          processTime: '',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:25:00', remark: '温度传感器检测到异常' },
            { id: 2, action: '已确认', operator: '张技术员', time: '2024-12-01 14:26:00', remark: '已查看报警信息' }
          ]
        },
        {
          id: 3,
          type: 'voltage',
          level: 'warning',
          title: 'RC003设备电压不稳',
          description: '设备电压降至195V，低于正常工作范围',
          deviceId: 'RC003',
          deviceLocation: '北京市朝阳区三里屯太古里',
          status: 'processing',
          createTime: '2024-12-01 14:22:00',
          processTime: '2024-12-01 14:23:00',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:22:00', remark: '电压监测异常' },
            { id: 2, action: '派发工单', operator: '运维管理员', time: '2024-12-01 14:23:00', remark: '已派发给李技术员处理' }
          ]
        },
        {
          id: 4,
          type: 'capacity',
          level: 'warning',
          title: 'RC001容量告警',
          description: '天安门设备塑料仓容量已达92%，即将满载',
          deviceId: 'RC001',
          deviceLocation: '北京市东城区天安门广场东侧',
          status: 'read',
          createTime: '2024-12-01 14:15:00',
          processTime: '',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:15:00', remark: '容量传感器检测到告警' }
          ]
        },
        {
          id: 5,
          type: 'network',
          level: 'info',
          title: 'RC004网络异常',
          description: '设备网络连接不稳定，可能影响数据上传',
          deviceId: 'RC004',
          deviceLocation: '北京市海淀区中关村科技园',
          status: 'resolved',
          createTime: '2024-12-01 14:10:00',
          processTime: '2024-12-01 14:25:00',
          processHistory: [
            { id: 1, action: '报警触发', operator: '系统', time: '2024-12-01 14:10:00', remark: '网络连接异常' },
            { id: 2, action: '问题解决', operator: '网络管理员', time: '2024-12-01 14:25:00', remark: '重启网络设备，连接恢复正常' }
          ]
        }
      ],
      thresholdRules: [
        { type: 'temperature', name: '设备温度', warningThreshold: 35, dangerThreshold: 40, unit: '°C', precision: 1, step: 1, enabled: true, updateTime: '2024-12-01 10:00:00' },
        { type: 'voltage', name: '供电电压', warningThreshold: 200, dangerThreshold: 190, unit: 'V', precision: 0, step: 5, enabled: true, updateTime: '2024-12-01 10:00:00' },
        { type: 'capacity', name: '容量告警', warningThreshold: 80, dangerThreshold: 95, unit: '%', precision: 0, step: 5, enabled: true, updateTime: '2024-12-01 10:00:00' },
        { type: 'humidity', name: '环境湿度', warningThreshold: 70, dangerThreshold: 85, unit: '%', precision: 0, step: 5, enabled: true, updateTime: '2024-12-01 10:00:00' }
      ],
      notificationConfig: {
        email: {
          enabled: true,
          recipients: 'admin@example.com,tech@example.com'
        },
        sms: {
          enabled: true,
          phones: '13800138000,13900139000'
        },
        wechat: {
          enabled: false
        },
        frequency: '5min'
      },
      autoRules: [
        { id: 1, condition: '容量达到95%', action: '自动通知清运人员', enabled: true },
        { id: 2, condition: '网络异常超过5分钟', action: '自动重启网络设备', enabled: false },
        { id: 3, condition: '温度异常超过10分钟', action: '自动关闭设备电源', enabled: true }
      ]
    };
  },
  computed: {
    urgentCount() {
      return this.alerts.filter(alert => alert.level === 'danger' && alert.status !== 'resolved').length;
    },
    warningCount() {
      return this.alerts.filter(alert => alert.level === 'warning' && alert.status !== 'resolved').length;
    },
    infoCount() {
      return this.alerts.filter(alert => alert.level === 'info' && alert.status !== 'resolved').length;
    },
    resolvedCount() {
      return this.alerts.filter(alert => alert.status === 'resolved').length;
    },
    alertList() {
      return this.alerts.filter(alert => {
        if (this.filterForm.level && alert.level !== this.filterForm.level) return false;
        if (this.filterForm.device && alert.deviceId !== this.filterForm.device) return false;
        if (this.filterForm.status && alert.status !== this.filterForm.status) return false;
        if (this.filterForm.keyword && !alert.title.includes(this.filterForm.keyword) && !alert.description.includes(this.filterForm.keyword)) return false;
        return true;
      });
    }
  },
  methods: {
    getAlertIcon(type) {
      switch (type) {
        case 'smoke': return 'warning';
        case 'temperature': return 'thermometer';
        case 'voltage': return 'lightning';
        case 'capacity': return 'box';
        case 'network': return 'wifi';
        default: return 'bell';
      }
    },
    getAlertTagType(level) {
      switch (level) {
        case 'danger': return 'danger';
        case 'warning': return 'warning';
        case 'info': return 'info';
        default: return 'info';
      }
    },
    getLevelText(level) {
      switch (level) {
        case 'danger': return '紧急';
        case 'warning': return '警告';
        case 'info': return '提醒';
        default: return '未知';
      }
    },
    getTypeText(type) {
      switch (type) {
        case 'smoke': return '烟雾报警';
        case 'temperature': return '温度异常';
        case 'voltage': return '电压异常';
        case 'capacity': return '容量告警';
        case 'network': return '网络异常';
        default: return '未知类型';
      }
    },
    getStatusTagType(status) {
      switch (status) {
        case 'unread': return 'warning';
        case 'read': return 'info';
        case 'processing': return 'primary';
        case 'resolved': return 'success';
        default: return 'info';
      }
    },
    getStatusText(status) {
      switch (status) {
        case 'unread': return '未读';
        case 'read': return '已读';
        case 'processing': return '处理中';
        case 'resolved': return '已解决';
        default: return '未知';
      }
    },
    getProcessingSuggestion(alert) {
      const suggestions = {
        'smoke': '1. 立即派遣技术人员到现场\n2. 检查设备周围是否有火源\n3. 确认烟雾传感器是否正常\n4. 如确认火灾立即报警119',
        'temperature': '1. 检查设备散热系统是否正常\n2. 清理设备通风口灰尘\n3. 检查环境温度是否过高\n4. 必要时暂停设备运行',
        'voltage': '1. 检查电源线路连接\n2. 测量供电电压是否稳定\n3. 检查UPS电源状态\n4. 联系电力部门确认供电情况',
        'capacity': '1. 安排清运人员及时清理\n2. 通知用户暂停投递\n3. 检查压缩装置是否正常\n4. 优化清运计划',
        'network': '1. 检查网络设备连接\n2. 测试网络信号强度\n3. 重启网络设备\n4. 联系网络服务商'
      };
      return suggestions[alert.type] || '请联系技术人员进行检查处理';
    },
    getTimelineType(action) {
      if (action.includes('报警') || action.includes('触发')) return 'danger';
      if (action.includes('解决') || action.includes('完成')) return 'success';
      if (action.includes('派发') || action.includes('处理')) return 'primary';
      return 'info';
    },
    handleSearch() {
      console.log('搜索条件:', this.filterForm);
      this.pagination.page = 1;
    },
    handleSelectionChange(selection) {
      this.selectedAlerts = selection;
    },
    handleSizeChange(size) {
      this.pagination.size = size;
      this.pagination.page = 1;
    },
    handleCurrentChange(page) {
      this.pagination.page = page;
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
      alert.processTime = new Date().toLocaleString();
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
      alert.processTime = new Date().toLocaleString();
      alert.processHistory.push({
        id: alert.processHistory.length + 1,
        action: '问题解决',
        operator: '管理员',
        time: new Date().toLocaleString(),
        remark: '问题已解决'
      });
      this.$message.success('报警已解决');
    },
    viewDetail(alert) {
      this.currentAlert = alert;
      this.detailDialogVisible = true;
    },
    batchMarkRead() {
      const count = this.selectedAlerts.length;
      this.selectedAlerts.forEach(alert => {
        if (alert.status === 'unread') {
          alert.status = 'read';
        }
      });
      this.selectedAlerts = [];
      this.$message.success(`已标记 ${count} 个报警为已读`);
    },
    batchCreateWorkOrder() {
      const count = this.selectedAlerts.length;
      this.selectedAlerts.forEach(alert => {
        if (alert.status !== 'resolved') {
          alert.status = 'processing';
          alert.processTime = new Date().toLocaleString();
        }
      });
      this.selectedAlerts = [];
      this.$message.success(`已为 ${count} 个报警创建工单`);
    },
    batchResolve() {
      const count = this.selectedAlerts.length;
      this.selectedAlerts.forEach(alert => {
        alert.status = 'resolved';
        alert.processTime = new Date().toLocaleString();
      });
      this.selectedAlerts = [];
      this.$message.success(`已解决 ${count} 个报警`);
    },
    batchDelete() {
      this.$confirm(`确定要删除选中的 ${this.selectedAlerts.length} 个报警吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const count = this.selectedAlerts.length;
        this.selectedAlerts.forEach(alert => {
          const index = this.alerts.findIndex(a => a.id === alert.id);
          if (index > -1) {
            this.alerts.splice(index, 1);
          }
        });
        this.selectedAlerts = [];
        this.$message.success(`已删除 ${count} 个报警`);
      }).catch(() => {
        // 用户取消
      });
    },
    refreshData() {
      this.loading = true;
      setTimeout(() => {
        this.loading = false;
        this.$message.success('数据已刷新');
      }, 1000);
    },
    exportData() {
      this.$message.success('数据导出功能开发中...');
    },
    showRuleDialog() {
      this.ruleDialogVisible = true;
    },
    saveRules() {
      this.$message.success('报警规则配置已保存');
      this.ruleDialogVisible = false;
    },
    editAutoRule(rule) {
      this.$message.info('编辑自动处理规则功能开发中...');
    },
    deleteAutoRule(rule) {
      this.$confirm('确定要删除这个自动处理规则吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const index = this.autoRules.findIndex(r => r.id === rule.id);
        if (index > -1) {
          this.autoRules.splice(index, 1);
          this.$message.success('自动处理规则已删除');
        }
      }).catch(() => {
        // 用户取消
      });
    },
    addAutoRule() {
      this.$message.info('添加自动处理规则功能开发中...');
    },
    initTrendChart() {
      if (!this.$refs.trendChart) return;

      const chart = echarts.init(this.$refs.trendChart, 'macarons');
      const option = {
        tooltip: { trigger: 'axis' },
        legend: { top: '0%', data: ['紧急报警', '警告报警', '提醒信息'] },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: ['11-25', '11-26', '11-27', '11-28', '11-29', '11-30', '12-01']
        },
        yAxis: { type: 'value' },
        series: [
          {
            name: '紧急报警',
            type: 'line',
            data: [2, 1, 3, 2, 1, 2, 2],
            smooth: true,
            itemStyle: { color: '#F56C6C' }
          },
          {
            name: '警告报警',
            type: 'line',
            data: [5, 3, 4, 6, 4, 5, 2],
            smooth: true,
            itemStyle: { color: '#E6A23C' }
          },
          {
            name: '提醒信息',
            type: 'line',
            data: [8, 6, 7, 9, 5, 8, 1],
            smooth: true,
            itemStyle: { color: '#409EFF' }
          }
        ]
      };
      chart.setOption(option);

      window.addEventListener('resize', () => {
        chart.resize();
      });
    },
    initDeviceChart() {
      if (!this.$refs.deviceChart) return;

      const chart = echarts.init(this.$refs.deviceChart, 'macarons');
      const option = {
        tooltip: { trigger: 'item' },
        legend: { orient: 'vertical', left: 'left' },
        series: [
          {
            name: '设备报警分布',
            type: 'pie',
            radius: '50%',
            data: [
              { value: 3, name: 'RC001' },
              { value: 2, name: 'RC002' },
              { value: 4, name: 'RC003' },
              { value: 1, name: 'RC004' }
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
      };
      chart.setOption(option);

      window.addEventListener('resize', () => {
        chart.resize();
      });
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.initTrendChart();
      this.initDeviceChart();
    });
  }
};
</script>

<style scoped>
.alert-management {
  padding: 10px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.stat-card.danger {
  background: linear-gradient(135deg, #ff6b6b, #ee5a52);
  color: white;
}

.stat-card.warning {
  background: linear-gradient(135deg, #feca57, #ff9ff3);
  color: white;
}

.stat-card.info {
  background: linear-gradient(135deg, #74b9ff, #0984e3);
  color: white;
}

.stat-card.success {
  background: linear-gradient(135deg, #00b894, #00a085);
  color: white;
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-info h3 {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
}

.stat-info p {
  margin: 8px 0 0;
  font-size: 14px;
  opacity: 0.9;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.2);
}

.stat-icon i {
  font-size: 24px;
}

.charts-section {
  margin-bottom: 20px;
}

.filter-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.text-right {
  text-align: right;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.batch-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 4px;
  margin-top: 16px;
}

.batch-info {
  color: #606266;
}

.batch-buttons {
  display: flex;
  gap: 8px;
}

.alert-detail {
  padding: 20px 0;
}

.processing-suggestion {
  margin-top: 24px;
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
  margin-top: 24px;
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
</style>
