<template>
  <view class="container">
    <!-- 背景图（干净页面，只放背景） -->
    <image class="bg" :src="bgUrl" mode="aspectFill" />

    <!-- 复用个人中心的登录弹窗 -->
    <auth-login-popup
      :visible="showLoginPopup"
      @close="onPopupClose"
      @success="onPopupSuccess"
      @phone-login="onPhoneLogin"
    />

    <!-- 复用个人中心的完善资料弹窗 -->
    <auth-profile-popup
      ref="profilePopupRef"
      :visible="showProfilePopup"
      @close="closeProfilePopup"
      @confirm="onProfileConfirm"
    />
  </view>
</template>

<script setup>
import { ref } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import { useUserStore } from "@/store";
import AuthLoginPopup from "@/components/auth-login-popup/auth-login-popup.vue";
import AuthProfilePopup from "@/components/auth-profile-popup/auth-profile-popup.vue";
import FileAPI from "@/api/system/file";

const userStore = useUserStore();

// ==================== 弹窗控制 ====================
const showLoginPopup = ref(false);
const showProfilePopup = ref(false);
const profilePopupRef = ref(null);

// 背景图（换成你自己的）
const bgUrl = "https://cdn.aioveu.com/aioveu/aioveu-server/loginbg/QQ20261229-184107.png";

// 来源页（登录成功后回跳）
const redirectUrl = ref("");

// 进入页面：读参数 + 自动弹登录
onLoad((options) => {
  // 登录过期跳转过来时，可带 redirect 参数指明回跳地址
  redirectUrl.value = options.redirect ? decodeURIComponent(options.redirect) : "";
});

onShow(() => {
  // 每次显示都自动弹出登录弹窗（核心）
  showLoginPopup.value = true;
});

// ==================== 登录弹窗回调 ====================

// 弹窗关闭（点✕）
const onPopupClose = () => {
  showLoginPopup.value = false;
  goBackOrHome();
};

// 弹窗内登录成功
const onPopupSuccess = async () => {
  showLoginPopup.value = false;
  await userStore.getInfo();
  // 缺昵称 → 弹完善资料
  const info = userStore.userInfo;
  if (info && !info.nickName) {
    showProfilePopup.value = true;
    return;
  }
  goBackOrHome();
};

// 弹窗内点"其他手机号登录"（若弹窗内有此入口）
const onPhoneLogin = () => {
  // 登录页场景：无额外动作，弹窗内部已切换表单
};

// ==================== 完善资料弹窗回调 ====================
const closeProfilePopup = () => {
  showProfilePopup.value = false;
  profilePopupRef.value?.reset?.();
  goBackOrHome();
};

const onProfileConfirm = async (data) => {
  try {
    uni.showLoading({ title: "保存中...", mask: true });
    let avatar = data.avatarUrl;
    if (avatar && !avatar.startsWith("http")) {
      avatar = await FileAPI.upload(avatar);
    }
    await userStore.completeProfile({
      nickName: data.nickName,
      avatarUrl: avatar,
      mobile: data.mobile,
      phoneCode: data.phoneCode,
    });
    uni.showToast({ title: "保存成功", icon: "success" });
    closeProfilePopup();
  } catch (e) {
    uni.showToast({ title: "保存失败", icon: "none" });
  } finally {
    uni.hideLoading();
  }
};

// ==================== 跳转工具 ====================
// 有 redirect 回跳，否则返回上一页，兜底首页
const goBackOrHome = () => {
  if (redirectUrl.value) {
    uni.reLaunch({ url: redirectUrl.value });
    return;
  }
  const pages = getCurrentPages();
  if (pages.length > 1) {
    uni.navigateBack();
  } else {
    uni.switchTab({ url: "/pages/index/index" });
  }
};
</script>

<style lang="scss" scoped>
.container {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #fff;
}

.bg {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  /* aspectFill 已保证等比不拉伸，只裁切；配背景色兜底裁切露底 */
  background-color: #7a0f0f; /* 取图边缘接近的色，裁切留白不突兀 */
}
</style>
