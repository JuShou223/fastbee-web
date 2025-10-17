<template>
  <div class="finance">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <h3>¥125,680</h3>
              <p>总积分价值</p>
            </div>
            <div class="stat-icon" style="background-color: #409EFF;">
              <i class="el-icon-coin"></i>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <h3>¥8,456</h3>
              <p>今日发放</p>
            </div>
            <div class="stat-icon" style="background-color: #67C23A;">
              <i class="el-icon-money"></i>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <h3>¥45,230</h3>
              <p>提现申请</p>
            </div>
            <div class="stat-icon" style="background-color: #E6A23C;">
              <i class="el-icon-s-finance"></i>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <h3>15</h3>
              <p>待处理</p>
            </div>
            <div class="stat-icon" style="background-color: #F56C6C;">
              <i class="el-icon-warning"></i>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card>
          <div slot="header">积分发放趋势</div>
          <div ref="pointsChart" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <div slot="header">提现统计</div>
          <div ref="withdrawChart" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Tabs -->
    <el-card>
      <el-tabs v-model="activeTab">
        <!-- 积分管理 -->
        <el-tab-pane label="积分管理" name="points">
          <!-- 搜索栏省略... -->
          <el-table :data="pointsList" v-loading="pointsLoading">
            <el-table-column prop="id" label="记录ID" width="120" />
            <el-table-column prop="username" label="用户" width="100" />
            <el-table-column prop="orderId" label="订单号" width="140" />
            <el-table-column label="类型" width="100">
              <template slot-scope="scope">
                <el-tag :type="getPointsTypeColor(scope.row.type)">
                  {{ getPointsTypeText(scope.row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="积分变化" width="120">
              <template slot-scope="scope">
                <span :class="scope.row.amount > 0 ? 'text-success' : 'text-danger'">
                  {{ scope.row.amount > 0 ? '+' : '' }}{{ scope.row.amount }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="balance" label="余额" width="100" />
            <el-table-column prop="description" label="描述" />
            <el-table-column prop="createTime" label="时间" width="180" />
          </el-table>
        </el-tab-pane>

        <!-- 提现管理 -->
        <el-tab-pane label="提现管理" name="withdraw">
          <el-table :data="withdrawList" v-loading="withdrawLoading">
            <el-table-column type="selection" width="55" />
            <el-table-column prop="id" label="申请号" min-width="140" />
            <el-table-column prop="username" label="用户" min-width="100" />
            <el-table-column prop="amount" label="提现金额" min-width="120">
              <template slot-scope="scope">
                <span class="text-danger">¥{{ scope.row.amount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="points" label="消耗积分" min-width="100" />
            <el-table-column prop="account" label="收款账户" min-width="200" />
            <el-table-column label="状态" min-width="100">
              <template slot-scope="scope">
                <el-tag :type="getWithdrawStatusColor(scope.row.status)">
                  {{ getWithdrawStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="申请时间" min-width="180" />
            <el-table-column prop="processTime" label="处理时间" min-width="180" />
            <el-table-column label="操作" width="200" fixed="right">
              <template slot-scope="scope">
                <el-button type="text" @click="viewWithdraw(scope.row)" size="mini">详情</el-button>
                <el-button v-if="scope.row.status === 'pending'" type="text" @click="approveWithdraw(scope.row)"
                  size="mini">通过</el-button>
                <el-button v-if="scope.row.status === 'pending'" type="text" @click="rejectWithdraw(scope.row)"
                  size="mini">拒绝</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 收益统计 -->
        <el-tab-pane label="收益统计" name="revenue">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-card>
                <div slot="header">月度收益统计</div>
                <div ref="monthlyChart" style="height: 300px;"></div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card>
                <div slot="header">收益构成</div>
                <div ref="revenueChart" style="height: 300px;"></div>
              </el-card>
            </el-col>
          </el-row>

          <el-card style="margin-top: 20px;">
            <div slot="header">详细收益数据</div>
            <el-table :data="revenueList">
              <el-table-column prop="date" label="日期" min-width="120" />
              <el-table-column prop="totalRevenue" label="总收益" min-width="120" />
              <el-table-column prop="platformFee" label="平台费用" min-width="120" />
              <el-table-column prop="pointsCost" label="积分成本" min-width="120" />
              <el-table-column prop="netProfit" label="净利润" min-width="120" />
              <el-table-column prop="recycleCount" label="回收次数" min-width="100" />
              <el-table-column prop="avgOrderValue" label="平均单价" min-width="120" />
            </el-table>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
import * as echarts from 'echarts';
import { Message, MessageBox } from "element-ui";
require('echarts/theme/macarons') // echarts theme

export default {
  data() {
    return {
      activeTab: "points",
      pointsLoading: false,
      withdrawLoading: false,
      pointsList: [
        { id: "P20241201001", username: "张三", orderId: "R20241201001", type: "recycle", amount: 12, balance: 856, description: "塑料瓶回收奖励", createTime: "2024-12-01 10:30:25" },
        { id: "P20241201002", username: "李四", orderId: "R20241201002", type: "recycle", amount: 25, balance: 481, description: "废纸回收奖励", createTime: "2024-12-01 10:25:16" },
        { id: "P20241201003", username: "王五", orderId: "", type: "consume", amount: -50, balance: 974, description: "积分兑换商品", createTime: "2024-12-01 09:45:32" }
      ],
      withdrawList: [
        { id: "W20241201001", username: "张三", amount: 100, points: 1000, account: "622848****1234", status: "pending", createTime: "2024-12-01 09:30:00", processTime: "" },
        { id: "W20241130001", username: "李四", amount: 50, points: 500, account: "621226****5678", status: "completed", createTime: "2024-11-30 14:20:00", processTime: "2024-11-30 16:45:00" },
        { id: "W20241130002", username: "王五", amount: 200, points: 2000, account: "招商银行****9012", status: "approved", createTime: "2024-11-30 11:15:00", processTime: "2024-11-30 15:30:00" }
      ],
      revenueList: [
        { date: "2024-12-01", totalRevenue: 8456, platformFee: 1691, pointsCost: 2537, netProfit: 4228, recycleCount: 1258, avgOrderValue: 6.72 },
        { date: "2024-11-30", totalRevenue: 7892, platformFee: 1578, pointsCost: 2368, netProfit: 3946, recycleCount: 1187, avgOrderValue: 6.65 }
      ]
    };
  },
  watch: {
    activeTab(newVal) {
      console.log("Active tab changed to:", newVal);
      if (newVal === "revenue") {
        this.$nextTick(() => {
          this.initMonthlyChart();
          this.initRevenueChart();
        });
      }
    }
  },
  methods: {
    getPointsTypeColor(type) {
      switch (type) {
        case "recycle": return "success";
        case "activity": return "primary";
        case "consume": return "warning";
        default: return "info";
      }
    },
    getPointsTypeText(type) {
      switch (type) {
        case "recycle": return "投递奖励";
        case "activity": return "活动奖励";
        case "consume": return "积分消费";
        default: return "未知";
      }
    },
    getWithdrawStatusColor(status) {
      switch (status) {
        case "pending": return "warning";
        case "approved": return "primary";
        case "completed": return "success";
        case "rejected": return "danger";
        default: return "info";
      }
    },
    getWithdrawStatusText(status) {
      switch (status) {
        case "pending": return "待审核";
        case "approved": return "审核通过";
        case "completed": return "已打款";
        case "rejected": return "已拒绝";
        default: return "未知";
      }
    },
    viewWithdraw(row) {
      Message.info("查看提现详情功能开发中...");
    },
    approveWithdraw(row) {
      MessageBox.confirm(`确定要通过用户"${row.username}"的提现申请吗？`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "success"
      }).then(() => {
        row.status = "approved";
        row.processTime = new Date().toLocaleString();
        Message.success("提现申请已通过");
      }).catch(() => { });
    },
    rejectWithdraw(row) {
      MessageBox.confirm(`确定要拒绝用户"${row.username}"的提现申请吗？`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        row.status = "rejected";
        row.processTime = new Date().toLocaleString();
        Message.success("提现申请已拒绝");
      }).catch(() => { });
    },
    initPointsChart() {
      const chart = echarts.init(this.$refs.pointsChart, 'macarons');
      chart.setOption({
        tooltip: { trigger: "axis" },
        legend: { data: ["积分发放", "积分消费"] },
        xAxis: { type: "category", data: ["11-25", "11-26", "11-27", "11-28", "11-29", "11-30", "12-01"] },
        yAxis: { type: "value" },
        series: [
          { name: "积分发放", type: "line", data: [2400, 2800, 2600, 3200, 2900, 3100, 3400], smooth: true, itemStyle: { color: "#67C23A" } },
          { name: "积分消费", type: "line", data: [800, 950, 1100, 1250, 980, 1350, 1200], smooth: true, itemStyle: { color: "#E6A23C" } }
        ]
      });
    },
    initWithdrawChart() {
      const chart = echarts.init(this.$refs.withdrawChart, 'macarons');
      chart.setOption({
        tooltip: { trigger: "item" },
        legend: { orient: "vertical", left: "left" },
        series: [
          {
            name: "提现状态", type: "pie", radius: "50%", data: [
              { value: 15, name: "待审核" },
              { value: 25, name: "审核通过" },
              { value: 156, name: "已打款" },
              { value: 8, name: "已拒绝" }
            ]
          }
        ]
      });
    },
    initMonthlyChart() {
      const chart = echarts.init(this.$refs.monthlyChart, 'macarons');
      chart.setOption({
        tooltip: { trigger: "axis" },
        xAxis: { type: "category", data: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"] },
        yAxis: { type: "value" },
        series: [{ name: "月度收益", type: "bar", data: [85000, 92000, 98000, 105000, 112000, 118000, 125000, 132000, 128000, 135000, 142000, 148000], itemStyle: { color: "#409EFF" } }]
      });
    },
    initRevenueChart() {
      const chart = echarts.init(this.$refs.revenueChart, 'macarons');
      chart.setOption({
        tooltip: { trigger: "item" },
        legend: { orient: "vertical", left: "left" },
        series: [
          {
            name: "收益构成", type: "pie", radius: "50%", data: [
              { value: 4228, name: "净利润" },
              { value: 2537, name: "积分成本" },
              { value: 1691, name: "平台费用" }
            ]
          }
        ]
      });
    }
  },
  mounted() {
    this.initPointsChart();
    this.initWithdrawChart();
    // this.initMonthlyChart();
    // this.initRevenueChart();
  }
};
</script>

<style scoped>
/* 保持原样 */
.finance {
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

.text-success {
  color: #67c23a;
  font-weight: 600;
}

.text-danger {
  color: #f56c6c;
  font-weight: 600;
}
</style>
