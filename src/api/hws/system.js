/*
 * @Date: 2025-10-13 10:37:22
 * @LastEditors: error: git config user.name & please set dead value or install git
 * @LastEditTime: 2025-10-13 10:42:23
 * @Description:
 */
import request from '@/utils/request';

// 配置回收物价格
export function setRecycleConfig(data) {
    return request({
        url: '/hws/pointconfig/batch',
        method: 'post',
        data,
    });
}

// 查询设备告警关联的场景列表
export function getRecycleConfig(data) {
    return request({
        url: '/hws/pointconfig/querypriceconfig',
        method: 'post',
        data,
    });
}

// 查询设备告警关联的通知模板
export function listNotifyTemplate(alertId) {
    return request({
        url: '/iot/alert/listNotifyTemplate/' + alertId,
        method: 'get',
    });
}

// 查询设备告警详细
export function getAlert(alertId) {
    return request({
        url: '/iot/alert/' + alertId,
        method: 'get',
    });
}

// 新增设备告警
export function addAlert(data) {
    return request({
        url: '/iot/alert',
        method: 'post',
        data: data,
    });
}

// 修改设备告警
export function updateAlert(data) {
    return request({
        url: '/iot/alert',
        method: 'put',
        data: data,
    });
}

// 删除设备告警
export function delAlert(alertId) {
    return request({
        url: '/iot/alert/' + alertId,
        method: 'delete',
    });
}
