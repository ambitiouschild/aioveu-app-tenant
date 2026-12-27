<template>
  <view class="page">
    <view class="tabs">
      <text :class="['tab', mode === 'list' ? 'on' : '']" @click="mode = 'list'">列表</text>
      <text :class="['tab', mode === 'grid' ? 'on' : '']" @click="mode = 'grid'">网格</text>
    </view>

    <view v-if="list.length > 0" :class="mode === 'grid' ? 'grid' : 'list'">
      <view
        v-for="(item, i) in list"
        :key="item.productId || i"
        :class="mode === 'grid' ? 'card grid-item' : 'card list-item'"
        @click="viewProduct(item)"
      >
        <image :src="item.image" class="img" mode="aspectFill" />
        <view class="info">
          <text class="title">{{ item.title }}</text>
          <text class="price">¥{{ formatMoney(item.price) }}</text>
          <text class="del" @click.stop="remove(item)">取消收藏</text>
        </view>
      </view>
    </view>

    <view v-else class="empty">
      <text class="yticon icon-shoucang_xuanzhongzhuangtai empty-icon"></text>
      <text>暂无收藏</text>
      <view class="btn" @click="goShop">去逛逛</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { formatMoney } from "@/utils/format";
import { useUserStore } from "@/store";

const userStore = useUserStore();
const list = ref([]);
const mode = ref("grid");

onShow(() => load());

const load = async () => {
  if (!userStore.token) return;
  try {
    const res = await uni.request({
      url: "/api/app-api/v1/member/favorite/list",
      header: { Authorization: "Bearer " + userStore.token },
    });
    list.value = res.data?.data || [];
  } catch (e) {
    list.value = [];
  }
};

const remove = async (item) => {
  uni.showModal({
    title: "提示",
    content: "取消收藏？",
    success: async (r) => {
      if (!r.confirm) return;
      await uni.request({
        url: "/api/app-api/v1/member/favorite/remove?productId=" + item.productId,
        method: "POST",
        header: { Authorization: "Bearer " + userStore.token },
      });
      list.value = list.value.filter((x) => x.productId !== item.productId);
    },
  });
};

const viewProduct = (item) =>
  uni.navigateTo({ url: `/packageC/pages/product/product?id=${item.productId}` });
const goShop = () => uni.switchTab({ url: "/pages/index/index" });
</script>

<style lang="scss" scoped>
.page {
  padding: 20rpx;
}
.tabs {
  display: flex;
  gap: 20rpx;
  margin-bottom: 20rpx;
}
.tab {
  padding: 8rpx 24rpx;
  font-size: 26rpx;
  color: #666;
  border: 1px solid #eee;
  border-radius: 20rpx;
}
.tab.on {
  background: #fa436a;
  color: #fff;
  border-color: #fa436a;
}
.grid {
  display: flex;
  flex-wrap: wrap;
}
.grid-item {
  width: 48%;
  margin: 1%;
  background: #fff;
  border-radius: 10rpx;
  overflow: hidden;
}
.grid-item .img {
  width: 100%;
  height: 340rpx;
}
.list-item {
  display: flex;
  background: #fff;
  border-radius: 10rpx;
  margin-bottom: 16rpx;
  padding: 12rpx;
}
.list-item .img {
  width: 200rpx;
  height: 200rpx;
  border-radius: 8rpx;
}
.info {
  padding: 12rpx;
  display: flex;
  flex-direction: column;
}
.title {
  font-size: 26rpx;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.price {
  color: #fa436a;
  font-weight: bold;
  margin-top: 8rpx;
}
.del {
  font-size: 22rpx;
  color: #999;
  margin-top: 10rpx;
}
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
  color: #999;
}
.empty-icon {
  font-size: 120rpx;
  color: #ddd;
  margin-bottom: 20rpx;
}
.empty .btn {
  margin-top: 30rpx;
  padding: 14rpx 50rpx;
  background: #fa436a;
  color: #fff;
  border-radius: 30rpx;
  font-size: 26rpx;
}
</style>
