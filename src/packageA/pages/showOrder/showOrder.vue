<template>
  <view class="page">
    <view v-if="list.length > 0">
      <view v-for="(it, i) in list" :key="i" class="card">
        <text class="t">{{ it.title }}</text>
        <text class="c">{{ it.content }}</text>
        <view class="imgs">
          <image v-for="(im, j) in it.images" :key="j" :src="im" class="im" mode="aspectFill" />
        </view>
      </view>
    </view>
    <view v-else class="empty">
      <text class="yticon icon-pinglun-copy empty-icon"></text>
      <text>还没有晒单，快去分享你的购物体验吧</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
const list = ref([]);
onShow(async () => {
  // TODO: 接你的评价列表接口；暂无数据就空态，不造假
  // const res = await uni.request({ url: "/api/.../myComments" });
  // list.value = res.data?.data || [];
  list.value = [];
});
</script>

<style lang="scss" scoped>
.page {
  padding: 20rpx;
}
.card {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}
.t {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}
.c {
  font-size: 26rpx;
  color: #666;
  margin: 12rpx 0;
  display: block;
}
.imgs {
  display: flex;
  gap: 10rpx;
  flex-wrap: wrap;
}
.im {
  width: 160rpx;
  height: 160rpx;
  border-radius: 8rpx;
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
</style>
