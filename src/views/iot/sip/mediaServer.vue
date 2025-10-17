<template>
    <div id="mediaServer" class="iot-media-server">
        <el-card v-show="showSearch" style="margin-bottom: 10px">
            <el-form @submit.native.prevent :model="queryParams" ref="queryForm" :inline="true" size="mini" label-width="68px" style="margin-bottom: -18px">
                <el-form-item :label="$t('sip.mediaServer.998535-1')" prop="serverId">
                    <el-input v-model="queryParams.serverId" :placeholder="$t('sip.mediaServer.998535-8')" clearable @keyup.enter.native="handleQuery" />
                </el-form-item>

                <el-form-item style="float: right">
                    <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">{{ $t('search') }}</el-button>
                    <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">{{ $t('reset') }}</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card>
            <el-row :gutter="10" style="margin-bottom: 15px">
                <el-col :span="1.5">
                    <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="add" v-hasPermi="['iot:video:add']">{{ $t('sip.mediaServer.998535-0') }}</el-button>
                </el-col>
                <right-toolbar :showSearch.sync="showSearch" @queryTable="getServerList"></right-toolbar>
            </el-row>

            <el-row :gutter="20" v-loading="loading">
                <el-col :xs="24" :sm="12" :md="12" :lg="8" :xl="6" v-for="(item, index) in mediaServerList" :key="index" style="margin-bottom: 20px; text-align: center">
                    <el-card :body-style="{ padding: '20px' }" shadow="always">
                        <el-row :gutter="10">
                            <el-col :span="15">
                                <el-descriptions :column="1" size="mini" style="white-space: nowrap">
                                    <el-descriptions-item :label="$t('sip.mediaServer.998535-1')">
                                        {{ item.serverId }}
                                    </el-descriptions-item>
                                    <el-descriptions-item :label="$t('sip.mediaServer.998535-2')">
                                        {{ item.ip }}
                                    </el-descriptions-item>
                                    <el-descriptions-item :label="$t('sip.mediaServer.998535-3')">
                                        {{ item.protocol }}
                                    </el-descriptions-item>
                                    <el-descriptions-item :label="$t('sip.mediaServer.998535-4')">
                                        {{ parseTime(item.createTime, '{y}-{m}-{d}') }}
                                    </el-descriptions-item>
                                </el-descriptions>
                            </el-col>
                            <el-col :span="8">
                                <div style="margin-top: 10px">
                                    <el-image :src="require('@/assets/images/zlm-logo.png')" fit="fit"></el-image>
                                </div>
                            </el-col>
                        </el-row>
                        <el-button-group style="margin-top: 10px">
                            <el-button type="primary" size="mini" style="padding: 5px 15px" icon="el-icon-view" @click="view(item)" v-hasPermi="['iot:video:query']">{{ $t('look') }}</el-button>
                            <el-button v-if="!istrue" type="success" size="mini" style="padding: 5px 15px" icon="el-icon-edit" @click.native.prevent="edit(item)" v-hasPermi="['iot:video:edit']">
                                {{ $t('edit') }}
                            </el-button>
                            <el-button v-else type="success" size="mini" style="padding: 5px 15px" icon="el-icon-edit" :loading="true" disabled>{{ $t('sip.mediaServer.998535-5') }}</el-button>
                            <el-button type="danger" size="mini" style="padding: 5px 10px" icon="el-icon-delete" v-hasPermi="['iot:video:remove']" @click="del(item)">{{ $t('del') }}</el-button>
                            <el-button type="warning" size="mini" style="padding: 5px 15px" icon="el-icon-setting" @click="configManage(item)" v-hasPermi="['iot:video:edit']">管理</el-button>
                        </el-button-group>
                    </el-card>
                </el-col>
            </el-row>
            <el-empty :description="$t('sip.mediaServer.998535-6')" v-if="total == 0"></el-empty>
            <pagination style="margin: 0 0 20px 0" v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize" :pageSizes="[12, 24, 36, 60]" @pagination="getServerList" />
        </el-card>

        <mediaServerEdit ref="mediaServerEdit" :edit-flag="editFlag"></mediaServerEdit>
    </div>
