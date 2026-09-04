<template>
  <!-- 支付成功页面容器 -->
  <view class="pay-success-page">
    <!-- 成功图标 -->
    <text class="success-icon yticon icon-xuanzhong2"></text>

    <!-- 成功标题 -->
    <text class="title">支付成功</text>

    <!-- 支付金额 -->
    <text class="amount">¥{{ formatPrice(paymentAmount) }}</text>

    <!-- 按钮区域 -->
    <view class="button-group">
      <!-- 查看订单详情按钮 -->
      <!--      要跳转到订单详情页面，而不是订单列表页面。-->
      <navigator
        v-if="orderSn"
        :url="`/packageD/pages/order/detail?orderSn=${orderSn}`"
        open-type="redirect"
        class="action-button"
      >
        查看订单详情
      </navigator>

      <!-- 返回首页按钮 -->
      <navigator url="/pages/index/index" open-type="switchTab" class="action-button hollow">
        返回首页
      </navigator>
    </view>
  </view>
</template>

<script setup>
// 这里使用 Vue 3 的 Composition API
// 不再需要 export default，直接使用 setup
// 页面数据和方法可以在这里定义

// 可以添加响应式数据
import { ref, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import OmsOrderDetailAPI from "@/packageD/api/oms/orderDetail";
const orderSn = ref(""); // 订单编号
const paymentAmount = ref(0);
const channel = ref(1); // 渠道标识
/** ✅ 必须在 onLoad 之前定义 */
const loadOrderDetail = async () => {
  try {
    uni.showLoading({ title: "加载订单信息...", mask: true });

    // ✅ 确认你接口里真实的方法名
    const res = await OmsOrderDetailAPI.getOmsOrderDetail(orderSn.value, channel.value);

    // ✅ 金额唯一来源 后端返回的是「分」→ 前端除以 100（最常见）    // ✅ 分 → 元
    paymentAmount.value = Number(res.paymentAmount || 0) / 100;

    console.log("订单详情加载成功:", res);
  } catch (err) {
    console.error("订单详情加载失败:", err);
    uni.showToast({
      title: "订单信息查询失败",
      icon: "none",
    });
  } finally {
    uni.hideLoading();
  }
};

// 页面加载钩子
onLoad(async (options) => {
  console.log("支付成功页面加载，参数:", options);

  orderSn.value = options.orderSn || "";
  if (!orderSn.value) {
    uni.showToast({ title: "订单号不存在", icon: "none" });
    return;
  }
  await loadOrderDetail();
});

/**
 * 格式化金额
 */
const formatPrice = (price) => {
  if (isNaN(price) || price === null || price === undefined) {
    return "0.00";
  }
  return Number(price).toFixed(2);
};

// 可以定义方法
// const someMethod = () => {
//   // 方法逻辑
// };
</script>

<style lang="scss" scoped>
// 支付成功页面样式
.pay-success-page {
  // 使用 flex 布局居中显示所有内容
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh; // 确保页面占满整个视口高度
  padding: 20rpx; // 添加内边距防止内容贴边
  background-color: #ffffff; // 白色背景
}

// 成功图标样式
.success-icon {
  font-size: 160rpx; // 图标大小
  color: #fa436a; // 主题色
  margin-top: 100rpx; // 顶部间距
  margin-bottom: 40rpx; // 底部间距
}

// 标题样式
.title {
  font-size: 38rpx; // 标题字体大小
  color: #303133; // 深色文字
  font-weight: 600; // 加粗显示
  margin-bottom: 100rpx; // 底部间距
  letter-spacing: 2rpx; // 字母间距
}

// 成功信息区域
.success-info {
  background: #f8f9fa;
  border-radius: 16rpx;
  padding: 30rpx;
  margin: 40rpx 0;
  width: 85%;
  animation: fadeInUp 0.5s ease-out 0.4s both;

  .info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;
    padding-bottom: 20rpx;
    border-bottom: 1rpx solid #e8e8e8;

    &:last-child {
      margin-bottom: 0;
      padding-bottom: 0;
      border-bottom: none;
    }

    .label {
      font-size: 28rpx;
      color: #666;
    }

    .value {
      font-size: 28rpx;
      color: #333;
      font-weight: 500;

      &.amount {
        font-size: 36rpx;
        color: #fa436a; // 金额用主题色突出显示
        font-weight: bold;
      }
    }
  }
}

// 按钮组容器
.button-group {
  width: 100%; // 占满父容器宽度
  padding-top: 100rpx; // 顶部间距
  display: flex;
  flex-direction: column;
  align-items: center;
}

// 通用按钮样式
.action-button {
  // 布局属性
  display: flex;
  align-items: center;
  justify-content: center;

  // 尺寸属性
  width: 600rpx; // 固定宽度
  height: 80rpx; // 固定高度
  margin-top: 30rpx; // 按钮间距

  // 文字属性
  font-size: 32rpx; // 字体大小
  font-weight: 500; // 字体粗细

  // 外观属性
  border-radius: 10rpx; // 圆角
  transition: all 0.3s ease; // 过渡效果

  // 点击效果
  &:active {
    opacity: 0.8; // 点击时变暗
    transform: scale(0.98); // 轻微缩小效果
  }

  // 实心按钮（默认样式）
  &.hollow {
    // 空心按钮样式
    background: #ffffff; // 白色背景
    color: #303133; // 深色文字
    border: 1rpx solid #cccccc; // 灰色边框
  }

  // 移除空心类名即为实心按钮
  &:not(.hollow) {
    background-color: #fa436a; // 主题色背景
    color: #ffffff; // 白色文字
  }
}
</style>
