// utils/loginPopupBridge.ts
type Opener = () => void;

let opener: Opener | null = null;

/** 弹窗组件挂载时注册（只注册一次） */
export function registerLoginPopup(op: Opener) {
  opener = op;
}

/** 弹窗组件卸载时注销 */
export function unregisterLoginPopup() {
  opener = null;
}

/** 任何地方（含 request.ts）调用：有弹窗就弹，没有就回退到跳登录页 */
export function openLoginPopupGlobal() {
  if (opener) {
    opener();
    return true;
  }
  return false;
}
