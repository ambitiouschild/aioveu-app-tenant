<template>
  <view class="page">
    <view class="card">
      <text class="label">账户余额(元)</text>
      <text class="num">{{ formatMoney(balance) }}</text>
      <view class="ops">
        <view class="op" @click="go('recharge')">充值</view>
        <view class="op" @click="go('bill')">账单明细</view>
      </view>
    </view>

    <view class="menu">
      <view class="row" @click="go('coupon')">
        <text>优惠券</text>
        <text class="arrow">></text>
      </view>
      <view class="row" @click="go('points')">
        <text>我的积分</text>
        <text class="arrow">></text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { formatMoney } from "@/utils/format";
import { useUserStore } from "@/store";

const userStore = useUserStore();
const balance = computed(() => {
  const cents = Number(userStore.userInfo?.balance);
  return Number.isFinite(cents) ? cents / 100 : 0;
});

// 未做的功能统一提示，不跳空白页
const go = (type) => {
  const map = { recharge: "充值", bill: "账单明细", coupon: "优惠券", points: "我的积分" };
  uni.showToast({ title: `${map[type]}功能开发中`, icon: "none" });
};
</script>

<style lang="scss" scoped>
.page {
  padding: 24rpx;
}
.card {
  background: linear-gradient(to right, #fa436a, #ff7a5c);
  color: #fff;
  border-radius: 16rpx;
  padding: 40rpx 30rpx;
  display: flex;
  flex-direction: column;
}
.label {
  font-size: 24rpx;
  opacity: 0.9;
}
.num {
  font-size: 64rpx;
  font-weight: bold;
  margin: 10rpx 0 30rpx;
}
.ops {
  display: flex;
  gap: 20rpx;
}
.op {
  flex: 1;
  text-align: center;
  padding: 14rpx 0;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 30rpx;
  font-size: 26rpx;
}
.menu {
  margin-top: 24rpx;
  background: #fff;
  border-radius: 12rpx;
}
.row {
  display: flex;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  border-bottom: 1px solid #f5f5f5;
  font-size: 28rpx;
  color: #333;
}
.arrow {
  color: #ccc;
}
</style>
