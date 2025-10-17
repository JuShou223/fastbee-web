/*
 * @Date: 2025-10-15 11:11:24
 * @LastEditors: error: git config user.name & please set dead value or install git
 * @LastEditTime: 2025-10-15 11:17:34
 * @Description:
 */
export const recycleTypes = {
    1: '纸类',
    2: '饮料瓶',
    3: '纺织物',
    4: '金属',
    5: '塑料',
};

export const recycleTypesArr = Object.keys(recycleTypes).map((key) => {
    return { label: recycleTypes[key], value: Number(key) };
});
