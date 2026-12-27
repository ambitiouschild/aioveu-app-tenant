
import request from '@/utils/request'


const SMSSECKILL_BASE_URL = "/aioveu/api/v8/app/sms/sms_seckill_activity";


export function listSeckillingSpusWithActivity() {
  return request({
    url: `${SMSSECKILL_BASE_URL}`,
    method: "GET",
    header: {
      skipAuth: true,
    },
  });
}
