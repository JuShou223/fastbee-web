<template>
    <div class="iot-protocol">
        <el-card v-show="showSearch" style="margin-bottom: 10px">
            <el-form :model="queryParams" ref="queryForm" :inline="true" size="mini" label-width="68px" style="margin-bottom: -18px">
                <el-form-item :label="$t('protocol.index.111542-0')" prop="protocolName">
                    <el-input v-model="queryParams.protocolName" :placeholder="$t('protocol.index.111542-1')" clearable @keyup.enter.native="handleQuery" />
                </el-form-item>
                <el-form-item :label="$t('protocol.index.111542-2')" prop="protocolCode">
                    <el-input v-model="queryParams.protocolCode" :placeholder="$t('protocol.index.111542-3')" clearable @keyup.enter.native="handleQuery" />
                </el-form-item>
                <el-form-item style="float: right">
                    <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">{{ $t('search') }}</el-button>
                    <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">{{ $t('reset') }}</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card>
            <el-row :gutter="10" style="margin-bottom: 15px">
                <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
            </el-row>

            <el-table v-loading="loading" :data="protocolList" @selection-change="handleSelectionChange" :border="false">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column :label="$t('protocol.index.111542-0')" align="left" prop="protocolName" min-width="150" />
                <el-table-column :label="$t('protocol.index.111542-2')" align="left" prop="protocolCode" min-width="120" />
                <el-table-column :label="$t('protocol.index.111542-4')" align="left" prop="jarSign" min-width="180" />
                <el-table-column :label="$t('protocol.index.111542-5')" align="left" prop="protocolFileUrl" min-width="200" />
                <el-table-column :label="$t('protocol.index.111542-6')" align="center" prop="protocolType" min-width="80" />
                <el-table-column :label="$t('protocol.index.111542-7')" align="center" prop="display" min-width="80">
                    <template slot-scope="scope">
                        <el-switch v-model="scope.row.display" :active-value="1" :inactive-value="0" @change="handleStatusChange(scope.row)" :disabled="!isEnableSwitch"></el-switch>
                    </template>
                </el-table-column>
                <el-table-column :label="$t('opation')" align="center" class-name="small-padding fixed-width" width="80">
                    <template slot-scope="scope">
                        <el-button size="mini" type="text" icon="el-icon-view" @click="handleDetails(scope.row)" v-hasPermi="['iot:protocol:query']">{{ $t('protocol.index.111542-8') }}</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <pagination style="margin-bottom: 20px" v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize" @pagination="getList" />
        </el-card>
        <!-- 添加或修改协议对话框 -->
        <el-dialog :title="title" :visible.sync="open" width="600px" append-to-body>
            <div style="margin-top: -55px">
                <el-divider style="margin-top: -30px"></el-divider>
                <el-form ref="form" :model="form" :rules="rules" label-width="100px">
                    <div style="padding: 0px 10px">
                        <AceEditor ref="codeEditor" :content.sync="form.dataFormat" lang="groovy" codeStyle="chrome" :read-only="false" width="100%" height="450px"></AceEditor>
                    </div>
                    <!-- <el-form-item label="协议名称" prop="protocolName">
                        <el-input v-model="form.protocolName" placeholder="请输入协议名称" />
                    </el-form-item>
                    <el-form-item label="协议编码" prop="protocolCode">
                        <el-input v-model="form.protocolCode" placeholder="请输入协议编码" />
                    </el-form-item>
                    <el-form-item label="上传地址" prop="protocolFileUrl">
                        <el-input v-model="form.protocolFileUrl" type="textarea" placeholder="请输入内容" />
                    </el-form-item>
                    <el-form-item label="协议摘要" prop="jarSign">
                        <el-input v-model="form.jarSign" placeholder="请输入协议文件摘要(文件的md5)" />
                    </el-form-item> -->
                </el-form>
            </div>
            <div slot="footer" class="dialog-footer">
                <el-button type="primary" @click="handleChange" v-hasPermi="['iot:protocol:edit']">{{ $t('protocol.index.111542-9') }}</el-button>
                <el-button @click="cancel">{{ $t('protocol.index.111542-10') }}</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import { listProtocol, getProtocol, delProtocol, addProtocol, updateProtocol } from '@/api/iot/protocol';
import AceEditor from '@/views/components/editor/editor.vue';

import { checkPermi } from '@/utils/permission';

