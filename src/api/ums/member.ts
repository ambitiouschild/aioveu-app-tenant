import request from "@/utils/request";
import { CompleteProfileParams } from "@/types/ums/member.types";


const UMSMEMBER_BASE_URL = "/aioveu/api/v8/app/ums/members";


const UmsMemberAPI = {
  /**
   * 添加用户
   *
   * @param data 用户表单数据
   */
  completeProfile(data: CompleteProfileParams) {
    return request({
      url: `${UMSMEMBER_BASE_URL}/profile/complete`,
      method: "POST",
      data: data,
      header: {
        auth: true, // 需要认证
      },
    });
  },
};

export default UmsMemberAPI;

export function completeProfile(data: CompleteProfileParams) {
  return request({
    url: `${UMSMEMBER_BASE_URL}/profile/complete`,
    method: "POST",
    data: data,
    header: {
      auth: true, // 需要认证
    },
  });
}
