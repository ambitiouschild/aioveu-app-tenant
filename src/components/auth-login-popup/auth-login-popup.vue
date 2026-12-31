<template>
  <view v-if="visible" class="mask" @touchmove.stop.prevent @click="onMaskClick">
    <view class="sheet" @click.stop>
      <!-- 顶部：logo + 引导 -->
      <view class="header">
        <image class="logo" :src="logoUrl" mode="aspectFill" />
        <view class="hello">
          <text class="title">欢迎来到 可我不敌心动</text>
          <text class="sub">登录后享受更多会员权益</text>
        </view>
        <text class="close yticon icon-guanbi1" @click="close"></text>
      </view>

      <!-- 登录方式 -->
      <view class="actions">
        <!-- 微信一键登录（主） -->
        <button
          class="btn-primary"
          :loading="wechatLoading"
          :disabled="!agreed || wechatLoading"
          open-type="getPhoneNumber"
          @getphonenumber="onWechatLogin"
        >
          <text class="yticon icon-shouji btn-icon"></text>
          <!--          <text class="yticon icon-iconfontweixin btn-icon"></text>-->
          手机号快捷登录
        </button>
        <text v-if="!agreed" class="agree-tip">请先勾选下方协议</text>

        <!-- 手机号验证码登录（备） -->
        <view class="btn-secondary" @click="onPhoneLogin">
          <text class="yticon icon-shouji btn-icon"></text>
          手机号验证码登录
        </view>
      </view>

      <!-- 协议勾选（微信审核硬性要求） -->
      <view class="agreement">
        <view class="checkbox" :class="{ checked: agreed }" @click="agreed = !agreed">
          <text v-if="agreed" class="yticon icon-xuanzhong2"></text>
        </view>
        <text class="agree-text">
          我已阅读并同意
          <text class="link" @click.stop="openAgreements">《用户协议》</text>
          和
          <text class="link" @click.stop="openPrivacy">《隐私政策》</text>
        </text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useUserStore } from "@/store";

const props = defineProps({
  visible: { type: Boolean, default: false },
});
const emit = defineEmits(["close", "success", "phoneLogin"]);

const logoUrl = "https://cdn.aioveu.com/aioveu/aioveu-server/pages/user/missing-face.png";
const agreed = ref(false);
const wechatLoading = ref(false);

const close = () => emit("close");
const onMaskClick = () => emit("close");
const userStore = useUserStore();

// 取微信登录 code（你的原逻辑）
const getWxCode = () => {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: "weixin",
      success: (res: any) => {
        console.log("%c[wx.login] 返回 code:", "color:#07c160;font-weight:bold", res.code);
        if (res.code) resolve(res.code);
        else reject(new Error("获取微信code失败"));
      },
      fail: (err: any) => reject(new Error("微信登录失败: " + err.errMsg)),
    });
  });
};

// 微信一键登录：拿到 phone code 后交给父组件走登录
// 手机号授权回调 → 这里触发登录
const onWechatLogin = async (e: any) => {
  if (!agreed.value) {
    uni.showToast({ title: "请先勾选协议", icon: "none" });
    return;
  }
  const d = e.detail;
  if (d.errMsg !== "getPhoneNumber:ok") {
    uni.showToast({ title: "已取消授权", icon: "none" });
    return;
  }

  // 手机号授权码（暂时不用，先留着；以后后端要绑手机号就传它）
  const phoneCode = d.code;
  console.log("%c[手机号授权] phoneCode:", "color:#fa436a", phoneCode); // ← 手机号code

  uni.showLoading({ title: "手机号授权登录中" });
  wechatLoading.value = true;

  try {
    // 真正用于登录的是 uni.login 的 code
    const wxCode: any = await getWxCode();
    console.log("%c[本次登录] 使用的 wxCode:", "color:#165dff;font-weight:bold", wxCode); // ← 关键
    console.log("[本次登录] 时间戳:", Date.now());
    await userStore.loginByWechat(wxCode); // 你的 /oauth2/token
    await userStore.getInfo();

    uni.hideLoading();
    uni.showToast({ title: "登录成功", icon: "success", duration: 1500 });

    // 把 code 抛给父组件，由父组件调 userStore 登录  一个弹窗，全局复用
    setTimeout(() => emit("success", userStore.userInfo), 1500);
  } catch (err) {
    console.error("微信登录失败:", err);
    uni.hideLoading();
    uni.showToast({ title: "微信登录失败", icon: "none" });
    wechatLoading.value = false;
  }
};

// 手机号验证码登录：切到验证码登录页
const onPhoneLogin = () => {
  if (!agreed.value) {
    uni.showToast({ title: "请先勾选协议", icon: "none" });
    return;
  }
  emit("phoneLogin");
};

const openAgreements = () => {
  // 跳转到协议页，自行替换路由
  uni.navigateTo({ url: `/packageA/pages/mine/settings/agreements/index` });
};

const openPrivacy = () => {
  // 跳转到协议页，自行替换路由
  uni.navigateTo({ url: `/packageA/pages/mine/settings/privacy/index` });
};
</script>

<style lang="scss" scoped>
.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 998;
  display: flex;
  align-items: flex-end;
}
.sheet {
  width: 100%;
  background: #fff;
  border-radius: 30upx 30upx 0 0;
  padding: 40upx 36upx calc(40upx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  animation: slideUp 0.3s ease;
}
@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
.header {
  display: flex;
  align-items: center;
  position: relative;
  margin-bottom: 40upx;
}
.logo {
  width: 90upx;
  height: 90upx;
  border-radius: 50%;
  border: 2upx solid #eee;
  margin-right: 20upx;
}
.hello {
  display: flex;
  flex-direction: column;
}
.title {
  font-size: 34upx;
  font-weight: bold;
  color: #333;
}
.sub {
  font-size: 24upx;
  color: #999;
  margin-top: 6upx;
}
.close {
  position: absolute;
  right: 0;
  top: 0;
  font-size: 36upx;
  color: #999;
}
.actions {
  display: flex;
  flex-direction: column;
}
.btn-primary {
  width: 100%;
  height: 88upx;
  line-height: 88upx;
  background: #07c160;
  //background: #3b8dff; // 从微信绿换成品牌蓝，彻底避开“像官方”
  color: #fff;
  font-size: 30upx;
  border-radius: 44upx;
  display: flex;
  align-items: center;
  justify-content: center;
  &::after {
    border: none;
  }
  &[disabled] {
    opacity: 0.5;
  }
}
.btn-icon {
  font-size: 36upx;
  margin-right: 10upx;
}
.agree-tip {
  text-align: center;
  font-size: 22upx;
  color: #fa436a;
  margin-top: 12upx;
}
.btn-secondary {
  width: 100%;
  height: 88upx;
  line-height: 88upx;
  margin-top: 24upx;
  text-align: center;
  border: 1px solid #ddd;
  border-radius: 44upx;
  font-size: 30upx;
  color: #333;
  display: flex;
  align-items: center;
  justify-content: center;
}
.agreement {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 30upx;
  flex-wrap: wrap;
}
.checkbox {
  width: 30upx;
  height: 30upx;
  border: 1px solid #ccc;
  border-radius: 50%;
  margin-right: 10upx;
  display: flex;
  align-items: center;
  justify-content: center;
  &.checked {
    background: #07c160;
    border-color: #07c160;
  }
  .yticon {
    font-size: 20upx;
    color: #fff;
  }
}
.agree-text {
  font-size: 22upx;
  color: #999;
}
.link {
  color: #fa436a;
}
</style>
