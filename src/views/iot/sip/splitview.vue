<template>
    <div class="iot-sip-split-view">
        <el-row :gutter="20">
            <el-col :xs="9" :sm="8" :md="6" :lg="5">
                <el-card style="height: 723px">
                    <DeviceTree :clickEvent="clickEvent"></DeviceTree>
                </el-card>
            </el-col>
            <el-col :xs="15" :sm="16" :md="18" :lg="19">
                <el-card style="height: 723px">
                    <el-row :gutter="10" style="margin-bottom: 15px">
                        <el-col :span="1.5">
                            <el-button type="success" :class="{ active: spilt == 1 }" @click="spilt = 1" plain icon="el-icon-full-screen" size="mini">
                                {{ $t('sip.splitview.998531-2') }}
                            </el-button>
                        </el-col>
                        <el-col :span="1.5">
                            <el-button type="info" :class="{ active: spilt == 4 }" @click="spilt = 4" icon="el-icon-menu" plain size="mini">{{ $t('sip.splitview.998531-3') }}</el-button>
                        </el-col>
                        <el-col :span="1.5">
                            <el-button type="warning" :class="{ active: spilt == 9 }" @click="spilt = 9" plain icon="el-icon-s-grid" size="mini">{{ $t('sip.splitview.998531-4') }}</el-button>
                        </el-col>
                    </el-row>
                    <div style="height: 639px; display: flex; flex-wrap: wrap">
                        <div v-for="i in spilt" :key="i" class="play-box" :style="liveStyle" @click="playerIdx = i - 1">
                            <div v-if="!videoUrl[i - 1]" style="color: #ffffff; font-size: 30px; font-weight: bold">{{ i }}</div>
                            <player ref="player" v-else :videoUrl="videoUrl[i - 1]" fluent autoplay @screenshot="shot" @destroy="destroy" class="player-wrap" />
                        </div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script>
import player from '@/views/components/player/jessibuca.vue';
import DeviceTree from '@/views/components/player/DeviceTree.vue';
import { startPlay } from '@/api/iot/channel';

export default {
    name: 'SplitView',
    components: {
        player,
        DeviceTree,
    },
    data() {
        return {
            videoUrl: [''],
            spilt: 1, //分屏
            playerIdx: 0, //激活播放器
            updateLooper: 0, //数据刷新轮训标志
            count: 15,
            total: 0,
            loading: false,
        };
    },
    mounted() {},
    created() {
        this.checkPlayByParam();
    },

    computed: {
        liveStyle() {
            let style = { width: '100%', height: '100%' };
            switch (this.spilt) {
                case 4:
                    style = { width: '50%', height: '50%' };
                    break;
                case 9:
                    style = { width: '33.3%', height: '33.3%' };
                    break;
            }
            this.$nextTick(() => {
                for (let i = 0; i < this.spilt; i++) {
                    const player = this.$refs.player;
                    player && player[i] && player[i].updatePlayerDomSize();
                }
            });
            return style;
        },
    },
    watch: {
        spilt(newValue) {
            console.log('切换画幅;' + newValue);
            let that = this;
            for (let i = 1; i <= newValue; i++) {
                if (!that.$refs['player' + i]) {
                    continue;
                }
                this.$nextTick(() => {
                    if (that.$refs['player' + i] instanceof Array) {
                        that.$refs['player' + i][0].resize();
                    } else {
                        that.$refs['player' + i].resize();
                    }
                });
            }
            window.localStorage.setItem('split', newValue);
        },
        '$route.fullPath': 'checkPlayByParam',
    },
    destroyed() {
        clearTimeout(this.updateLooper);
    },
    methods: {
        destroy(idx) {
            console.log(idx);
            this.clear(idx.substring(idx.length - 1));
        },
        clickEvent: function (data) {
            if (data.channelSipId) {
                this.sendDevicePush(data);
            }
        },
        //通知设备上传媒体流
        sendDevicePush: function (itemData) {
            this.save(itemData);
            let deviceId = itemData.deviceSipId;
            let channelId = itemData.channelSipId;
            console.log('通知设备推流1：' + deviceId + ' : ' + channelId);
            let idxTmp = this.playerIdx;
            let that = this;
            this.loading = true;
            startPlay(deviceId, channelId)
                .then((response) => {
                    console.log('开始播放：' + this.deviceId + ' : ' + this.channelId);
                    console.log('流媒体信息：' + response.data);
                    let res = response.data;
                    console.log('playurl：' + res.playurl);
                    console.log('protocol：' + window.location.protocol);
                    if (window.location.protocol === 'http:') {
                        itemData.playUrl = res.ws_flv;
                    } else {
                        itemData.playUrl = res.wss_flv;
                    }
                    itemData.streamId = res.streamId;
                    that.setPlayUrl(itemData.playUrl, idxTmp);
                })
                .finally(() => {
                    that.loading = false;
                });
        },
        setPlayUrl(url, idx) {
            this.$set(this.videoUrl, idx, url);
            let _this = this;
            setTimeout(() => {
                window.localStorage.setItem('videoUrl', JSON.stringify(_this.videoUrl));
            }, 100);
        },
        checkPlayByParam() {
            let { deviceId, channelId } = this.$route.query;
            if (deviceId && channelId) {
                this.sendDevicePush({ deviceId, channelId });
            }
        },
        shot(e) {
            var base64ToBlob = function (code) {
                let parts = code.split(';base64,');
                let contentType = parts[0].split(':')[1];
                let raw = window.atob(parts[1]);
                let rawLength = raw.length;
                let uInt8Array = new Uint8Array(rawLength);
                for (let i = 0; i < rawLength; ++i) {
                    uInt8Array[i] = raw.charCodeAt(i);
                }
                return new Blob([uInt8Array], {
                    type: contentType,
                });
            };
            let aLink = document.createElement('a');
            let blob = base64ToBlob(e); //new Blob([content]);
            let evt = document.createEvent('HTMLEvents');
            evt.initEvent('click', true, true); //initEvent 不加后两个参数在FF下会报错  事件类型，是否冒泡，是否阻止浏览器的默认行为
            aLink.download = this.$t('sip.splitview.998531-5');
            aLink.href = URL.createObjectURL(blob);
            aLink.click();
        },
        save(item) {
            let dataStr = window.localStorage.getItem('playData') || '[]';
            let data = JSON.parse(dataStr);
            data[this.playerIdx] = item;
            window.localStorage.setItem('playData', JSON.stringify(data));
        },
        clear(idx) {
            let dataStr = window.localStorage.getItem('playData') || '[]';
            let data = JSON.parse(dataStr);
            data[idx - 1] = null;
            console.log(data);
            window.localStorage.setItem('playData', JSON.stringify(data));
        },
    },
};
</script>

<style lang="scss" scoped>
.iot-sip-split-view {
    padding: 20px;

    .play-box {
        background-color: #55565f;
        border: 1px solid #505050;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1); // 轻微的阴影效果
        border-radius: 5px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
    }

    .player-wrap {
        position: absolute;
        top: 0px;
        height: 100% !important;
    }
}
</style>
