

/** 完善/更新会员信息 */
export interface CompleteProfileParams {
  nickName: string;
  avatarUrl?: string;
  mobile?: string;
  phoneCode?: string;   // 微信手机号授权码，后端可用来换真实号
}
