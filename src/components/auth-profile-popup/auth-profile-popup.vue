<template>
  <view v-if="visible" class="mask" @touchmove.stop.prevent>
    <view class="popup" @click.stop>
      <view class="title">完善个人信息</view>
      <text class="subtitle">请授权你的头像、昵称与手机号，用于账号登录</text>

      <!-- 头像 + 昵称：微信新版用 open-type="chooseAvatar" + input type="nickname" -->
      <view class="row">
        <text class="label">头像</text>
        <button class="avatar-btn" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
          <image class="avatar" :src="form.avatarUrl || defaultAvatar" />
        </button>
      </view>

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

      <!-- 手机号：一键授权（需企业主体小程序，按钮触发） -->
      <view class="row column">
        <text class="label">手机号</text>
        <button
          class="phone-btn"
          open-type="getPhoneNumber"
          :disabled="phoneLoading"
          @getphonenumber="onGetPhone"
        >
          {{ form.mobile ? form.mobile : phoneLoading ? "获取中..." : "微信一键授权手机号" }}
        </button>
        <text class="tip">也可手动输入</text>
        <input
          class="phone-input"
          v-model="form.mobile"
          type="number"
          maxlength="11"
          placeholder="请输入手机号"
          placeholder-class="ph"
        />
      </view>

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
  mobile: "",
  phoneCode: "",
});
const phoneLoading = ref(false);

// 昵称和手机号都有才能提交
const canSubmit = computed(() => {
  return form.nickName.trim() && /^1\d{10}$/.test(form.mobile);
});

// 选头像（微信新版回调，返回临时路径）
const onChooseAvatar = (e: any) => {
  const url = e.detail.avatarUrl;
  if (url) form.avatarUrl = url;
};

// 手机号授权
const onGetPhone = (e: any) => {
  const d = e.detail;
  if (d.errMsg !== "getPhoneNumber:ok") {
    uni.showToast({ title: "已取消授权", icon: "none" });
    return;
  }
  // d.code 需传给后端换取手机号（推荐）
  // 若你后端直接用 code 换号，这里把 code 存下来一起提交
  form.phoneCode = d.code;
  // 若后端要直接解密：d.encryptedData + d.iv
  phoneLoading.value = true;
  // 这里演示：真正换号在 onConfirm 里带着 code 调后端
  phoneLoading.value = false;
  uni.showToast({ title: "已获取手机号授权", icon: "none" });
};

const onCancel = () => emit("close");

const onConfirm = () => {
  if (!canSubmit.value) {
    uni.showToast({ title: "请完善昵称和手机号", icon: "none" });
    return;
  }
  emit("confirm", {
    nickName: form.nickName.trim(),
    avatarUrl: form.avatarUrl,
    mobile: form.mobile,
    phoneCode: form.phoneCode || "", // 后端用 code 换真实手机号
  });
};

// 供父组件重置
const reset = () => {
  form.avatarUrl = "";
  form.nickName = "";
  form.mobile = "";
  form.phoneCode = "";
};
defineExpose({ reset });
</script>

<style lang="scss" scoped>
.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
}
.popup {
  width: 620upx;
  background: #fff;
  border-radius: 20upx;
  padding: 40upx 36upx;
  box-sizing: border-box;
}
.title {
  text-align: center;
  font-size: 36upx;
  font-weight: bold;
  color: #333;
}
.subtitle {
  display: block;
  text-align: center;
  font-size: 24upx;
  color: #999;
  margin: 12upx 0 30upx;
}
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
