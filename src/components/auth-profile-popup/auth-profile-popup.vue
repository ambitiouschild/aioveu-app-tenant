<template>
  <view v-if="visible" class="mask" @touchmove.stop.prevent @click="onMaskClick">
    <view class="sheet" @click.stop>
      <!-- 顶部：标题 + 关闭（与登录弹窗 header 对齐） -->
      <view class="header">
        <image class="logo" :src="defaultAvatar" mode="aspectFill" />
        <view class="hello">
          <text class="title">完善个人信息</text>
          <text class="sub">请授权头像、昵称与手机号，用于账号登录</text>
        </view>
        <text class="close yticon icon-guanbi1" @click="onCancel"></text>
      </view>

      <!-- 头像 -->
      <view class="row">
        <text class="label">头像</text>
        <button class="avatar-btn" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
          <image class="avatar" :src="form.avatarUrl || defaultAvatar" />
        </button>
      </view>

      <!-- 昵称 -->
      <view class="row">
        <text class="label">昵称</text>
        <input
          class="nickname-input"
          type="nickname"
          v-model="form.nickName"
          placeholder="点击使用微信昵称"
          placeholder-class="ph"
        />
      </view>

      <!-- 手机号：授权 or 手输 二选一 -->
      <view class="row column">
        <text class="label">手机号</text>
        <button
          class="phone-btn"
          open-type="getPhoneNumber"
          :disabled="phoneLoading"
          @getphonenumber="onGetPhone"
        >
          {{
            phoneAuthorized ? "✓ 已授权手机号" : phoneLoading ? "获取中..." : "微信一键授权手机号"
          }}
        </button>
        <text class="tip">或手动输入</text>
        <input
          class="phone-input"
          v-model="form.mobile"
          type="number"
          maxlength="11"
          placeholder="请输入手机号"
          placeholder-class="ph"
        />
      </view>

      <!-- 按钮（与登录弹窗 btn 风格对齐） -->
      <view class="btns">
        <view class="btn cancel" @click="onCancel">暂不</view>
        <view class="btn confirm" :class="{ disabled: !canSubmit }" @click="onConfirm">确认</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from "vue";

const props = defineProps({
  visible: { type: Boolean, default: false },
});
const emit = defineEmits(["close", "confirm"]);

const defaultAvatar = "https://cdn.aioveu.com/aioveu/aioveu-server/pages/user/missing-face.png";

const form = reactive({
  avatarUrl: "",
  nickName: "",
  mobile: "", // 手动输入 或 后端换号后回显
  phoneCode: "", // 微信授权 code（后端换号用）
});
const phoneLoading = ref(false);
const phoneAuthorized = ref(false); // 是否已授权（拿到 code）

// 昵称必填 + （手机号合法 或 已授权code）
const canSubmit = computed(() => {
  const nickOk = form.nickName.trim().length > 0;
  const phoneOk = /^1\d{10}$/.test(form.mobile) || phoneAuthorized.value;
  return nickOk && phoneOk;
});

const onChooseAvatar = (e: any) => {
  const url = e.detail?.avatarUrl;
  if (url) form.avatarUrl = url;
};

const onGetPhone = (e: any) => {
  const d = e.detail;
  if (d.errMsg !== "getPhoneNumber:ok") {
    uni.showToast({ title: "已取消授权", icon: "none" });
    return;
  }
  // ✅ 只存 code，手机号交给后端用 code 换
  form.phoneCode = d.code || "";
  phoneAuthorized.value = !!form.phoneCode;
  // 如果你后端能同步换号并回显，可在这里调接口后 form.mobile = res.mobile
  uni.showToast({ title: "已获取手机号授权", icon: "none" });
};

const onMaskClick = () => emit("close");
const onCancel = () => emit("close");

const onConfirm = () => {
  if (!canSubmit.value) {
    uni.showToast({ title: "请完善昵称和手机号", icon: "none" });
    return;
  }
  emit("confirm", {
    nickName: form.nickName.trim(),
    avatarUrl: form.avatarUrl,
    mobile: form.mobile, // 手输的号（授权场景可能为空，后端用 code 换）
    phoneCode: form.phoneCode || "", // ✅ 授权 code，后端换真实号
  });
};

const reset = () => {
  form.avatarUrl = "";
  form.nickName = "";
  form.mobile = "";
  form.phoneCode = "";
  phoneAuthorized.value = false;
};
defineExpose({ reset });
</script>

<style lang="scss" scoped>
/* ===== 与登录弹窗完全一致：底部 sheet + slideUp ===== */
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

/* header 与登录弹窗一致 */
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

/* 表单行 */
.row {
  display: flex;
  align-items: center;
  margin-bottom: 24upx;
  &.column {
    flex-direction: column;
    align-items: flex-start;
  }
}
.label {
  width: 140upx;
  font-size: 28upx;
  color: #333;
}

.avatar-btn {
  padding: 0;
  margin: 0;
  background: transparent;
  line-height: normal;
  &::after {
    border: none;
  }
}
.avatar {
  width: 110upx;
  height: 110upx;
  border-radius: 50%;
  border: 1px solid #eee;
}
.nickname-input {
  flex: 1;
  height: 70upx;
  border-bottom: 1px solid #eee;
  font-size: 28upx;
  padding: 0 10upx;
}

/* 手机号按钮：与登录主按钮同风格 */
.phone-btn {
  margin-top: 10upx;
  background: #07c160;
  color: #fff;
  font-size: 26upx;
  padding: 0 24upx;
  height: 64upx;
  line-height: 64upx;
  border-radius: 8upx;
  &::after {
    border: none;
  }
  &[disabled] {
    opacity: 0.5;
  }
}
.tip {
  font-size: 22upx;
  color: #bbb;
  margin: 14upx 0 8upx;
}
.phone-input {
  width: 100%;
  height: 70upx;
  border-bottom: 1px solid #eee;
  font-size: 28upx;
  box-sizing: border-box;
}
.ph {
  color: #c8c8c8;
}

/* 底部按钮：与登录弹窗一致 */
.btns {
  display: flex;
  margin-top: 30upx;
}
.btn {
  flex: 1;
  height: 76upx;
  line-height: 76upx;
  text-align: center;
  border-radius: 40upx;
  font-size: 30upx;
  &.cancel {
    background: #f2f2f2;
    color: #666;
    margin-right: 20upx;
  }
  &.confirm {
    background: #fa436a;
    color: #fff;
    &.disabled {
      opacity: 0.5;
    }
  }
}
</style>
