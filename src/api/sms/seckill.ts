
import request from '@/utils/request'


const SMSSECKILL_BASE_URL = "/aioveu/api/v8/app/sms/seckill";


export function listSeckillingSpusWithActivity() {
  return request({
    url: `${SMSSECKILL_BASE_URL}/listSeckillingSpusWithActivity`,
    method: "GET",
    header: {
      skipAuth: true,
    },
  });
}