export default {
    name: 'Protocol',
    components: {
        AceEditor,
    },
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
            // 协议表格数据
            protocolList: [],
            // 弹出层标题
            title: '',
            // 是否显示弹出层
            open: false,
            // 查询参数
            queryParams: {
                pageNum: 1,
                pageSize: 10,
                protocolCode: null,
                protocolName: null,
                protocolFileUrl: null,
                protocolType: null,
                jarSign: null,
                protocolStatus: null,
            },
            isEnableSwitch: false,
            // 表单参数
            form: {},
            // 表单校验
            rules: {
                protocolCode: [
                    {
                        required: true,
                        message: '协议编码不能为空',
                        trigger: 'blur',
                    },
                ],
                protocolName: [
                    {
                        required: true,
                        message: '协议名称不能为空',
                        trigger: 'blur',
                    },
                ],
                protocolFileUrl: [
                    {
                        required: true,
                        message: '协议上传地址不能为空',
                        trigger: 'blur',
                    },
                ],
                protocolType: [
                    {
                        required: true,
                        message: '协议类型不能为空',
                        trigger: 'change',
                    },
                ],
                jarSign: [
                    {
                        required: true,
                        message: '协议摘要不能为空',
                        trigger: 'blur',
                    },
                ],
            },
        };
    },
    created() {
        this.getList();
        // 判断是否有启用权限
        let hasPermission = checkPermi(['iot:protocol:edit']);
        if (hasPermission) {
            this.isEnableSwitch = true;
        }
    },
    methods: {
        /** 查询协议列表 */
        getList() {
            this.loading = true;
            listProtocol(this.queryParams).then((response) => {
                this.protocolList = response.rows;
                this.total = response.total;
                this.loading = false;
            });
        },
        // 取消按钮
        cancel() {
            this.open = false;
            this.reset();
        },
        // 表单重置
        reset() {
            this.form = {
                id: null,
                protocolCode: null,
                protocolName: null,
                protocolFileUrl: null,
                protocolType: null,
                jarSign: null,
                createTime: null,
                updateTime: null,
                protocolStatus: 0,
                delFlag: null,
                dataFormat: '',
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
            this.ids = selection.map((item) => item.id);
            this.single = selection.length !== 1;
            this.multiple = !selection.length;
        },
        /** 新增按钮操作 */
        // handleAdd() {
        //     this.reset();
        //     this.open = true;
        //     this.title = "添加协议";
        // },
        /** 详情按钮操作 */
        handleDetails(row) {
            this.reset();
            const id = row.id || this.ids;
            getProtocol(id).then((response) => {
                this.form = response.data;
                this.open = true;
                this.title = this.$t('protocol.index.111542-11');
            });
        },
        //修改是否显示协议
        handleStatusChange(row) {
            const params = {
                id: row.id,
                display: row.display,
            };
            updateProtocol(params).then((response) => {
                if (response.code == 200) {
                    this.$modal.msgSuccess(this.$t('protocol.index.111542-12'));
                } else {
                    this.$modal.msgError(response.msg);
                }
            });
        },
        //修改
        handleChange(row) {
            const params = {
                id: this.form.id,
                dataFormat: this.form.dataFormat,
            };
            updateProtocol(params).then((response) => {
                if (response.code == 200) {
                    this.$modal.msgSuccess(this.$t('protocol.index.111542-12'));
                    this.open = false;
                } else {
                    this.$modal.msgError(response.msg);
                }
            });
        },
        /** 提交按钮 */
        submitForm() {
            this.$refs['form'].validate((valid) => {
                if (valid) {
                    if (this.form.id != null) {
                        updateProtocol(this.form).then((response) => {
                            this.$modal.msgSuccess('修改成功');
                            this.open = false;
                            this.getList();
                        });
                    } else {
                        addProtocol(this.form).then((response) => {
                            this.$modal.msgSuccess('新增成功');
                            this.open = false;
                            this.getList();
                        });
                    }
                }
            });
        },
        /** 删除按钮操作 */
        handleDelete(row) {
            const ids = row.id || this.ids;
            this.$modal
                .confirm('是否确认删除协议编号为"' + ids + '"的数据项？')
                .then(function () {
                    return delProtocol(ids);
                })
                .then(() => {
                    this.getList();
                    this.$modal.msgSuccess('删除成功');
                })
                .catch(() => {});
        },
        /** 导出按钮操作 */
        handleExport() {
            this.download(
                'iot/protocol/export',
                {
                    ...this.queryParams,
                },
                `protocol_${new Date().getTime()}.xlsx`
            );
        },
    },
};
</script>

<style lang="scss" scoped>
.iot-protocol {
    padding: 20px;
}
</style>
