<template>
  <div class="users">
    <!-- 搜索和操作栏 -->
    <el-card class="search-card">
      <el-row :gutter="20">
        <el-col :span="16">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-input prefix-icon="el-icon-search" v-model="searchForm.keyword" placeholder="搜索用户名/手机号" clearable>
              </el-input>
            </el-col>
            <el-col :span="6">
              <el-select v-model="searchForm.status" placeholder="用户状态" clearable>
                <el-option label="全部" value=""></el-option>
                <el-option label="正常" value="active"></el-option>
                <el-option label="禁用" value="disabled"></el-option>
              </el-select>
            </el-col>
            <el-col :span="6">
              <el-date-picker v-model="searchForm.dateRange" type="daterange" range-separator="至"
                start-placeholder="开始日期" end-placeholder="结束日期" format="yyyy-MM-dd"
                value-format="yyyy-MM-dd"></el-date-picker>
            </el-col>
            <el-col :span="4">
              <el-button type="primary" @click="handleSearch">
                <i class="el-icon-search"></i>
                搜索
              </el-button>
            </el-col>
          </el-row>
        </el-col>
        <el-col :span="8" class="text-right">
          <el-button type="primary" plain @click="exportData">
            <i class="el-icon-download"></i>
            导出数据
          </el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 用户列表 -->
    <el-card>
      <el-table :data="userList" style="width: 100%" v-loading="loading">
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="id" label="用户ID" width="80"></el-table-column>
        <el-table-column label="头像" width="80">
          <template slot-scope="scope">
            <el-avatar :src="scope.row.avatar" size="small"></el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="用户名" min-width="120"></el-table-column>
        <el-table-column prop="phone" label="手机号" min-width="120"></el-table-column>
        <el-table-column prop="totalPoints" label="总积分" min-width="100"></el-table-column>
        <el-table-column prop="currentPoints" label="当前积分" min-width="100"></el-table-column>
        <el-table-column prop="totalOrders" label="投递次数" min-width="100"></el-table-column>
        <el-table-column prop="totalWeight" label="累计重量(kg)" min-width="120"></el-table-column>
        <el-table-column label="状态" min-width="80">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
              {{ scope.row.status === 'active' ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="registerTime" label="注册时间" min-width="180"></el-table-column>
        <el-table-column prop="lastLogin" label="最后登录" min-width="180"></el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="viewUser(scope.row)">
              详情
            </el-button>
            <el-button type="text" size="small" @click="editUser(scope.row)">
              编辑
            </el-button>
            <el-button :type="scope.row.status === 'active' ? 'text' : 'text'" size="small"
              @click="toggleUserStatus(scope.row)">
              {{ scope.row.status === 'active' ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination :current-page="pagination.page" :page-size="pagination.size" :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; text-align: right;" @size-change="handleSizeChange"
        @current-change="handleCurrentChange"></el-pagination>
    </el-card>

    <!-- 用户详情弹窗 -->
    <el-dialog :visible.sync="dialogVisible" title="用户详情" width="800px">
      <div v-if="currentUser" class="user-detail">
        <el-row :gutter="20">
          <el-col :span="8">
            <div class="user-avatar">
              <el-avatar :src="currentUser.avatar" :size="100"></el-avatar>
              <h3>{{ currentUser.username }}</h3>
              <p>{{ currentUser.phone }}</p>
            </div>
          </el-col>
          <el-col :span="16">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="用户ID">{{ currentUser.id }}</el-descriptions-item>
              <el-descriptions-item label="状态">
                <el-tag :type="currentUser.status === 'active' ? 'success' : 'danger'">
                  {{ currentUser.status === 'active' ? '正常' : '禁用' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="总积分">{{ currentUser.totalPoints }}</el-descriptions-item>
              <el-descriptions-item label="当前积分">{{ currentUser.currentPoints }}</el-descriptions-item>
              <el-descriptions-item label="投递次数">{{ currentUser.totalOrders }}</el-descriptions-item>
              <el-descriptions-item label="累计重量">{{ currentUser.totalWeight }}kg</el-descriptions-item>
              <el-descriptions-item label="注册时间">{{ currentUser.registerTime }}</el-descriptions-item>
              <el-descriptions-item label="最后登录">{{ currentUser.lastLogin }}</el-descriptions-item>
            </el-descriptions>
          </el-col>
        </el-row>

        <!-- 最近投递记录 -->
        <div class="recent-orders">
          <h4>最近投递记录</h4>
          <el-table :data="currentUser.recentOrders" size="small">
            <el-table-column prop="id" label="订单号" width="120"></el-table-column>
            <el-table-column prop="type" label="类型" width="80"></el-table-column>
            <el-table-column prop="weight" label="重量(kg)" width="100"></el-table-column>
            <el-table-column prop="points" label="积分" width="80"></el-table-column>
            <el-table-column prop="time" label="时间"></el-table-column>
          </el-table>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'Users',
  data() {
    return {
      loading: false,
      dialogVisible: false,
      currentUser: null,
      searchForm: {
        keyword: '',
        status: '',
        dateRange: null
      },
      pagination: {
        page: 1,
        size: 20,
        total: 200
      },
      // 用户列表数据
      userList: [
        {
          id: '10001',
          username: '张三',
          phone: '138****1234',
          avatar: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&fit=crop',
          totalPoints: 2560,
          currentPoints: 856,
          totalOrders: 128,
          totalWeight: 45.6,
          status: 'active',
          registerTime: '2024-01-15 10:30:00',
          lastLogin: '2024-12-01 09:45:00',
          recentOrders: [
            { id: 'R20241201001', type: '塑料', weight: 1.2, points: 12, time: '2024-12-01 10:30' },
            { id: 'R20241130002', type: '纸类', weight: 2.5, points: 25, time: '2024-11-30 15:20' }
          ]
        },
        {
          id: '10002',
          username: '李四',
          phone: '139****5678',
          avatar: 'https://images.pexels.com/photos/3785077/pexels-photo-3785077.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&fit=crop',
          totalPoints: 1890,
          currentPoints: 456,
          totalOrders: 95,
          totalWeight: 32.1,
          status: 'active',
          registerTime: '2024-02-20 14:15:00',
          lastLogin: '2024-11-30 18:20:00',
          recentOrders: [
            { id: 'R20241130003', type: '金属', weight: 0.8, points: 16, time: '2024-11-30 16:45' }
          ]
        },
        {
          id: '10003',
          username: '王五',
          phone: '136****9012',
          avatar: 'https://images.pexels.com/photos/3201921/pexels-photo-3201921.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&fit=crop',
          totalPoints: 3240,
          currentPoints: 1024,
          totalOrders: 162,
          totalWeight: 58.9,
          status: 'disabled',
          registerTime: '2024-01-08 09:20:00',
          lastLogin: '2024-11-25 12:10:00',
          recentOrders: []
        }
      ]
    }
  },
  methods: {
    // 搜索
    handleSearch() {
      console.log('搜索条件:', this.searchForm)
      // 这里实现搜索逻辑
    },

    // 查看用户详情
    viewUser(user) {
      this.currentUser = user
      this.dialogVisible = true
    },

    // 编辑用户
    editUser(user) {
      this.$message.info('编辑用户功能开发中...')
    },

    // 切换用户状态
    toggleUserStatus(user) {
      const action = user.status === 'active' ? '禁用' : '启用'
      this.$confirm(`确定要${action}用户"${user.username}"吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        user.status = user.status === 'active' ? 'disabled' : 'active'
        this.$message.success(`${action}成功`)
      }).catch(() => {
        // 用户取消
      })
    },

    // 导出数据
    exportData() {
      this.$message.success('导出功能开发中...')
    },

    // 分页事件
    handleSizeChange(val) {
      this.pagination.size = val
      this.handleSearch()
    },

    handleCurrentChange(val) {
      this.pagination.page = val
      this.handleSearch()
    }
  },
  mounted() {
    // 初始化数据
  }
}
</script>

<style scoped>
.users {
  padding: 0;
}

.search-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.text-right {
  text-align: right;
}

.user-detail {
  padding: 20px 0;
}

.user-avatar {
  text-align: center;
}

.user-avatar h3 {
  margin: 16px 0 8px;
  color: #303133;
}

.user-avatar p {
  margin: 0;
  color: #909399;
}

.recent-orders {
  margin-top: 30px;
}

.recent-orders h4 {
  margin-bottom: 16px;
  color: #303133;
}
</style>
