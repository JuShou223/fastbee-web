<template>
  <div class="iot-orders">
    <el-card v-show="showSearch" style="margin-bottom: 10px">
      <el-form :model="queryParams" ref="queryForm" :inline="true" size="mini" label-width="76px"
        style="margin-bottom: -18px">
        <el-form-item label="订单号" prop="orderId">
          <el-input v-model="queryParams.orderId" placeholder="请输入订单号" clearable @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item label="用户名称" prop="userName">
          <el-input v-model="queryParams.userName" placeholder="请输入用户名称" clearable @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item label="订单状态" prop="status">
          <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
            <el-option label="待审核" value="pending" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="回收类型" prop="type">
          <el-select v-model="queryParams.type" placeholder="请选择类型" clearable>
            <el-option label="塑料" value="plastic" />
            <el-option label="纸类" value="paper" />
            <el-option label="金属" value="metal" />
          </el-select>
        </el-form-item>
        <el-form-item label="投递时间" prop="dateRange">
          <el-date-picker v-model="queryParams.dateRange" type="daterange" range-separator="至" start-placeholder="开始日期"
            end-placeholder="结束日期" format="yyyy-MM-dd" value-format="yyyy-MM-dd" />
        </el-form-item>
        <el-form-item style="float: right">
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">{{ $t('search')
            }}</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">{{ $t('reset') }}</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20" style="margin-bottom: 10px">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-value">1,258</div>
            <div class="stat-label">今日投递</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-value">45</div>
            <div class="stat-label">待审核</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-value">852.6kg</div>
            <div class="stat-label">今日回收量</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-value">¥12,486</div>
            <div class="stat-label">今日积分价值</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card>
      <el-row :gutter="10" style="margin-bottom: 15px">
        <el-col :span="1.5">
          <el-button type="success" plain icon="el-icon-check" size="mini" :disabled="multiple"
            @click="handleBatchApprove" v-hasPermi="['iot:order:approve']">批量审核</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button type="warning" plain icon="el-icon-download" size="mini" @click="handleExport"
            v-hasPermi="['iot:order:export']">{{ $t('export') }}</el-button>
        </el-col>
        <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
      </el-row>

      <el-table v-loading="loading" :data="orderList" @selection-change="handleSelectionChange" :border="false">
        <el-table-column type="selection" width="55" align="center" />
        <!-- <el-table-column label="订单号" align="center" prop="orderId" width="140" /> -->
        <el-table-column label="用户信息" align="center" width="120">
          <template slot-scope="scope">
            <div class="user-info">
              <!-- <el-avatar :src="scope.row.user.avatar" size="small" /> -->
              <span class="username">{{ scope.row.nickName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="投递设备" align="center" prop="serialNumber" width="200" />
        <el-table-column label="回收类型" align="center" prop="type" width="100">
          <template slot-scope="scope">
            <el-tag :type="getTypeColor(scope.row.type)">
              {{ getTypeText(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="重量(kg)" align="center" prop="weight" width="100" />
        <el-table-column label="积分" align="center" prop="points" width="80" />
        <el-table-column label="订单状态" align="center" prop="status" width="100">
          <template slot-scope="scope">
            <el-tag :type="getStatusColor(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" prop="createTime" width="160">
          <template slot-scope="scope">
            <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}') }}</span>
          </template>
        </el-table-column>
        <el-table-column label="图片" align="center" width="80">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="viewImages(scope.row)"
              v-if="scope.row.images && scope.row.images.length">
              查看({{ scope.row.images.length }})
            </el-button>
            <span v-else class="text-gray">无图片</span>
          </template>
        </el-table-column>
        <el-table-column label="备注" align="left" header-align="center" prop="remark" min-width="120"
          show-overflow-tooltip />
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="180">
          <template slot-scope="scope">
            <el-button size="small" type="text" icon="el-icon-view" @click="handleView(scope.row)"
              v-hasPermi="['iot:order:query']">
              {{ $t('look') }}
            </el-button>
            <el-button size="small" type="text" icon="el-icon-check" @click="handleApprove(scope.row)"
              v-hasPermi="['iot:order:approve']" v-if="scope.row.status === 'pending'">
              审核
            </el-button>
            <el-button size="small" type="text" icon="el-icon-close" @click="handleReject(scope.row)"
              v-hasPermi="['iot:order:reject']" v-if="scope.row.status === 'pending'">
              拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination style="margin-bottom: 20px" v-show="total > 0" :total="total" :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <!-- 订单详情对话框 -->
    <el-dialog :title="title" :visible.sync="detailOpen" width="800px" append-to-body>
      <div v-if="currentOrder" class="order-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ currentOrder.orderId }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag :type="getStatusColor(currentOrder.status)">
              {{ getStatusText(currentOrder.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="用户名称">{{ currentOrder.user.name }}</el-descriptions-item>
          <el-descriptions-item label="手机号码">{{ currentOrder.user.phone }}</el-descriptions-item>
          <el-descriptions-item label="投递设备">{{ currentOrder.deviceName }}</el-descriptions-item>
          <el-descriptions-item label="设备位置">{{ currentOrder.deviceLocation }}</el-descriptions-item>
          <el-descriptions-item label="回收类型">
            <el-tag :type="getTypeColor(currentOrder.type)">
              {{ getTypeText(currentOrder.type) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="重量">{{ currentOrder.weight }}kg</el-descriptions-item>
          <el-descriptions-item label="积分">{{ currentOrder.points }}</el-descriptions-item>
          <el-descriptions-item label="投递时间">{{ currentOrder.createTime }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="currentOrder.images && currentOrder.images.length" class="order-images">
          <h4>投递图片</h4>
          <el-row :gutter="10">
            <el-col :span="6" v-for="(image, index) in currentOrder.images" :key="index">
              <el-image :src="image" :preview-src-list="currentOrder.images" :initial-index="index" fit="cover"
                class="order-image" />
            </el-col>
          </el-row>
        </div>

        <div v-if="currentOrder.remark" class="order-remark">
          <h4>备注信息</h4>
          <p>{{ currentOrder.remark }}</p>
        </div>
      </div>
    </el-dialog>

    <!-- 图片预览对话框 -->
    <el-dialog title="投递图片" :visible.sync="imageOpen" width="600px" append-to-body>
      <div class="image-preview">
        <el-row :gutter="10" v-if="previewImages.length">
          <el-col :span="8" v-for="(image, index) in previewImages" :key="index">
            <el-image :src="image" :preview-src-list="previewImages" :initial-index="index" fit="cover"
              style="width: 100%; height: 120px; border-radius: 4px;" />
          </el-col>
        </el-row>
      </div>
    </el-dialog>
  </div>
</template>

<script>
// import { listOrder, getOrder, approveOrder, rejectOrder } from '@/api/iot/order';
import { getList, getDevice, delDevice, addDevice, updateDevice } from '@/api/hws/order';

export default {
  name: 'Order',
  dicts: ['iot_order_status', 'iot_recycle_type'],
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 订单表格数据
      orderList: [],
      // 弹出层标题
      title: '',
      // 是否显示详情弹出层
      detailOpen: false,
      // 是否显示图片弹出层
      imageOpen: false,
      // 当前订单
      currentOrder: null,
      // 预览图片
      previewImages: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 20,
        orderId: null,
        userName: null,
        status: null,
        type: null,
        dateRange: null,
      },
    };
  },
  created() {
    this.getList();
  },
  methods: {

    // 状态颜色映射
    getStatusColor(status) {
      switch (status) {
        case 'pending': return 'warning'
        case 'completed': return 'success'
        case 'cancelled': return 'danger'
        default: return 'info'
      }
    },

    getStatusText(status) {
      switch (status) {
        case 'pending': return '待审核'
        case 'completed': return '已完成'
        case 'cancelled': return '已取消'
        default: return '未知'
      }
    },

    // 类型颜色映射
    getTypeColor(type) {
      switch (type) {
        case 1: return 'primary'
        case 2: return 'success'
        case 3: return 'warning'
        default: return 'info'
      }
    },

    getTypeText(type) {
      switch (type) {
        case 3: return '纺织物'
        case 1: return '纸类'
        case 2: return '饮料瓶'
        case 4: return '金属'
        case 5: return '塑料'
        default: return '未知'
      }
    },
    /** 查询订单列表 */
    getList(data = {}) {
      console.log('data', data)
      this.loading = true;
      getList({
        "nickName": "",
        "serialNumber": "",
        "type": '',
        "pageNum": data.page || 1,
        "pageSize": data.limit || 10
      }).then((res) => {
        console.log(res)
        // this.deviceList = res.rows;
        this.orderList = res.rows;
        this.total = res.total;
        this.loading = false;
        // this.deviceStatistic = response.data;
      });
      // 模拟数据
      // setTimeout(() => {
      //   this.orderList = [
      //     {
      //       orderId: 'R20241201001',
      //       user: {
      //         name: '张三',
      //         phone: '138****1234',
      //         avatar: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&fit=crop'
      //       },
      //       deviceName: 'RC001',
      //       deviceLocation: '北京市东城区天安门广场东侧',
      //       type: 'plastic',
      //       weight: 1.2,
      //       points: 12,
      //       status: 'completed',
      //       createTime: '2024-12-01 10:30:25',
      //       images: [
      //         'https://images.pexels.com/photos/3735218/pexels-photo-3735218.jpeg?auto=compress&cs=tinysrgb&w=300',
      //         'https://images.pexels.com/photos/2547565/pexels-photo-2547565.jpeg?auto=compress&cs=tinysrgb&w=300'
      //       ],
      //       remark: '塑料瓶回收，状态良好'
      //     },
      //     {
      //       orderId: 'R20241201002',
      //       user: {
      //         name: '李四',
      //         phone: '139****5678',
      //         avatar: 'https://images.pexels.com/photos/3785077/pexels-photo-3785077.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&fit=crop'
      //       },
      //       deviceName: 'RC002',
      //       deviceLocation: '北京市东城区王府井大街200号',
      //       type: 'paper',
      //       weight: 2.5,
      //       points: 25,
      //       status: 'pending',
      //       createTime: '2024-12-01 10:25:16',
      //       images: [
      //         'https://images.pexels.com/photos/3951628/pexels-photo-3951628.jpeg?auto=compress&cs=tinysrgb&w=300'
      //       ],
      //       remark: '废纸回收'
      //     },
      //     {
      //       orderId: 'R20241201003',
      //       user: {
      //         name: '王五',
      //         phone: '136****9012',
      //         avatar: 'https://images.pexels.com/photos/3201921/pexels-photo-3201921.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&fit=crop'
      //       },
      //       deviceName: 'RC001',
      //       deviceLocation: '北京市东城区天安门广场东侧',
      //       type: 'metal',
      //       weight: 0.8,
      //       points: 16,
      //       status: 'completed',
      //       createTime: '2024-12-01 10:20:08',
      //       images: [],
      //       remark: ''
      //     }
      //   ];
      //   this.total = this.orderList.length;
      //   this.loading = false;
      // }, 500);
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm('queryForm');
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map((item) => item.orderId);
      this.single = selection.length !== 1;
      this.multiple = !selection.length;
    },
    /** 查看按钮操作 */
    handleView(row) {
      this.currentOrder = row;
      this.detailOpen = true;
      this.title = '订单详情';
    },
    /** 查看图片 */
    viewImages(row) {
      this.previewImages = row.images;
      this.imageOpen = true;
    },
    /** 审核通过 */
    handleApprove(row) {
      const orderIds = row.orderId || this.ids;
      this.$modal
        .confirm('确定要审核通过订单编号为"' + orderIds + '"的数据项？')
        .then(function () {
          // return approveOrder(orderIds);
        })
        .then(() => {
          this.getList();
          this.$modal.msgSuccess('审核成功');
        })
        .catch(() => { });
    },
    /** 拒绝订单 */
    handleReject(row) {
      const orderIds = row.orderId || this.ids;
      this.$modal
        .confirm('确定要拒绝订单编号为"' + orderIds + '"的数据项？')
        .then(function () {
          // return rejectOrder(orderIds);
        })
        .then(() => {
          this.getList();
          this.$modal.msgSuccess('订单已拒绝');
        })
        .catch(() => { });
    },
    /** 批量审核 */
    handleBatchApprove() {
      if (this.ids.length === 0) {
        this.$modal.msgError('请选择要审核的订单');
        return;
      }
      this.$modal
        .confirm('确定要批量审核选中的订单吗？')
        .then(() => {
          this.$modal.msgSuccess('批量审核成功');
          this.getList();
        })
        .catch(() => { });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download(
        'iot/order/export',
        {
          ...this.queryParams,
        },
        `order_${new Date().getTime()}.xlsx`
      );
    },
  },
};
</script>

<style lang="scss" scoped>
.iot-orders {
  padding: 20px;
}

::v-deep .el-dialog__body {
  border-top: 1px solid #dcdfe6;
  box-sizing: border-box;
  padding: 20px;
}

.stat-card {
  text-align: center;
  border-radius: 8px;

  .stat-item {
    padding: 20px 10px;
  }

  .stat-value {
    font-size: 24px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 8px;
  }

  .stat-label {
    color: #909399;
    font-size: 14px;
  }
}

.user-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  .username {
    font-size: 14px;
  }
}

.text-gray {
  color: #c0c4cc;
  font-size: 12px;
}

.order-detail {
  padding: 20px 0;
}

.order-images {
  margin-top: 30px;

  h4 {
    margin-bottom: 16px;
    color: #303133;
  }

  .order-image {
    width: 100%;
    height: 120px;
    border-radius: 4px;
    margin-bottom: 10px;
  }
}

.order-remark {
  margin-top: 30px;

  h4 {
    margin-bottom: 16px;
    color: #303133;
  }

  p {
    color: #606266;
    line-height: 1.6;
    background: #f5f7fa;
    padding: 16px;
    border-radius: 4px;
    margin: 0;
  }
}

.image-preview {
  padding: 10px 0;
}
</style>