</template>

<script>
import mediaServerEdit from '@/views/iot/sip/mediaServer-edit.vue';
import { delmediaServer, listmediaServer } from '@/api/iot/mediaServer';

export default {
    name: 'MediaServer',
    components: {
        mediaServerEdit,
    },
    data() {
        return {
            // 遮罩层
            showSearch: true, // 显示搜索条件
            loading: true,
            editFlag: false,
            istrue: false,
            mediaServerList: [], //设备列表
            winHeight: window.innerHeight - 200,
            updateLooper: false,
            currentPage: 1,
            count: 15,
            num: this.getNumberByWidth(),
            total: 0,
            queryParams: {
                serverId: '',
                pageNum: 1,
                pageSize: 10,
            },
        };
    },
    computed: {},
    mounted() {
        this.initData();
        //this.updateLooper = setInterval(this.initData, 2000);
    },
    destroyed() {
        clearTimeout(this.updateLooper);
    },
    methods: {
        initData: function () {
            this.getServerList();
        },
        pageNumChange: function (val) {
            this.queryParams.pageNum = val;
            this.getServerList();
        },
        pageSizeChange: function (val) {
            this.queryParams.pageSize = val;
            this.getServerList();
        },
        getServerList: function () {
            this.loading = true;
            listmediaServer(this.queryParams).then((response) => {
                this.mediaServerList = response.rows;
                this.total = response.total;
                this.loading = false;
            });
        },
        add: function () {
            this.$refs.mediaServerEdit.openDialog(null, this.initData, this.editFlag);
            this.editFlag = true;
        },
        view: function (row) {
            this.$refs.mediaServerEdit.openDialog(row, this.initData, this.editFlag);
            this.editFlag = false;
        },
        edit: function (row) {
            this.$refs.mediaServerEdit.openDialog(row, this.initData, this.editFlag);
            this.editFlag = true;
        },
        delay: function () {
            let n = 5;
            // 定义定时器time
            const time = setInterval(() => {
                this.istrue = true;
                n--;
                // 如果n<0，清除定时器，禁用状态取消，文字提示为空（不显示）
                if (n < 0) {
                    this.istrue = false;
                    clearInterval(time);
                }
            }, 1000);
        },
        del: function (row) {
            const ids = row.id || this.ids;
            this.$modal
                .confirm(this.$t('sip.mediaServer.998535-7', [ids]))
                .then(function () {
                    delmediaServer(ids);
                })
                .then(() => {
                    this.getServerList();
                    this.$modal.msgSuccess(this.$t('delSuccess'));
                })
                .catch(() => {});
        },
        getNumberByWidth() {
            let candidateNums = [1, 2, 3, 4, 6, 8, 12, 24];
            let clientWidth = window.innerWidth - 30;
            let interval = 20;
            let itemWidth = 360;
            let num = (clientWidth + interval) / (itemWidth + interval);
            let result = Math.ceil(24 / num);
            let resultVal = 24;
            for (let i = 0; i < candidateNums.length; i++) {
                let value = candidateNums[i];
                if (i + 1 >= candidateNums.length) {
                    return 24;
                }
                if (value <= result && candidateNums[i + 1] > result) {
                    return value;
                }
            }
            return resultVal;
        },
        // 搜索按钮操作
        handleQuery() {
            this.queryParams.pageNum = 1;
            this.getServerList();
        },
        // 重置按钮操作
        resetQuery() {
            this.resetForm('queryForm');
            this.handleQuery();
        },

        //配置管理按钮
        configManage(row) {
            if (row.protocol === 'https') {
                const url = 'https://' + row.domain + ':' + row.portHttps + '/webassist/?secret=' + row.secret;
                window.open(url, '_blank');
            } else if (row.protocol === 'http') {
                const url = 'http://' + row.ip + ':' + row.portHttp + '/webassist/?secret=' + row.secret;
                window.open(url, '_blank');
            } else {
                this.$message.error('暂无该播放协议管理功能');
            }
        },
    },
};
</script>

<style lang="scss" scoped>
.iot-media-server {
    padding: 20px;
}
</style>
