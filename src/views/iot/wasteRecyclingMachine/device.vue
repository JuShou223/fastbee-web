<template>
  <div class="iot-devices">
    <el-card v-show="showSearch" style="margin-bottom: 10px">
      <el-form :model="queryParams" ref="queryForm" :inline="true" size="mini" label-width="76px"
        style="margin-bottom: -18px">
        <el-form-item label="设备编号" prop="deviceId">
          <el-input v-model="queryParams.deviceId" placeholder="请输入设备编号" clearable @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item label="设备名称" prop="deviceName">
          <el-input v-model="queryParams.deviceName" placeholder="请输入设备名称" clearable
            @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item label="设备状态" prop="status">
          <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
            <el-option label="正常" value="normal"></el-option>
            <el-option label="维护" value="maintenance"></el-option>
            <el-option label="故障" value="error"></el-option>
            <el-option label="离线" value="offline"></el-option>
          </el-select>
        </el-form-item>
        <!-- <el-form-item label="所属区域" prop="region">
          <el-select v-model="queryParams.region" placeholder="请选择区域" clearable>
            <el-option label="朝阳区" value="chaoyang"></el-option>
            <el-option label="海淀区" value="haidian"></el-option>
            <el-option label="西城区" value="xicheng"></el-option>
            <el-option label="东城区" value="dongcheng"></el-option>
          </el-select>
        </el-form-item> -->
        <el-form-item style="float: right">
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">{{ $t('search')
            }}</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">{{ $t('reset') }}</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card>
      <el-row :gutter="10" style="margin-bottom: 15px">
        <el-col :span="1.5">
          <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
            v-hasPermi="['iot:device:add']">{{ $t('add') }}</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button type="success" plain icon="el-icon-edit" size="mini" :disabled="single" @click="handleUpdate"
            v-hasPermi="['iot:device:edit']">{{ $t('update') }}</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button type="danger" plain icon="el-icon-delete" size="mini" :disabled="multiple" @click="handleDelete"
            v-hasPermi="['iot:device:remove']">{{ $t('del') }}</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button type="warning" plain icon="el-icon-tools" size="mini" :disabled="multiple"
            @click="handleMaintenance">批量维护</el-button>
        </el-col>
        <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
      </el-row>

      <el-table v-loading="loading" :data="deviceList" @selection-change="handleSelectionChange" :border="false">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="设备编号" align="center" prop="serialNumber" width="200" />
        <el-table-column label="设备名称" align="center" prop="name" width="120" />
        <el-table-column label="安装位置" align="center" prop="position" min-width="200" />
        <el-table-column label="设备状态" align="center" prop="status" width="80">
          <template slot-scope="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="容量状态" align="center" width="200">
          <template slot-scope="scope">
            <div class="capacity-info">
              <div class="capacity-item" v-for="(item) in scope.row.recycleList" :key="item.value">
                <span class="capacity-label">{{ item.label }}:</span>
                <el-progress :percentage="item.percentage" :color="getCapacityColor(item.percentage)" :show-text="false"
                  style="width: 60px;"></el-progress>
                <span class="capacity-text">{{ item.percentage }}%</span>
              </div>
              <!-- <div class="capacity-item">
                <span class="capacity-label">纸类:</span>
                <el-progress :percentage="scope.row.capacity.paper" :color="getCapacityColor(scope.row.capacity.paper)"
                  :show-text="false" style="width: 60px;"></el-progress>
                <span class="capacity-text">{{ scope.row.capacity.paper }}%</span>
              </div>
              <div class="capacity-item">
                <span class="capacity-label">金属:</span>
                <el-progress :percentage="scope.row.capacity.metal" :color="getCapacityColor(scope.row.capacity.metal)"
                  :show-text="false" style="width: 60px;"></el-progress>
                <span class="capacity-text">{{ scope.row.capacity.metal }}%</span>
              </div> -->
            </div>
          </template>
        </el-table-column>
        <el-table-column label="今日投递" align="center" prop="daynum" width="100" />
        <el-table-column label="总投递" align="center" prop="totalnum" width="100" />
        <el-table-column label="创建时间" align="center" prop="createtime" width="160">
          <!-- <template slot-scope="scope">
            <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
          </template> -->
        </el-table-column>
        <!-- <el-table-column label="在线时长" align="center" prop="onlineTime" width="100" /> -->
        <el-table-column fixed="right" label="操作" align="center" class-name="small-padding fixed-width" width="180">
          <template slot-scope="scope">
            <el-button size="small" type="text" @click="handleView(scope.row)" v-hasPermi="['iot:device:query']">
              {{ $t('look') }}
            </el-button>
            <!-- <el-button size="small" type="text" icon="el-icon-edit" @click="handleUpdate(scope.row)"
              v-hasPermi="['iot:device:edit']">
              {{ $t('update') }}
            </el-button> -->
            <el-button size="small" type="text" @click="handleUpdate(scope.row)" v-hasPermi="['iot:device:config']">
              配置
            </el-button>
            <el-button size="small" type="text" @click="handleMaintenance(scope.row)"
              v-hasPermi="['iot:device:maintenance']">
              维护
            </el-button>
            <el-button size="small" type="text" @click="handleDelete(scope.row)" v-hasPermi="['iot:device:remove']">
              {{ $t('del') }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination style="margin-bottom: 20px" v-show="total > 0" :total="total" :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <!-- 添加或修改设备对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="600px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="设备编号" prop="deviceId">
          <el-input v-model="form.deviceId" placeholder="请输入设备编号" />
        </el-form-item>
        <el-form-item label="设备名称" prop="deviceName">
          <el-input v-model="form.deviceName" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="安装位置" prop="location">
          <el-input v-model="form.location" placeholder="请输入安装位置" />
        </el-form-item>
        <el-form-item label="所属区域" prop="region">
          <el-select v-model="form.region" placeholder="请选择区域">
            <el-option label="朝阳区" value="chaoyang"></el-option>
            <el-option label="海淀区" value="haidian"></el-option>
            <el-option label="西城区" value="xicheng"></el-option>
            <el-option label="东城区" value="dongcheng"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="设备状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态">
            <el-option label="正常" value="normal"></el-option>
            <el-option label="维护" value="maintenance"></el-option>
            <el-option label="故障" value="error"></el-option>
            <el-option label="离线" value="offline"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm" v-hasPermi="['iot:device:edit']" v-show="form.deviceId">{{
          $t('update') }}</el-button>
        <el-button type="primary" @click="submitForm" v-hasPermi="['iot:device:add']" v-show="!form.deviceId">{{
          $t('add')
          }}</el-button>
        <el-button @click="cancel">{{ $t('cancel') }}</el-button>
      </div>
    </el-dialog>

    <!-- 设备详情对话框 -->
    <el-dialog title="设备详情" :visible.sync="detailOpen" width="1000px" append-to-body>
      <div v-if="currentDevice" class="device-detail">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本信息" name="info">
            <el-descriptions :column="3" border>
              <el-descriptions-item label="设备编号">{{ currentDevice.deviceId }}</el-descriptions-item>
              <el-descriptions-item label="设备名称">{{ currentDevice.deviceName }}</el-descriptions-item>
              <el-descriptions-item label="设备状态">
                <el-tag :type="getStatusType(currentDevice.status)">
                  {{ getStatusText(currentDevice.status) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="安装位置" :span="2">{{ currentDevice.location }}</el-descriptions-item>
              <el-descriptions-item label="安装时间">{{ currentDevice.installTime }}</el-descriptions-item>
              <el-descriptions-item label="今日投递">{{ currentDevice.dailyCount }}</el-descriptions-item>
              <el-descriptions-item label="总投递次数">{{ currentDevice.totalCount }}</el-descriptions-item>
              <el-descriptions-item label="在线时长">{{ currentDevice.onlineTime }}</el-descriptions-item>
            </el-descriptions>
          </el-tab-pane>

          <el-tab-pane label="实时状态" name="status">
            <el-row :gutter="20">
              <el-col :span="12">
                <div class="status-card">
                  <h4>容量状态</h4>
                  <div class="capacity-detail">
                    <div class="capacity-item">
                      <span>塑料仓:</span>
                      <el-progress :percentage="currentDevice.capacity.plastic"></el-progress>
                    </div>
                    <div class="capacity-item">
                      <span>纸类仓:</span>
                      <el-progress :percentage="currentDevice.capacity.paper"></el-progress>
                    </div>
                    <div class="capacity-item">
                      <span>金属仓:</span>
                      <el-progress :percentage="currentDevice.capacity.metal"></el-progress>
                    </div>
                  </div>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="status-card">
                  <h4>设备参数</h4>
                  <el-descriptions :column="1" border size="small">
                    <el-descriptions-item label="温度">25°C</el-descriptions-item>
                    <el-descriptions-item label="湿度">45%</el-descriptions-item>
                    <el-descriptions-item label="电压">220V</el-descriptions-item>
                    <el-descriptions-item label="网络">正常</el-descriptions-item>
                  </el-descriptions>
                </div>
              </el-col>
            </el-row>
          </el-tab-pane>

          <el-tab-pane label="维护记录" name="maintenance">
            <el-table :data="currentDevice.maintenanceRecords" size="small">
              <el-table-column prop="date" label="日期" width="120"></el-table-column>
              <el-table-column prop="type" label="维护类型" width="100"></el-table-column>
              <el-table-column prop="description" label="描述"></el-table-column>
              <el-table-column prop="technician" label="技术员" width="100"></el-table-column>
              <el-table-column prop="duration" label="耗时" width="80"></el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getList, getDevice, delDevice, addDevice, updateDevice } from '@/api/hws/device';
import { recycleTypesArr, recycleTypes } from '@/utils/hwsconstant';
export default {
  name: 'Device',
  dicts: ['iot_device_status'],
  data() {
    return {
      recycleTypesArr,
      recycleTypes,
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
      // 设备表格数据
      deviceList: [],
      // 弹出层标题
      title: '',
      // 是否显示弹出层
      open: false,
      // 详情弹出层
      detailOpen: false,
      // 当前设备
      currentDevice: null,
      // 活跃标签
      activeTab: 'info',
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 20,
        deviceId: null,
        deviceName: null,
        status: null,
        region: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        deviceId: [
          {
            required: true,
            message: '设备编号不能为空',
            trigger: 'blur',
          },
        ],
        deviceName: [
          {
            required: true,
            message: '设备名称不能为空',
            trigger: 'blur',
          },
        ],
        location: [
          {
            required: true,
            message: '安装位置不能为空',
            trigger: 'blur',
          },
        ],
        status: [
          {
            required: true,
            message: '设备状态不能为空',
            trigger: 'change',
          },
        ],
      },
    };
  },
  created() {
    this.getList();
  },
  methods: {
    // 状态类型映射
    getStatusType(status) {
      switch (status) {
        case 3: return 'success'
        case 1: return 'warning'
        case 2: return 'danger'
        case 4: return 'info'
        default: return 'info'
      }
    },

    getStatusText(status) {
      switch (status) {
        case 3: return '在线'
        case 4: return '离线'
        case 2: return '禁用'
        case 1: return '未激活'
        default: return '未知'
      }
    },
    /** 查询设备列表 */
    getList() {
      this.loading = true;
      getList({
        "name": "",
        "serialNumber": "",
        "status": 0,
        "pageNum": 1,
        "pageSize": 10
      }).then((res) => {
        // console.log(res)
        this.deviceList = res.rows.map(item => {
          const recycleList = recycleTypesArr.map(({ label, value }) => {
            const obj = item.rubbishCapacities.find(item2 => item2.type === value)
            return {
              label,
              value,
              percentage: obj ? ((2000 - Number(obj.overflow)) / 2000) * 100 : 0
            }
          })
          item.recycleList = recycleList
          // item.rubbishCapacities = item.rubbishCapacities ? item.rubbishCapacities.split(',') : [0, 0, 0];
          return item;
        });
        this.total = res.total;
        this.loading = false;
        // this.deviceStatistic = response.data;
      });
    },
    // 容量颜色
    getCapacityColor(percentage) {
      if (percentage >= 90) return '#F56C6C'
      if (percentage >= 70) return '#E6A23C'
      return '#67C23A'
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        deviceId: null,
        deviceName: null,
        location: null,
        region: null,
        status: null,
        remark: null,
      };
      this.resetForm('form');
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
      this.ids = selection.map((item) => item.deviceId);
      this.single = selection.length !== 1;
      this.multiple = !selection.length;
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = '添加设备';
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const deviceId = row.deviceId || this.ids;
      // 模拟获取设备信息
      this.form = { ...row };
      this.open = true;
      this.title = '修改设备';
    },
    /** 查看按钮操作 */
    handleView(row) {
      this.currentDevice = row;
      this.detailOpen = true;
      this.activeTab = 'info';
    },
    /** 配置按钮操作 */
    handleConfig(row) {
      this.$modal.msgInfo('设备配置功能开发中...');
    },
    /** 维护按钮操作 */
    handleMaintenance(row) {
      this.$modal.msgInfo('设备维护功能开发中...');
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs['form'].validate((valid) => {
        if (valid) {
          if (this.form.deviceId != null) {
            this.$modal.msgSuccess('修改成功');
            this.open = false;
            this.getList();
          } else {
            this.$modal.msgSuccess('新增成功');
            this.open = false;
            this.getList();
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const deviceIds = row.deviceId || this.ids;
      this.$modal
        .confirm('是否确认删除设备编号为"' + deviceIds + '"的数据项？')
        .then(function () {
          return delDevice(deviceIds);
        })
        .then(() => {
          this.getList();
          this.$modal.msgSuccess('删除成功');
        })
        .catch(() => { });
    },
  },
};
</script>

<style lang="scss" scoped>
.iot-devices {
  padding: 20px;
}

::v-deep .el-dialog__body {
  border-top: 1px solid #dcdfe6;
  box-sizing: border-box;
  padding: 20px;
}

.capacity-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.capacity-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.capacity-label {
  width: 40px;
  color: #606266;
}

.capacity-text {
  width: 40px;
  color: #909399;
}

.device-detail {
  padding: 20px 0;
}

.status-card {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 20px;
  background: #fafafa;
}

.status-card h4 {
  margin: 0 0 16px;
  color: #303133;
}

.capacity-detail .capacity-item {
  margin-bottom: 16px;
}

.capacity-detail .capacity-item span {
  display: inline-block;
  width: 60px;
  color: #606266;
  margin-bottom: 8px;
}
</style>
